using YamlDotNet.Serialization;

namespace PersonalSite.Content.Articles;

public class BlogFrontMatter
{
    [YamlMember(Alias = "tags")]
    public string[]? Tags { get; set; }

    [YamlMember(Alias = "topics")]
    public string[]? Topics { get; set; }

    [YamlMember(Alias = "cv")]
    public Dictionary<string, string>? Cv { get; set; }

    [YamlMember(Alias = "language")]
    public string Language { get; set; } = "en";

    [YamlIgnore]
    public string[] ArticleTopics => ArticleTopic.Resolve(Topics);

    [YamlIgnore]
    public string[] ArticleTags => (Tags ?? []).Select(tag => tag.Trim())
        .Where(tag => tag.Length > 0).Distinct(StringComparer.OrdinalIgnoreCase).ToArray();

    [YamlMember(Alias = "title")]
    public string Title { get; set; }

    [YamlMember(Alias = "subtitle")]
    public string? Subtitle { get; set; }

    [YamlMember(Alias = "summary")]
    public string? Summary { get; set; }

    [YamlMember(Alias = "author")]
    public string Author { get; set; }

    [YamlMember(Alias = "published")]
    public DateTime? Published { get; set; }

    [YamlMember(Alias = "social_title")]
    public string? SocialTitle { get; set; }

    [YamlMember(Alias = "social_image")]
    public string? SocialImage { get; set; }

    [YamlMember(Alias = "social_image_alt")]
    public string? SocialImageAlt { get; set; }

    [YamlMember(Alias = "image")]
    public string? Image { get; set; }

    [YamlMember(Alias = "image_credit_name")]
    public string? ImageCreditName { get; set; }

    [YamlMember(Alias = "image_credit_url")]
    public string? ImageCreditUrl { get; set; }

    [YamlMember(Alias = "image_alt")]
    public string? ImageAlt { get; set; }

    [YamlMember(Alias = "redirect_from")]
    public string[] RedirectFrom { get; set; }

    [YamlMember(Alias = "draft")]
    public bool? IsDraft { get; set; }
}