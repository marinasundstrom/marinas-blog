namespace PersonalSite.Shared;

public static class SiteMetadata
{
    public const string Name = "Marina Sundström";
    public const string SiteUrl = "https://www.sundstrom.dev";
    public const string LinkedInUrl = "https://www.linkedin.com/in/marinasundstrom";
    public const string BuyMeACoffeeUrl = "https://www.buymeacoffee.com/marna.li";
    public const string DefaultImage = "/assets/sundstrom-social.png";
    public const string DefaultDescription =
        "Articles and personal reflections by Marina Sundström on software development, " +
        "technology, AI, and the people and practices shaping the software industry.";

    public static string AbsoluteUrl(string path) =>
        new System.Uri(new System.Uri(SiteUrl), path).AbsoluteUri;

    public static string ArticleUrl(string slug) => AbsoluteUrl($"/articles/{slug}");
}
