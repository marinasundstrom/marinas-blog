using PersonalSite.Pages.Resume.Experiences;
using PersonalSite.Pages.Resume.Education;
using PersonalSite.Pages.Resume.Projects;
using PersonalSite.Pages.Resume.Skills;

namespace PersonalSite.Pages.Resume.Graph;

public record CompetencyGraph(
    IReadOnlyList<GraphNode> Nodes,
    IReadOnlyList<GraphEdge> Edges,
    IReadOnlyDictionary<string, RelationshipLabels> Relationships,
    IReadOnlyDictionary<string, CompanyAlias[]> CompanyAliases,
    IReadOnlyList<string> ExperienceIdsInCareerOrder
);

public record GraphNode(
    string Id,
    string Label,
    string Type,
    string? Category = null,
    string? Description = null,
    string? Summary = null,
    int? Level = null,
    string? Period = null,
    bool Current = false,
    string? LastDate = null,
    string? ProjectTypeLabel = null,
    string? ProficiencyLabel = null,
    string? BusinessArea = null,
    bool OpenSource = false,
    string? Link = null,
    string? LinkTitle = null,
    string? Repository = null,
    string? Company = null,
    string? CompanyId = null,
    string? Employer = null,
    string? EmployerId = null,
    ArticleDetails? Article = null,
    string? Logo = null,
    bool EmployerOnly = false,
    string[]? RoleAliases = null,
    ProjectScreenshot[]? Screenshots = null,
    string[]? RepositorySkills = null,
    bool Indexable = false
)
{
    public string ArticlePath => InteractiveCvPage.ArticleUrl(Id);
}

public record ArticleDetails(
    Achievement[]? Achievements = null,
    string? ExperienceSummary = null,
    string? Location = null,
    string? WorkArrangement = null,
    LinkInfo? Reference = null,
    string? DepartureNote = null,
    HiringNote? HiringNote = null,
    string? LanguageSummary = null,
    EducationCourse[]? Courses = null,
    string[]? SkillAliases = null,
    string[][]? SpecializationPaths = null,
    string? SpecializationHint = null,
    string[]? Specializations = null,
    IndependentActivityGroup[]? RelatedActivities = null,
    CvAward[]? Awards = null,
    CvActivity[]? Activities = null,
    string[]? HighlightedRelationships = null,
    string? LongDescription = null
);

public record GraphEdge(
    string Source,
    string Target,
    string Type,
    bool KeySkill = false,
    string? Description = null,
    string? RelationshipType = null,
    int? Year = null,
    RoleAssignment? Assignment = null
);
