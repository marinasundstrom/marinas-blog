using PersonalSite.Pages.Resume.Contexts;
using System.Text.Json.Serialization;
using PersonalSite.Pages.Resume.Skills;

namespace PersonalSite.Pages.Resume.Projects;

public sealed class StandaloneProject : ExperienceProject
{
    [JsonPropertyName("projects")]
    public ExperienceProject[] Projects { get; set; } = [];
}

internal record StandaloneEntry(ExperienceProject Project, StandaloneProject? Parent)
{
    public string Title => Parent is null ? Project.Title : $"{Parent.Title} · {Project.Title}";
    public string? Period => Project.FormatPeriod() ?? Parent?.FormatPeriod();
}

public record HiringAssessment(string? Experience = null, string? Company = null, string? Comment = null);

public record ProjectScreenshot(string Src, string Alt);

public class ExperienceProject
{
    [JsonPropertyName("roleAssignments")]
    public Dictionary<string, RoleAssignment> RoleAssignments { get; set; } = [];

    [JsonPropertyName("assessmentFor")]
    public HiringAssessment? AssessmentFor { get; set; }

    [JsonPropertyName("ledToRole")]
    public Dictionary<string, string?> LedToRole { get; set; } = [];

    [JsonPropertyName("educationId")]
    public string? EducationId { get; set; }

    [JsonPropertyName("courseworkReason")]
    public string? CourseworkReason { get; set; }

    [JsonPropertyName("productId")]
    public string? ProductId { get; set; }

    [JsonPropertyName("highlightedRelationships")]
    public string[]? HighlightedRelationships { get; set; }

    [JsonPropertyName("influencedBy")]
    public Dictionary<string, string?> InfluencedBy { get; set; } = [];

    [JsonPropertyName("clientCaseFor")]
    public string? ClientCaseFor { get; set; }

    [JsonPropertyName("clientCaseReason")]
    public string? ClientCaseReason { get; set; }

    [JsonPropertyName("integratesWith")]
    public Dictionary<string, string?> IntegratesWith { get; set; } = [];

    [JsonPropertyName("integratedInto")]
    public Dictionary<string, string?> IntegratedInto { get; set; } = [];

    [JsonPropertyName("forkedFrom")]
    public string? ForkedFrom { get; set; }

    [JsonPropertyName("forkYear")]
    public int? ForkYear { get; set; }

    [JsonPropertyName("mergeYears")]
    public Dictionary<string, int> MergeYears { get; set; } = [];

    [JsonPropertyName("forkReason")]
    public string? ForkReason { get; set; }

    [JsonPropertyName("partiallyMergedBackInto")]
    public Dictionary<string, string> PartiallyMergedBackInto { get; set; } = [];

    [JsonPropertyName("rewriteOf")]
    public string? RewriteOf { get; set; }

    [JsonPropertyName("rewriteReason")]
    public string? RewriteReason { get; set; }

    [JsonPropertyName("activities")]
    public CvActivity[] Activities { get; set; } = [];

    [JsonPropertyName("contexts")]
    public Dictionary<string, ContextUse> Contexts { get; set; } = [];

    [JsonPropertyName("title")]
    public string Title { get; set; } = null!;

    [JsonPropertyName("type")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingDefault)]
    public ExperienceProjectType Type { get; set; }
        = ExperienceProjectType.Unspecified;

    [JsonPropertyName("openSource")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingDefault)]
    public bool OpenSource { get; set; }

    [JsonPropertyName("description")]
    public string? Description { get; set; }

    [JsonPropertyName("longDescription")]
    public string? LongDescription { get; set; }

    [JsonPropertyName("originCompany")]
    public string? OriginCompany { get; set; }

    [JsonPropertyName("originReason")]
    public string? OriginReason { get; set; }

    [JsonPropertyName("businessArea")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? BusinessArea { get; set; }

    [JsonPropertyName("skills")]
    public Dictionary<string, ExperienceSkill> Skills { get; set; } = new();

    [JsonPropertyName("achievements")]
    public Achievement[] Achievements { get; set; } = [];

    [JsonPropertyName("screenshots")]
    public ProjectScreenshot[] Screenshots { get; set; } = [];

    [JsonPropertyName("id")]
    public string? Id { get; set; }

    [JsonPropertyName("subtitle")]
    public string? Subtitle { get; set; }

    [JsonPropertyName("startDate")]
    public string? StartDate { get; set; }

    [JsonPropertyName("endDate")]
    public string? EndDate { get; set; }

    [JsonPropertyName("current")]
    public bool Current { get; set; }

    [JsonPropertyName("indexable")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingDefault)]
    public bool Indexable { get; set; }

    [JsonPropertyName("selected")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingDefault)]
    public bool Selected { get; set; }

    [JsonPropertyName("selectionReason")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? SelectionReason { get; set; }

    [JsonPropertyName("selectedStory")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? SelectedStory { get; set; }

    [JsonPropertyName("selectedOrder")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public int? SelectedOrder { get; set; }

    [JsonPropertyName("highlight")]
    public bool Highlight { get; set; }

    [JsonPropertyName("timelineHighlight")]
    public bool TimelineHighlight { get; set; }

    [JsonPropertyName("link")]
    public string? Link { get; set; }

    [JsonPropertyName("linkTitle")]
    public string LinkTitle { get; set; } = "Project website";

    [JsonPropertyName("repository")]
    public string? Repository
    {
        get;
        set => field = Uri.TryCreate(value, UriKind.Absolute, out var url) && url.Scheme is "http" or "https" ? value : null;
    }

    [JsonPropertyName("repositorySkills")]
    public string[] RepositorySkills { get; set; } = [];

    [JsonPropertyName("logo")]
    public string? Logo { get; set; }
}

[JsonConverter(typeof(JsonStringEnumConverter))]
public enum ExperienceProjectType
{
    Unspecified = 0,
    Professional,
    Independent,
    Educational,
    Freelance,
    HiringAssessment,
    Community,
    Exploration
}
