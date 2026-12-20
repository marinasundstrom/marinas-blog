using PersonalSite.Shared;
using PersonalSite.Pages.Resume;
using PersonalSite.Pages.Resume.Graph;
using PersonalSite.Pages.Resume.Projects;

namespace PersonalSite.Pages.Portfolio;

public record PortfolioLink(string Label, string? Url = null, string? SampleKey = null, string[]? AlternateVideos = null, string? StoryKey = null);

public record PortfolioEntry(GraphNode Project, GraphNode[] Skills, WorkSample? Sample = null, PortfolioLink? Link = null, WorkSample? LinkedSample = null, WorkSample[]? AlternateVideos = null)
{
    public string Title => Sample?.PortfolioTitle ?? Sample?.Title ?? Project.Label;

    public string Destination => Sample is null ? Project.ArticlePath : SampleUrl(Sample);

    public string? LinkUrl => Link?.StoryKey is { } story ? $"{Project.ArticlePath}#story-{story}"
        : LinkedSample is not null ? SampleUrl(LinkedSample) : Link?.Url;

    public string LinkIcon => Link?.StoryKey is not null ? "document" : LinkedSample?.Icon
        ?? (Link?.Url?.StartsWith("https://github.com/", StringComparison.OrdinalIgnoreCase) == true ? "code" : "media-play");

    public static string SampleUrl(WorkSample sample) =>
        sample.Url.StartsWith(SiteMetadata.SiteUrl + "/articles/", StringComparison.Ordinal)
            ? sample.Url[SiteMetadata.SiteUrl.Length..]
            : sample.Url;

    public string Metadata
    {
        get
        {
            var kind = Project.ProjectTypeLabel ?? (Project.Type == "project" ? "Work project" : null);
            var format = Sample?.Type switch
            {
                WorkSampleType.TechnicalVideo => "Video",
                WorkSampleType.Article => "Article",
                _ => null
            };
            return string.Join(" · ", new[] { Sample is null ? kind : format, Project.Period, Sample?.Language }
                .Where(value => !string.IsNullOrWhiteSpace(value)));
        }
    }
}
