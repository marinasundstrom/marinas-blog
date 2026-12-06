using System.Text.Json;

using ReadTimeEstimator.Implementations.Estimators;

string contentDir = "../content";
string wwwrootDir = "../PersonalSite/wwwroot";

string sourcePagesDir = Path.Combine(contentDir, "pages");
string sourcePostsDir = Path.Combine(contentDir, "posts");

string pagesDir = Path.Combine(wwwrootDir, "pages");
string postsDir = Path.Combine(wwwrootDir, "posts");
string tagsDir = Path.Combine(wwwrootDir, "tags");

const int pageSize = 5;

List<PostInfo> posts = new();
Dictionary<string, List<PostInfo>> tags = new();

var markdownEstimator = new MarkdownEstimator();

// Discover source content recursively.

var pageFiles = GetMarkdownFiles(sourcePagesDir);
var postFiles = GetMarkdownFiles(sourcePostsDir);

// Prepare output directories.

Directory.CreateDirectory(pagesDir);
Directory.CreateDirectory(postsDir);
Directory.CreateDirectory(tagsDir);

// Remove previously generated content.

CleanDirectory(pagesDir, "*.md");
CleanDirectory(postsDir, "*.md", "*.json");
CleanDirectory(tagsDir, "*.json");

// Copy pages into a flat directory structure.

foreach (var file in pageFiles)
{
    var destination = Path.Combine(
        pagesDir,
        Path.GetFileName(file));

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

    var destination = Path.Combine(
        postsDir,
        Path.GetFileName(file));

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

await WriteIndexAsync(
    postsDir,
    "_index",
    null,
    posts);

// Generate paginated tag indexes.

foreach (var tag in tags)
{
    await WriteIndexAsync(
        tagsDir,
        tag.Key,
        tag.Key,
        tag.Value);
}

// Generate tag summary.

var tagsJson = JsonSerializer.Serialize(
    tags.ToDictionary(x => x.Key, x => x.Value.Count));

await File.WriteAllTextAsync(
    Path.Combine(tagsDir, "index.json"),
    tagsJson);


// Helpers

string[] GetMarkdownFiles(string directory)
{
    var files = Directory.GetFiles(
        directory,
        "*.md",
        SearchOption.AllDirectories);

    // Ensure that flattening does not cause filename collisions.

    var duplicates = files
        .GroupBy(
            x => Path.GetFileNameWithoutExtension(x),
            StringComparer.OrdinalIgnoreCase)
        .Where(x => x.Count() > 1)
        .ToArray();

    if (duplicates.Length > 0)
    {
        var conflictingFiles = string.Join(
            Environment.NewLine,
            duplicates.SelectMany(x => x));

        throw new InvalidOperationException(
            $"Duplicate content slugs in {directory}:" +
            Environment.NewLine +
            conflictingFiles);
    }

    return files;
}

void CleanDirectory(string directory, params string[] patterns)
{
    foreach (var pattern in patterns)
    {
        foreach (var file in Directory.GetFiles(
            directory,
            pattern,
            SearchOption.AllDirectories))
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
        var page = new IndexPage(
            name,
            chunks[i],
            i + 1,
            chunks.Length);

        var json = JsonSerializer.Serialize(page);

        await File.WriteAllTextAsync(
            Path.Combine(directory, $"{filePrefix}-{i + 1}.json"),
            json);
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