namespace PersonalSite.Content.Articles;

public record ArticleIndexPage(
    string? Name,
    IEnumerable<PostInfo> Posts,
    int Page,
    int TotalPages)
{
    // Static file hosts can treat a leading dot as a hidden file.
    public static string TagFilePrefix(string tag) => tag.StartsWith('.') ? $"tag-{tag}" : tag;
}

public record PostInfo(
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
