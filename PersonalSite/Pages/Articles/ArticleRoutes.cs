namespace PersonalSite.Pages.Articles;

internal static class ArticleRoutes
{
    public const string Index = "/articles";

    public static string Post(string slug) => $"{Index}/{slug}";

    public static string Tag(string tag) => $"{Index}/tags/{EncodeTag(tag)}";

    internal static string EncodeTag(string tag) => Uri.EscapeDataString(tag).Replace(".", "%2E");

    public static string Page(string path, int page) => page <= 1 ? path : $"{path}?page={page}";
}
