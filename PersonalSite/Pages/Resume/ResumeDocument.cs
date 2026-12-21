using PersonalSite.Pages.Resume.Graph;
using PersonalSite.Pages.Resume.Contexts;
using System.Text.Json.Serialization;
using PersonalSite.Pages.Resume.Education;
using PersonalSite.Pages.Resume.Experiences;
using PersonalSite.Pages.Resume.Projects;

namespace PersonalSite.Pages.Resume;

public record CvActivity(string Title, string? Note = null, string? Period = null,
    string[]? Skills = null, string? Role = null, Dictionary<string, string>? LanguageUse = null);

internal record ActivityReference(string NodeId, string Parent, CvActivity Activity);

public record IndependentActivityGroup(string Title, string EducationId, CvActivity[] Activities);

public record CvAward(string Title, string Period, string Note, string[] Nodes);

public record CompanyProfile(string Description, string? WebsiteTitle = null);

public record CompanyAlias(string Name, string? Relationship = null);

public record Language(string? Proficiency = null, string? Comment = null, bool IncludeInCv = true);

// Public data. Store only professional roles, keyed by the experience where we worked together.
public record CvPerson(Dictionary<string, string> Roles);

public record CvProfile(string Location, string Email, JobSearch? JobSearch = null, string? Headline = null, string[]? PreferredRoleIds = null);
public record JobSearch(bool Active, string Preferences);

public class ResumeDocument
{
    [JsonPropertyName("profile")]
    public CvProfile? Profile { get; set; }

    [JsonIgnore]
    public Dictionary<string, ProfessionalRole> RoleCatalog { get; set; } = [];

    [JsonPropertyName("people")]
    public Dictionary<string, CvPerson> People { get; set; } = [];

    [JsonIgnore]
    public Dictionary<string, WorkContext> ContextCatalog { get; set; } = [];

    [JsonIgnore]
    public Dictionary<string, WorkSample[]> WorkSamples { get; set; } = [];

    [JsonIgnore]
    public Dictionary<string, WorkSample> SampleCatalog { get; set; } = [];

    [JsonPropertyName("highlightedSkills")]
    public string[] HighlightedSkills { get; set; } = [];

    [JsonPropertyName("highlightedRoles")]
    public string[] HighlightedRoles { get; set; } = [];

    [JsonPropertyName("companyProfiles")]
    public Dictionary<string, CompanyProfile> CompanyProfiles { get; set; } = [];

    [JsonPropertyName("companyContexts")]
    public Dictionary<string, Dictionary<string, ContextUse>> CompanyContexts { get; set; } = [];

    [JsonPropertyName("companyAliases")]
    public Dictionary<string, CompanyAlias[]> CompanyAliases { get; set; } = [];

    [JsonPropertyName("experience")]
    public Experience[] Experience { get; set; } = null!;

    // When both begin on the same day, the employment precedes the assignment.
    public IEnumerable<Experience> ExperiencesInCareerOrder() => Experience
        .OrderBy(role => role.StartDate)
        .ThenBy(role => role.Consultant)
        .ThenBy(role => role.Company, StringComparer.Ordinal)
        .ThenBy(role => role.Title, StringComparer.Ordinal);

    [JsonPropertyName("languages")]
    public Dictionary<string, Language> Languages { get; set; } = [];

    [JsonIgnore]
    public IEnumerable<KeyValuePair<string, Language>> SpokenLanguages =>
        Languages.Where(pair => pair.Value.IncludeInCv && !string.IsNullOrWhiteSpace(pair.Value.Proficiency));

    [JsonPropertyName("independentActivityGroups")]
    public IndependentActivityGroup[] IndependentActivityGroups { get; set; } = [];

    public IEnumerable<IndependentActivityGroup> RelatedActivities(string educationId) =>
        IndependentActivityGroups.Where(group => group.EducationId == educationId);

    [JsonPropertyName("awards")]
    public CvAward[] Awards { get; set; } = [];

    [JsonPropertyName("education")]
    public EducationEntry[] Education { get; set; } = null!;

    [JsonPropertyName("projects")]
    public StandaloneProject[] Projects { get; set; } = [];

    internal IEnumerable<(string Key, RoleAssignment Value, bool IsProject)> RoleAssignments()
    {
        foreach (var position in Experience)
        foreach (var (key, assignment) in position.RoleAssignments)
            if (RoleCatalog.ContainsKey(key)) yield return (key, assignment, false);

        var projects = Experience.SelectMany(position => position.Projects)
            .Concat(StandaloneEntries().Select(entry => entry.Project));
        foreach (var project in projects)
        foreach (var (key, assignment) in project.RoleAssignments)
            if (RoleCatalog.ContainsKey(key)) yield return (key, assignment, true);
    }

    internal IEnumerable<ActivityReference> ActivityReferences()
    {
        foreach (var role in Experience)
        {
            foreach (var activity in role.Activities)
                yield return new(CompetencyGraphBuilder.ExperienceId(role), $"{role.Title} · {role.Company}", activity);
            foreach (var project in role.Projects)
            foreach (var activity in project.Activities)
                yield return new(CompetencyGraphBuilder.WorkProjectId(role, project), project.Title, activity);
        }
        foreach (var entry in StandaloneEntries())
        foreach (var activity in entry.Project.Activities)
            yield return new(CompetencyGraphBuilder.StandaloneProjectId(entry.Project), entry.Title, activity);
        foreach (var group in IndependentActivityGroups)
        foreach (var activity in group.Activities)
            yield return new(CompetencyGraphBuilder.EducationId(group.EducationId), group.Title, activity);
        foreach (var study in Education)
        foreach (var activity in study.Activities)
            yield return new(CompetencyGraphBuilder.EducationId(study.Id), study.School, activity);
    }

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
