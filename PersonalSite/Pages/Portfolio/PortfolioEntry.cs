using PersonalSite.Shared;
using PersonalSite.Pages.Resume;
using PersonalSite.Pages.Resume.Graph;
using PersonalSite.Pages.Resume.Projects;

namespace PersonalSite.Pages.Portfolio;

public record PortfolioLink(string Label, string? Url = null, string? SampleKey = null, string[]? AlternateVideos = null);

public record PortfolioEntry(GraphNode Project, GraphNode[] Skills, WorkSample? Sample = null, PortfolioLink? Link = null, WorkSample? LinkedSample = null, WorkSample[]? AlternateVideos = null)
{
    public string Title => Sample?.PortfolioTitle ??
        (Sample is null || Project.ProjectTypeLabel == ExperienceProjectType.Exploration.Label()
            ? Project.Label
            : Sample.Title);

    public string Destination => Sample is null ? Project.ArticlePath
        : Sample.Url.StartsWith(SiteMetadata.SiteUrl + "/articles/", StringComparison.Ordinal)
            ? Sample.Url[SiteMetadata.SiteUrl.Length..]
            : Sample.Url;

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
            return string.Join(" · ", new[] { kind, Project.Period, format, Sample?.Language }
                .Where(value => !string.IsNullOrWhiteSpace(value)));
        }
    }
}
