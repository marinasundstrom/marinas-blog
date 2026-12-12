using System.Text.Json.Serialization;

namespace PersonalSite.Content.Articles;

public record ArticleIndexPage(
    string? Name,
    IEnumerable<PostInfo> Posts,
    int Page,
    int TotalPages)
{
    // Static file hosts can treat a leading dot as a hidden file.
    public static string TopicFilePrefix(string topic) => topic.StartsWith('.') ? $"tag-{topic}" : topic;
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
    [property: JsonPropertyName("Tags")] string[]? Topics);
