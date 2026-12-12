namespace PersonalSite.Pages.Articles;

internal static class ArticleRoutes
{
    public const string Index = "/articles";

    public static string Post(string slug) => $"{Index}/{slug}";

    public static string Topic(string topic)
    {
        // A final segment containing a dot looks like a file to the Blazor development server.
        var suffix = topic.Contains('.') ? "/" : "";
        return $"/topics/{Uri.EscapeDataString(topic)}{suffix}";
    }

    public static string Page(string path, int page) => page <= 1 ? path : $"{path}?page={page}";
}
