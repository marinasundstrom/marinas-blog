using System.Text.Json;
using System.Threading.Channels;

using ReadTimeEstimator.Implementations.Estimators;

string contentDir = Path.GetFullPath("../content");
string wwwrootDir = Path.GetFullPath("../PersonalSite/wwwroot");

string sourcePagesDir = Path.Combine(contentDir, "pages");
string sourcePostsDir = Path.Combine(contentDir, "posts");
string sourceDraftsDir = Path.Combine(sourcePostsDir, "drafts");

string pagesDir = Path.Combine(wwwrootDir, "pages");
string postsDir = Path.Combine(wwwrootDir, "posts");
string tagsDir = Path.Combine(wwwrootDir, "tags");

const int pageSize = 5;
const int debounceMilliseconds = 300;

var markdownEstimator = new MarkdownEstimator();

if (args.Contains("--watch"))
{
    await WatchAsync();
}
else
{
    await ProcessContentAsync();
}

async Task ProcessContentAsync()
{
    Console.WriteLine("Processing content...");

    List<PostInfo> posts = new();
    Dictionary<string, List<PostInfo>> tags = new();

    // Discover source content recursively.
    var pageFiles = GetContentFiles(sourcePagesDir, "*.md", "*.json");
    var postFiles = GetContentFiles(sourcePostsDir, "*.md");

    // Prepare output directories.
    Directory.CreateDirectory(pagesDir);
    Directory.CreateDirectory(postsDir);
    Directory.CreateDirectory(tagsDir);

    // Remove previously generated content.
    CleanDirectory(pagesDir, "*.md", "*.json");
    CleanDirectory(postsDir, "*.md", "*.json");
    CleanDirectory(tagsDir, "*.json");

    // Copy pages into a flat directory structure.
    foreach (var file in pageFiles)
    {
        var destination = Path.Combine(pagesDir, Path.GetFileName(file));

        Console.WriteLine($"Copying page: {file}");
        File.Copy(file, destination, overwrite: true);
    }

    // Process and copy published posts.
    foreach (var file in postFiles)
    {
        Console.WriteLine($"Processing post: {file}");

        var fileName = Path.GetFileNameWithoutExtension(file);
        var text = await File.ReadAllTextAsync(file);

        var frontMatter =
            MarkdownExtensions.GetFrontMatter<BlogFrontMatter>(text);

        if (frontMatter is null)
            continue;

        if (frontMatter.IsDraft.GetValueOrDefault())
            continue;

        var content = MarkdownExtensions.ToHtml(text);
        var excerpt = content.TruncateHtml(500);

        var estimatedTime = TimeSpan.FromMinutes(
            markdownEstimator.ReadTimeInMinutes(text));

        var post = new PostInfo(
            frontMatter.Title,
            frontMatter.Subtitle,
            frontMatter.Summary,
            fileName,
            frontMatter.Author,
            frontMatter.Image,
            frontMatter.Published,
            estimatedTime,
            excerpt,
            frontMatter.Tags);

        posts.Add(post);

        // Copy Markdown without preserving the year directory.
        var destination = Path.Combine(postsDir, Path.GetFileName(file));
        File.Copy(file, destination, overwrite: true);

        // Build tag index.
        if (frontMatter.Tags is not null)
        {
            foreach (var tag in frontMatter.Tags)
            {
                if (!tags.TryGetValue(tag, out var tagPosts))
                {
                    tagPosts = new List<PostInfo>();
                    tags[tag] = tagPosts;
                }

                tagPosts.Add(post);
            }
        }
    }

    // Generate paginated post index.
    await WriteIndexAsync(postsDir, "_index", null, posts);

    // Generate paginated tag indexes.
    foreach (var tag in tags)
    {
        await WriteIndexAsync(tagsDir, tag.Key, tag.Key, tag.Value);
    }

    // Generate tag summary.
    var tagsJson = JsonSerializer.Serialize(
        tags.ToDictionary(x => x.Key, x => x.Value.Count));

    await File.WriteAllTextAsync(
        Path.Combine(tagsDir, "index.json"), tagsJson);

    Console.WriteLine($"Processed {posts.Count} posts and {tags.Count} tags.");
}

bool IsIgnoredPath(string path)
{
    var relativePath = Path.GetRelativePath(
        sourceDraftsDir, Path.GetFullPath(path));

    return relativePath == "." ||
        (!Path.IsPathRooted(relativePath) &&
         relativePath != ".." &&
         !relativePath.StartsWith(
             ".." + Path.DirectorySeparatorChar,
             StringComparison.Ordinal));
}

async Task WatchAsync()
{
    using var cts = new CancellationTokenSource();

    var changes = Channel.CreateBounded<bool>(
        new BoundedChannelOptions(1)
        {
            FullMode = BoundedChannelFullMode.DropWrite,
            SingleReader = true,
            SingleWriter = false
        });

    using var watcher = new FileSystemWatcher(contentDir)
    {
        IncludeSubdirectories = true,
        NotifyFilter = NotifyFilters.FileName |
                       NotifyFilters.DirectoryName |
                       NotifyFilters.LastWrite |
                       NotifyFilters.Size
    };

    void OnChanged(object sender, FileSystemEventArgs e)
    {
        if (IsIgnoredPath(e.FullPath))
            return;

        Console.WriteLine($"[Watch] {e.ChangeType}: {e.FullPath}");
        changes.Writer.TryWrite(true);
    }

    void OnRenamed(object sender, RenamedEventArgs e)
    {
        if (IsIgnoredPath(e.OldFullPath) && IsIgnoredPath(e.FullPath))
            return;

        Console.WriteLine($"[Watch] Renamed: {e.OldFullPath} -> {e.FullPath}");
        changes.Writer.TryWrite(true);
    }

    void OnError(object sender, ErrorEventArgs e)
    {
        Console.Error.WriteLine($"Watcher error: {e.GetException().Message}");
        changes.Writer.TryWrite(true);
    }

    void OnCancel(object? sender, ConsoleCancelEventArgs e)
    {
        e.Cancel = true;
        cts.Cancel();
    }

    watcher.Changed += OnChanged;
    watcher.Created += OnChanged;
    watcher.Deleted += OnChanged;
    watcher.Renamed += OnRenamed;
    watcher.Error += OnError;

    Console.CancelKeyPress += OnCancel;

    try
    {
        watcher.EnableRaisingEvents = true;

        Console.WriteLine($"Watching {contentDir}");
        Console.WriteLine("Press Ctrl+C to stop.");

        // Trigger initial processing.
        changes.Writer.TryWrite(true);

        while (await changes.Reader.WaitToReadAsync(cts.Token))
        {
            // Consume pending notifications.
            while (changes.Reader.TryRead(out _))
            {
            }

            // Debounce until filesystem activity settles.
            bool hasChanges;

            do
            {
                await Task.Delay(debounceMilliseconds, cts.Token);
                hasChanges = false;

                while (changes.Reader.TryRead(out _))
                {
                    hasChanges = true;
                }
            }
            while (hasChanges);

            cts.Token.ThrowIfCancellationRequested();

            try
            {
                await ProcessContentAsync();
            }
            catch (Exception ex)
            {
                Console.Error.WriteLine($"Content processing failed: {ex.Message}");
            }
        }
    }
    catch (OperationCanceledException) when (cts.IsCancellationRequested)
    {
        // Normal shutdown.
    }
    finally
    {
        watcher.EnableRaisingEvents = false;
        Console.CancelKeyPress -= OnCancel;
    }

    Console.WriteLine("Stopped watching content.");
}

// Helpers

string[] GetContentFiles(string directory, params string[] patterns)
{
    var files = EnumerateContentFiles(directory, patterns).ToArray();

    // Ensure that flattening does not cause filename collisions.
    var duplicates = files
        .GroupBy(
            x => Path.GetFileName(x),
            StringComparer.OrdinalIgnoreCase)
        .Where(x => x.Count() > 1)
        .ToArray();

    if (duplicates.Length > 0)
    {
        var conflictingFiles = string.Join(
            Environment.NewLine,
            duplicates.SelectMany(x => x));

        throw new InvalidOperationException(
            $"Duplicate content filenames in {directory}:" +
            Environment.NewLine + conflictingFiles);
    }

    return files;
}

// Prune the drafts subtree before enumerating its files.
IEnumerable<string> EnumerateContentFiles(string directory, string[] patterns)
{
    if (IsIgnoredPath(directory))
        yield break;

    foreach (var pattern in patterns)
    {
        foreach (var file in Directory.EnumerateFiles(directory, pattern))
            yield return file;
    }

    foreach (var child in Directory.EnumerateDirectories(directory))
    {
        foreach (var file in EnumerateContentFiles(child, patterns))
            yield return file;
    }
}

void CleanDirectory(string directory, params string[] patterns)
{
    foreach (var pattern in patterns)
    {
        foreach (var file in Directory.GetFiles(
            directory, pattern, SearchOption.AllDirectories))
        {
            File.Delete(file);
        }
    }
}

async Task WriteIndexAsync(
    string directory,
    string filePrefix,
    string? name,
    IEnumerable<PostInfo> entries)
{
    var chunks = entries
        .OrderByDescending(x => x.Published)
        .Chunk(pageSize)
        .ToArray();

    for (int i = 0; i < chunks.Length; i++)
    {
        var page = new IndexPage(name, chunks[i], i + 1, chunks.Length);
        var json = JsonSerializer.Serialize(page);

        await File.WriteAllTextAsync(
            Path.Combine(directory, $"{filePrefix}-{i + 1}.json"), json);
    }
}

record IndexPage(
    string? Name,
    IEnumerable<PostInfo> Posts,
    int Page,
    int TotalPages);

record PostInfo(
    string Title,
    string? Subtitle,
    string? Summary,
    string Slug,
    string Author,
    string? Image,
    DateTime? Published,
    TimeSpan? EstimatedReadTime,
    string Excerpt,
    string[] Tags);
