using Microsoft.AspNetCore.WebUtilities;
using PersonalSite.Content.Articles;

namespace PersonalSite.Pages.Articles;

public sealed record ArticleFilter(string? Query, string? Tag, string? Language)
{
    public bool Active => Query != null || Tag != null || Language != null;

    public static ArticleFilter Create(string? query, string? tag, string? language) =>
        new(Clean(query), Clean(tag), language is "en" or "sv" ? language : null);

    private static string? Clean(string? value) => string.IsNullOrWhiteSpace(value) ? null : value.Trim();

    public string Url => QueryHelpers.AddQueryString(ArticleRoutes.Index, new Dictionary<string, string?>
    {
        ["tag"] = Tag, ["q"] = Query, ["lang"] = Language
    });

    public ArticleIndexPage Apply(IEnumerable<PostInfo> posts, int page)
    {
        var matches = posts.Where(Matches).Chunk(ArticleIndexPage.PageSize).ToArray();
        return new ArticleIndexPage(null, matches.ElementAtOrDefault(page - 1) ?? [], page, matches.Length);
    }

    private bool Matches(PostInfo post)
    {
        if (Language != null && post.Language != Language) return false;
        if (Tag != null && !post.Tags.Contains(Tag, StringComparer.OrdinalIgnoreCase)) return false;
        if (Query == null) return true;
        var text = string.Join(" ", new[] { post.Title, post.Subtitle, post.Summary }
            .Concat(post.Topics).Concat(post.Tags));
        return text.Contains(Query, StringComparison.OrdinalIgnoreCase);
    }
}
