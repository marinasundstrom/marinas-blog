namespace PersonalSite.Content.Articles;

public record ArticleIndexPage(
    string? Name,
    IEnumerable<PostInfo> Posts,
    int Page,
    int TotalPages)
{
    public const int PageSize = 5;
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
    string[] Topics,
    string[] Tags,
    string Language);
