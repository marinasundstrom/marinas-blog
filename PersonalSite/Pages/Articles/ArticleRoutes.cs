using PersonalSite.Content.Articles;

namespace PersonalSite.Pages.Articles;

internal static class ArticleRoutes
{
    public const string Index = "/articles";

    public static string Post(string slug) => $"{Index}/{slug}";

    public static string Topic(string name) => $"/topics/{ArticleTopic.Find(name)!.Slug}";

    public static string Tag(string name) => $"{Index}?tag={Uri.EscapeDataString(name)}";

    public static string Page(string path, int page) =>
        page <= 1 ? path : $"{path}{(path.Contains('?') ? '&' : '?')}page={page}";
}
