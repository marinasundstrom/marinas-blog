using System.Net.Http.Json;
using System.Text.Json;
using PersonalSite.Content.Articles;

namespace PersonalSite.Pages.Articles;

public sealed class ArticleService(HttpClient http)
{
    public async Task<ArticleIndexPage> GetIndexAsync(int page, string? topic, CancellationToken cancellationToken)
    {
        var prefix = topic is null ? "/posts/_index" : $"/tags/{Uri.EscapeDataString(ArticleIndexPage.TopicFilePrefix(topic))}";
        return await http.GetFromJsonAsync<ArticleIndexPage>($"{prefix}-{page}.json", cancellationToken)
            ?? throw new JsonException("Expected an article index page.");
    }

    public async Task<Dictionary<string, int>> GetTopicsAsync() =>
        await http.GetFromJsonAsync<Dictionary<string, int>>("/tags/index.json")
            ?? throw new JsonException("Expected an article topic index.");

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
            Topics = frontmatter.ArticleTopics,
            Content = markdown,
            EstimatedTime = isArticle ? ReadingTime.Estimate(markdown) : null
        };
    }
}
