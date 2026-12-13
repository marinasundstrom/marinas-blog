using System.Text.Json.Serialization;
using PersonalSite.Pages.Resume.Graph;

namespace PersonalSite.Pages.Resume;

[JsonConverter(typeof(JsonStringEnumConverter))]
public enum WorkSampleType { SourceCode, TechnicalVideo, Article, LiveDemo, Package, Presentation, Website }

public sealed record WorkSample(string Title, WorkSampleType Type, string Url, string? Description = null,
    string[]? Projects = null, string[]? Skills = null, string? Language = null, string? PortfolioTitle = null)
{
    internal IEnumerable<string> Targets()
    {
        foreach (var project in Projects ?? [])
            yield return project.StartsWith("experience:", StringComparison.Ordinal) ? project : $"independent:{project}";
        foreach (var skill in Skills ?? [])
            yield return CompetencyGraphBuilder.SkillId(skill);
    }
}
