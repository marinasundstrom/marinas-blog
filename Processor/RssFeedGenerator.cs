using System.Globalization;
using System.Text;
using System.Xml;
using System.Xml.Linq;
using PersonalSite.Content.Articles;

internal static class RssFeedGenerator
{
    private const string SiteUrl = "https://sundstrom.dev";
    // Keep this in sync with the site's canonical article route.
    private const string ArticlePath = "/articles/";
    private static readonly XNamespace Atom = "http://www.w3.org/2005/Atom";
    private static readonly XNamespace Dc = "http://purl.org/dc/elements/1.1/";

    public static byte[] Generate(IEnumerable<PostInfo> posts, string? language = null)
    {
        var filename = language is null ? "rss.xml" : $"rss.{language}.xml";
        var title = language switch
        {
            "sv" => "Marina Sundström – Artiklar",
            "en" => "Marina Sundström – Articles (English)",
            _ => "Marina Sundström – Articles"
        };
        var channel = new XElement("channel",
            new XElement("title", title),
            new XElement("link", SiteUrl + ArticlePath),
            new XElement("description", language == "sv"
                ? "Artiklar om mjukvaruutveckling, AI och teknik."
                : "Articles about software engineering, AI and technology."),
            new XElement(Atom + "link",
                new XAttribute("href", $"{SiteUrl}/{filename}"),
                new XAttribute("rel", "self"),
                new XAttribute("type", "application/rss+xml")),
            language is null ? null : new XElement("language", language),
            posts.Where(post => language is null ||
                    string.Equals(NormalizeLanguage(post.Language), language, StringComparison.OrdinalIgnoreCase))
                .OrderByDescending(post => post.Published)
                .ThenBy(post => post.Slug, StringComparer.Ordinal)
                .Select(CreateItem));

        var document = new XDocument(new XDeclaration("1.0", "utf-8", null),
            new XElement("rss", new XAttribute("version", "2.0"),
                new XAttribute(XNamespace.Xmlns + "atom", Atom),
                new XAttribute(XNamespace.Xmlns + "dc", Dc), channel));
        using var stream = new MemoryStream();
        using (var writer = XmlWriter.Create(stream, new XmlWriterSettings
        {
            Encoding = new UTF8Encoding(false),
            Indent = true,
            NewLineChars = "\n"
        }))
            document.Save(writer);
        return stream.ToArray();
    }

    private static XElement CreateItem(PostInfo post)
    {
        var url = SiteUrl + ArticlePath + Uri.EscapeDataString(post.Slug);
        var language = NormalizeLanguage(post.Language);

        return new XElement("item",
            new XElement("title", post.Title),
            new XElement("link", url),
            new XElement("guid", new XAttribute("isPermaLink", "true"), url),
            new XElement("description", post.Summary ?? post.Subtitle ?? ""),
            post.Published is { } published
                ? new XElement("pubDate", FormatDate(new DateTimeOffset(published)))
                : null,
            string.IsNullOrWhiteSpace(post.Author)
                ? null
                : new XElement(Dc + "creator", post.Author),
            language is null
                ? null
                : new XElement(Dc + "language", language),
            post.Topics.Concat(post.Tags)
                .Where(value => !string.IsNullOrWhiteSpace(value))
                .Distinct(StringComparer.OrdinalIgnoreCase)
                .Select(value => new XElement("category", value)));
    }
    
    private static string? NormalizeLanguage(object? value)
    {
        var language = value?.ToString()?.Trim().Replace('_', '-');
        if (string.IsNullOrEmpty(language)) return null;
        if (language.Equals("English", StringComparison.OrdinalIgnoreCase)) return "en";
        if (language.Equals("Swedish", StringComparison.OrdinalIgnoreCase) ||
            language.Equals("Svenska", StringComparison.OrdinalIgnoreCase)) return "sv";
        return language.Split('-')[0].ToLowerInvariant();
    }

    private static string FormatDate(DateTimeOffset date) =>
        date.UtcDateTime.ToString("R", CultureInfo.InvariantCulture);

    private static string FormatDate(DateTime date) => FormatDate(
        new DateTimeOffset(date.Kind == DateTimeKind.Unspecified
            ? DateTime.SpecifyKind(date, DateTimeKind.Utc) : date));

    private static string FormatDate(DateOnly date) =>
        FormatDate(date.ToDateTime(TimeOnly.MinValue, DateTimeKind.Utc));
}
