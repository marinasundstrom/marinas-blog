using Microsoft.Extensions.Logging.Abstractions;
using PersonalSite.Pages.Articles;
using PersonalSite.Pages.Resume;
using Xunit;

namespace PersonalSite.Tests;

public class ResumeLoadingTests
{
    [Fact]
    public async Task CvGraphAndTimelineShareDataWithinTheSession()
    {
        using var handler = new ContentHandler();
        using var http = new HttpClient(handler) { BaseAddress = new Uri("https://example.test/") };
        var service = new ResumeService(http, NullLogger<ResumeService>.Instance);
        var articles = new ArticleService(http);

        var timeline = service.LoadDocumentAsync();
        var page = await service.LoadPageAsync();
        var graph = await service.LoadInteractiveAsync();
        Assert.Same(await timeline, page.Resume.Document);
        Assert.Same(page.Resume, graph.Resume);
        Assert.Same(graph.Stories, await service.LoadStoriesAsync());
        await service.LoadPageAsync();
        await articles.GetCatalogAsync(default);
        await articles.GetCatalogAsync(default);
        Assert.All(handler.Requests.Values, count => Assert.Equal(1, count));
    }

    [Theory]
    [InlineData("resume.json")]
    [InlineData("cv-stories.json")]
    [InlineData("work-samples.json")]
    public async Task UnavailableFilesCanBeRetried(string file)
    {
        using var handler = new ContentHandler(file);
        using var http = new HttpClient(handler) { BaseAddress = new Uri("https://example.test/") };
        var service = new ResumeService(http, NullLogger<ResumeService>.Instance);

        if (file == "resume.json")
            await Assert.ThrowsAsync<HttpRequestException>(() => service.LoadDocumentAsync());
        else
            await service.LoadInteractiveAsync();

        await service.LoadInteractiveAsync();
        await service.LoadInteractiveAsync();
        Assert.Equal(2, handler.Requests[file]);
    }

    private sealed class ContentHandler(string? failOnce = null) : HttpMessageHandler
    {
        public Dictionary<string, int> Requests { get; } = [];

        protected override Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken token)
        {
            var file = request.RequestUri!.Segments.Last();
            Requests[file] = Requests.GetValueOrDefault(file) + 1;
            if (file == failOnce && Requests[file] == 1)
                return Task.FromResult(new HttpResponseMessage(System.Net.HttpStatusCode.ServiceUnavailable));
            var body = file switch
            {
                "resume.json" => """{"experience":[],"education":[]}""",
                "_catalog.json" => "[]",
                _ => "{}"
            };
            return Task.FromResult(new HttpResponseMessage { Content = new StringContent(body) });
        }
    }
}
