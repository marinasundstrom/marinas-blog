namespace PersonalSite.Pages.Articles;

public sealed class Post
{
    public required string Title { get; init; }

    public string? Subtitle { get; init; }

    public string? Summary { get; init; }

    public IReadOnlyDictionary<string, string> CvLinks { get; init; } = new Dictionary<string, string>();

    public required string Slug { get; init; }

    public required string[] Topics { get; init; }
    public required string[] Tags { get; init; }
    public required string Language { get; init; }

    public string? Author { get; init; }

    public DateTime? Published { get; init; }

    public TimeSpan? EstimatedTime { get; init; }

    public string? Image { get; init; }

    public string? SocialTitle { get; init; }

    public string? SocialImage { get; init; }

    public string? SocialImageAlt { get; init; }

    public string? ImageAlt { get; init; }

    public string? ImageCredit { get; init; }

    public required string Content { get; init; }
}
