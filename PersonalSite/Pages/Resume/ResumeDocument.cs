using PersonalSite.Pages.Resume.Contexts;
using System.Text.Json.Serialization;
using PersonalSite.Pages.Resume.Education;
using PersonalSite.Pages.Resume.Experiences;
using PersonalSite.Pages.Resume.Projects;

namespace PersonalSite.Pages.Resume;

public record CompanyAlias(string Name, string? Relationship = null);

public class ResumeDocument
{
    [JsonIgnore]
    public Dictionary<string, WorkContext> ContextCatalog { get; set; } = [];

    [JsonPropertyName("companyContexts")]
    public Dictionary<string, Dictionary<string, ContextUse>> CompanyContexts { get; set; } = [];

    [JsonPropertyName("companyAliases")]
    public Dictionary<string, CompanyAlias[]> CompanyAliases { get; set; } = [];

    [JsonPropertyName("experience")]
    public Experience[] Experience { get; set; } = null!;

    [JsonPropertyName("education")]
    public EducationEntry[] Education { get; set; } = null!;

    [JsonPropertyName("projects")]
    public StandaloneProject[] Projects { get; set; } = [];

    internal IEnumerable<StandaloneEntry> StandaloneEntries()
    {
        foreach (var project in Projects.InResumeOrder())
        {
            yield return new(project, null);
            foreach (var child in project.Projects)
                yield return new(child, project);
        }
    }
}
