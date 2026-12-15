using System.Net.Http.Json;
using System.Text.Json;
using PersonalSite.Content.Articles;

namespace PersonalSite.Pages.Articles;

public sealed class ArticleService(HttpClient http)
{
    public async Task<ArticleIndexPage> GetIndexAsync(int page, ArticleTopic? topic, CancellationToken cancellationToken)
    {
        var prefix = topic is null ? "/posts/_index" : $"/tags/{topic.Slug}";
        return await http.GetFromJsonAsync<ArticleIndexPage>($"{prefix}-{page}.json", cancellationToken)
            ?? throw new JsonException("Expected an article index page.");
    }

    public async Task<Dictionary<string, int>> GetTopicsAsync() =>
        await http.GetFromJsonAsync<Dictionary<string, int>>("/tags/index.json")
            ?? throw new JsonException("Expected an article topic index.");

    public async Task<Dictionary<string, int>> GetTagsAsync() =>
        await http.GetFromJsonAsync<Dictionary<string, int>>("/tags/_tags.json")
            ?? throw new JsonException("Expected article tags.");

    private PostInfo[]? catalog;

    public async Task<PostInfo[]> GetCatalogAsync(CancellationToken cancellationToken) =>
        catalog ??= await http.GetFromJsonAsync<PostInfo[]>("/posts/_catalog.json", cancellationToken)
            ?? throw new JsonException("Expected an article catalog.");

    public async Task<PostInfo[]> GetRelatedAsync(Post post, CancellationToken cancellationToken)
    {
        var catalog = await GetCatalogAsync(cancellationToken);
        // Give a shared specialist tag more weight than a common platform or language.
        var tagCounts = catalog.SelectMany(p => p.Tags).CountBy(tag => tag, StringComparer.OrdinalIgnoreCase)
            .ToDictionary(StringComparer.OrdinalIgnoreCase);
        var topicCounts = catalog.SelectMany(p => p.Topics).CountBy(topic => topic).ToDictionary();

        double Score(PostInfo candidate) =>
            candidate.Topics.Intersect(post.Topics).Sum(topic => 1.0 / topicCounts[topic]) +
            candidate.Tags.Intersect(post.Tags, StringComparer.OrdinalIgnoreCase).Sum(tag => 2.0 / tagCounts[tag]);

        return catalog.Where(p => p.Slug != post.Slug)
            .Select(p => (Article: p, Score: Score(p)))
            .Where(p => p.Score > 0)
            .OrderByDescending(p => p.Score)
            .ThenByDescending(p => p.Article.Language == post.Language)
            .Take(3).Select(p => p.Article).ToArray();
    }

    public async Task<Post> GetPostAsync(string slug, bool isArticle, CancellationToken cancellationToken)
    {
        var folder = isArticle ? "posts" : "pages";
        var markdown = await http.GetStringAsync($"/{folder}/{slug}.md", cancellationToken);
        var frontmatter = MarkdownExtensions.GetFrontMatter<BlogFrontMatter>(markdown)
            ?? throw new InvalidDataException("Missing Markdown front matter.");

        return new Post
        {
            Title = frontmatter.Title,
            SocialTitle = frontmatter.SocialTitle,
            Subtitle = frontmatter.Subtitle,
            Summary = frontmatter.Summary,
            Slug = slug,
            Author = frontmatter.Author,
            Published = frontmatter.Published,
            SocialImage = frontmatter.SocialImage,
            SocialImageAlt = frontmatter.SocialImageAlt,
            Image = frontmatter.Image,
            ImageAlt = frontmatter.ImageAlt,
            ImageCredit = frontmatter.ImageCreditName,
            CvLinks = (frontmatter.Cv ?? [])
                .Where(pair => !string.IsNullOrWhiteSpace(pair.Key) && pair.Value is not null &&
                    pair.Value.Split(':', 2) is ["experience" or "independent", var name] &&
                    !string.IsNullOrWhiteSpace(name))
                .ToDictionary(pair => pair.Key, pair => pair.Value),
            Topics = frontmatter.ArticleTopics,
            Tags = frontmatter.ArticleTags,
            Language = frontmatter.Language,
            Content = markdown,
            EstimatedTime = isArticle ? ReadingTime.Estimate(markdown) : null
        };
    }
}
