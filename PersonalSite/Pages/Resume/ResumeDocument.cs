using PersonalSite.Pages.Resume.Contexts;
using System.Text.Json.Serialization;
using PersonalSite.Pages.Resume.Education;
using PersonalSite.Pages.Resume.Experiences;
using PersonalSite.Pages.Resume.Projects;

namespace PersonalSite.Pages.Resume;

public record CvActivity(string Title, string? Note = null, string? Period = null, string[]? Skills = null, string? Role = null);

public record IndependentActivityGroup(string Title, string EducationId, CvActivity[] Activities);

public record CompanyProfile(string Description, string? WebsiteTitle = null);

public record CompanyAlias(string Name, string? Relationship = null);

public record Language(string? Proficiency = null, string? Comment = null, bool IncludeInCv = true);

public class ResumeDocument
{
    [JsonIgnore]
    public Dictionary<string, WorkContext> ContextCatalog { get; set; } = [];

    [JsonIgnore]
    public Dictionary<string, WorkSample[]> WorkSamples { get; set; } = [];

    [JsonIgnore]
    public Dictionary<string, WorkSample> SampleCatalog { get; set; } = [];

    [JsonPropertyName("highlightedSkills")]
    public string[] HighlightedSkills { get; set; } = [];

    [JsonPropertyName("companyProfiles")]
    public Dictionary<string, CompanyProfile> CompanyProfiles { get; set; } = [];

    [JsonPropertyName("companyContexts")]
    public Dictionary<string, Dictionary<string, ContextUse>> CompanyContexts { get; set; } = [];

    [JsonPropertyName("companyAliases")]
    public Dictionary<string, CompanyAlias[]> CompanyAliases { get; set; } = [];

    [JsonPropertyName("experience")]
    public Experience[] Experience { get; set; } = null!;

    [JsonPropertyName("languages")]
    public Dictionary<string, Language> Languages { get; set; } = [];

    [JsonIgnore]
    public IEnumerable<KeyValuePair<string, Language>> SpokenLanguages =>
        Languages.Where(pair => pair.Value.IncludeInCv && !string.IsNullOrWhiteSpace(pair.Value.Proficiency));

    [JsonPropertyName("independentActivityGroups")]
    public IndependentActivityGroup[] IndependentActivityGroups { get; set; } = [];

    public IEnumerable<IndependentActivityGroup> RelatedActivities(string educationId) =>
        IndependentActivityGroups.Where(group => group.EducationId == educationId);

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
