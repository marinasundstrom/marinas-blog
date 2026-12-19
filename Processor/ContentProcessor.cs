using System.Text;
using System.Text.Json;
using PersonalSite.Content.Articles;

internal sealed class ContentProcessor(string content, string output)
{
    private readonly string pages = Path.Combine(content, "pages");
    private readonly string posts = Path.Combine(content, "posts");
    private readonly string drafts = Path.Combine(content, "posts", "drafts");
    private readonly string pageOutput = Path.Combine(output, "pages");
    private readonly string postOutput = Path.Combine(output, "posts");
    private readonly string topicOutput = Path.Combine(output, "tags");

    private sealed record Source(byte[] Bytes, PostInfo? Post);
    private Dictionary<string, Source> sources = new();

    public Dictionary<string, (DateTime Modified, long Length)> Snapshot() =>
        Discover(pages).Concat(Discover(posts)).Select(path => new FileInfo(path))
            .ToDictionary(file => file.FullName, file => (file.LastWriteTimeUtc, file.Length));

    private static bool Within(string path, string directory) =>
        path == directory || path.StartsWith(directory + Path.DirectorySeparatorChar, StringComparison.Ordinal);

    public bool IsRelevant(string path) =>
        Within(path, pages) || (Within(path, posts) && !Within(path, drafts));

    private bool IsPage(string path) => Within(path, pages);

    private bool IsContentFile(string path) =>
        Path.GetExtension(path) is ".md" || (IsPage(path) && Path.GetExtension(path) == ".json");

    private IEnumerable<string> Discover(string directory)
    {
        if (!IsRelevant(directory) || !Directory.Exists(directory)) yield break;
        foreach (var file in Directory.EnumerateFiles(directory).Where(IsContentFile))
            yield return file;
        foreach (var child in Directory.EnumerateDirectories(directory))
            foreach (var file in Discover(child))
                yield return file;
    }

    private void ValidateSourceFolders()
    {
        if (!Directory.Exists(pages)) throw new DirectoryNotFoundException(pages);
        if (!Directory.Exists(posts)) throw new DirectoryNotFoundException(posts);
    }

    public void Refresh()
    {
        ValidateSourceFolders();
        foreach (var directory in new[] { pageOutput, postOutput, topicOutput })
            Directory.CreateDirectory(directory);
        Apply(Discover(pages).Concat(Discover(posts)).Union(sources.Keys), full: true);
        Console.WriteLine($"Processed {sources.Values.Count(s => s.Post != null)} posts.");
    }

    public void Update(IEnumerable<string> paths)
    {
        ValidateSourceFolders();
        var files = new HashSet<string>();
        foreach (var path in paths)
        {
            if (Directory.Exists(path)) files.UnionWith(Discover(path));
            else if (IsContentFile(path)) files.Add(path);

            // A directory rename/delete may arrive without events for its children.
            if (!File.Exists(path))
                files.UnionWith(sources.Keys.Where(file => Within(file, path)));
        }
        Apply(files, full: false);
    }

    private void Apply(IEnumerable<string> paths, bool full)
    {
        var next = new Dictionary<string, Source>(sources);
        var changed = new HashSet<string>();
        foreach (var path in paths)
        {
            if (!File.Exists(path))
            {
                if (next.Remove(path)) changed.Add(path);
                continue;
            }

            var bytes = File.ReadAllBytes(path);
            if (sources.TryGetValue(path, out var previous) && bytes.AsSpan().SequenceEqual(previous.Bytes))
                continue;

            next[path] = new Source(bytes, IsPage(path) ? null : ReadPost(path, bytes));
            changed.Add(path);
        }
        if (!full && changed.Count == 0) return;

        // Validate the final state of the batch before touching flattened outputs.
        var targets = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase);
        foreach (var path in next.Keys)
        {
            var target = Destination(path);
            if (!targets.TryAdd(target, path))
                throw new InvalidOperationException($"Duplicate content filenames: {targets[target]} and {path}");
        }

        var expected = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        foreach (var path in full ? next.Keys.AsEnumerable() : changed)
        {
            if (!next.TryGetValue(path, out var source) || (!IsPage(path) && source.Post is null)) continue;
            var target = Destination(path);
            expected.Add(target);
            WriteIfChanged(target, source.Bytes);
        }
        foreach (var path in changed)
        {
            var target = Destination(path);
            if (!expected.Contains(target)) Remove(target);
        }

        UpdateIndexes(next, changed, expected, full);
        if (full)
        {
            var generated = Directory.EnumerateFiles(pageOutput).Concat(Directory.EnumerateFiles(postOutput))
                .Concat(Directory.EnumerateFiles(topicOutput, "*.json"));
            foreach (var file in generated)
                if (Path.GetExtension(file) is ".md" or ".json" && !expected.Contains(file)) Remove(file);
        }
        sources = next;
    }

    private void UpdateIndexes(Dictionary<string, Source> next, HashSet<string> changed,
        HashSet<string> expected, bool full)
    {
        var affectedTopics = new HashSet<string>();
        var countsChanged = full;
        var tagsChanged = full;
        var postsChanged = full;
        foreach (var path in changed.Where(path => !IsPage(path)))
        {
            var before = sources.GetValueOrDefault(path)?.Post;
            var after = next.GetValueOrDefault(path)?.Post;
            if (before is null && after is null) continue;
            // Editing text beyond the excerpt often leaves the entire index entry unchanged.
            var topicsChanged = !(before?.Topics ?? []).SequenceEqual(after?.Topics ?? []);
            var changedTags = !(before?.Tags ?? []).SequenceEqual(after?.Tags ?? []);
            if (!topicsChanged && !changedTags && before is not null && after is not null &&
                before with { Topics = after.Topics, Tags = after.Tags } == after) continue;
            tagsChanged |= changedTags;
            postsChanged = true;
            countsChanged |= topicsChanged;
            affectedTopics.UnionWith(before?.Topics ?? []);
            affectedTopics.UnionWith(after?.Topics ?? []);
        }

        if (!postsChanged) return;
        var published = next.Values.Select(s => s.Post).OfType<PostInfo>()
            .OrderByDescending(p => p.Published).ThenBy(p => p.Slug, StringComparer.Ordinal).ToArray();
        WriteFeeds(published);
        var topics = published.SelectMany(post => post.Topics.Select(topic => (topic, post)))
            .ToLookup(pair => pair.topic, pair => pair.post);
        WriteIndex(postOutput, "_index", null, published, expected);
        if (full) affectedTopics.UnionWith(topics.Select(g => g.Key));
        foreach (var topic in affectedTopics)
            WriteIndex(topicOutput, ArticleTopic.Find(topic)!.Slug, topic, topics[topic], expected);

        // Filtered views and related links need metadata across all pages.
        var catalog = Path.Combine(postOutput, "_catalog.json");
        expected.Add(catalog);
        WriteIfChanged(catalog, JsonSerializer.SerializeToUtf8Bytes(published));

        if (tagsChanged)
        {
            var tags = published.SelectMany(post => post.Tags).GroupBy(tag => tag, StringComparer.OrdinalIgnoreCase)
                .OrderBy(g => g.Key, StringComparer.Ordinal).ToDictionary(g => g.Key, g => g.Count());
            var tagPath = Path.Combine(topicOutput, "_tags.json");
            expected.Add(tagPath);
            WriteIfChanged(tagPath, JsonSerializer.SerializeToUtf8Bytes(tags));
        }

        if (countsChanged)
        {
            var counts = topics.OrderBy(g => g.Key, StringComparer.Ordinal).ToDictionary(g => g.Key, g => g.Count());
            var summary = Path.Combine(topicOutput, "index.json");
            expected.Add(summary);
            WriteIfChanged(summary, JsonSerializer.SerializeToUtf8Bytes(counts));
        }
    }

    private void WriteFeeds(PostInfo[] published)
    {
        foreach (var language in new string?[] { null, "en", "sv" })
        {
            var filename = language is null ? "rss.xml" : $"rss.{language}.xml";
            WriteIfChanged(Path.Combine(output, filename),
                RssFeedGenerator.Generate(published, language));
        }
    }

    private string Destination(string path) =>
        Path.Combine(IsPage(path) ? pageOutput : postOutput, Path.GetFileName(path));

    private static PostInfo? ReadPost(string path, byte[] bytes)
    {
        using var reader = new StreamReader(new MemoryStream(bytes), Encoding.UTF8);
        var text = reader.ReadToEnd();
        var meta = MarkdownExtensions.GetFrontMatter<BlogFrontMatter>(text);
        if (meta is null || meta.IsDraft == true) return null;
        return new PostInfo(meta.Title, meta.Subtitle, meta.Summary, Path.GetFileNameWithoutExtension(path),
            meta.Author, meta.Image, meta.Published, ReadingTime.Estimate(text), text.ToHtml().TruncateHtml(500), meta.ArticleTopics,
            meta.ArticleTags, meta.Language);
    }

    private static void WriteIndex(string directory, string prefix, string? name,
        IEnumerable<PostInfo> entries, HashSet<string> expected)
    {
        if (Path.GetFileName(prefix) != prefix)
            throw new InvalidOperationException($"Invalid topic filename: {prefix}");
        var chunks = entries.Chunk(ArticleIndexPage.PageSize).ToArray();
        string PagePath(int number) => Path.Combine(directory, $"{prefix}-{number}.json");
        for (var i = 0; i < chunks.Length; i++)
        {
            var page = new ArticleIndexPage(name, chunks[i], i + 1, chunks.Length);
            var path = PagePath(i + 1);
            expected.Add(path);
            WriteIfChanged(path, JsonSerializer.SerializeToUtf8Bytes(page));
        }
        for (var number = chunks.Length + 1; File.Exists(PagePath(number)); number++)
            Remove(PagePath(number));
    }

    private static void WriteIfChanged(string path, byte[] bytes)
    {
        if (File.Exists(path) && bytes.AsSpan().SequenceEqual(File.ReadAllBytes(path))) return;
        File.WriteAllBytes(path, bytes);
        Console.WriteLine($"Updated {path}");
    }

    private static void Remove(string path)
    {
        if (!File.Exists(path)) return;
        File.Delete(path);
        Console.WriteLine($"Removed {path}");
    }
}
