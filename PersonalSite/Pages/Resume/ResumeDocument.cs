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
    public ExperienceProject[] Projects { get; set; } = [];
}
