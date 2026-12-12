using System.Net.Http.Json;
using System.Text.Json;
using PersonalSite.Content.Articles;

namespace PersonalSite.Pages.Articles;

public sealed class ArticleService(HttpClient http)
{
    public async Task<ArticleIndexPage> GetIndexAsync(int page, string? tag, CancellationToken cancellationToken)
    {
        var prefix = tag is null ? "/posts/_index" : $"/tags/{ArticleRoutes.EncodeTag(tag)}";
        return await http.GetFromJsonAsync<ArticleIndexPage>($"{prefix}-{page}.json", cancellationToken)
            ?? throw new JsonException("Expected an article index page.");
    }

    public async Task<Dictionary<string, int>> GetTagsAsync() =>
        await http.GetFromJsonAsync<Dictionary<string, int>>("/tags/index.json")
            ?? throw new JsonException("Expected an article tag index.");
}
