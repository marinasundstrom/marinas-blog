using PersonalSite.Pages.Resume.Contexts;
using System.Text.Json.Serialization;
using PersonalSite.Pages.Resume.Projects;
using PersonalSite.Pages.Resume.Skills;

namespace PersonalSite.Pages.Resume.Experiences;

public record HiringContext(string Summary, string? PersonId = null, string? Involvement = null,
    string? PreviousExperience = null, string? Project = null);

public record HiringNote(string Heading, string Summary);

public class Experience
{
    [JsonPropertyName("roleAssignments")]
    public Dictionary<string, RoleAssignment> RoleAssignments { get; set; } = [];

    [JsonPropertyName("hiringContext")]
    public HiringContext? HiringContext { get; set; }

    [JsonIgnore]
    public HiringNote? HiringNote => string.IsNullOrWhiteSpace(HiringContext?.Summary) ? null :
        new(Consultant ? "How I got the assignment" : "How I got hired", HiringContext.Summary);

    [JsonPropertyName("languageUse")]
    public Dictionary<string, string> LanguageUse { get; set; } = [];

    [JsonIgnore]
    public string? LanguageSummary => LanguageUse.Count == 0 ? null
        : string.Join(" · ", LanguageUse.Select(pair => $"{pair.Key} ({pair.Value})"));

    [JsonPropertyName("activities")]
    public CvActivity[] Activities { get; set; } = [];

    [JsonPropertyName("contexts")]
    public Dictionary<string, ContextUse> Contexts { get; set; } = [];

    [JsonPropertyName("title")]
    public string Title { get; set; } = null!;

    [JsonPropertyName("consultant")]
    public bool Consultant { get; set; }

    // Employment summary whose work is described in separate client assignments.
    [JsonPropertyName("employerOnly")]
    public bool EmployerOnly { get; set; }

    [JsonPropertyName("employmentType")]
    public string EmploymentType { get; set; } = null!;

    [JsonPropertyName("for")]
    public string? For { get; set; }

    [JsonPropertyName("selectedOrder")]
    public int? SelectedOrder { get; set; }

    [JsonPropertyName("selectedStory")]
    public string? SelectedStory { get; set; }

    [JsonPropertyName("selectionReason")]
    public string? SelectionReason { get; set; }

    [JsonPropertyName("company")]
    public string Company { get; set; } = null!;

    [JsonPropertyName("companyLogo")]
    public string? CompanyLogo { get; set; }

    /// <summary>
    /// Industries in which the individual gained experience
    /// through the work performed in this role or assignment.
    /// Does not necessarily represent the employer's industry.
    /// </summary>
    [JsonPropertyName("industries")]
    public string[] Industries { get; set; } = [];

    [JsonPropertyName("link")]
    public string? Link { get; set; }

    [JsonPropertyName("location")]
    public string Location { get; set; } = null!;

    [JsonPropertyName("workArrangement")]
    public string? WorkArrangement { get; set; }

    [JsonPropertyName("current")]
    public bool Current { get; set; }

    [JsonPropertyName("startDate")]
    public DateTime StartDate { get; set; }

    [JsonPropertyName("endDate")]
    public DateTime? EndDate { get; set; }

    [JsonPropertyName("departureNote")]
    public string? DepartureNote { get; set; }

    [JsonPropertyName("description")]
    public string Description { get; set; } = null!;

    [JsonPropertyName("longDescription")]
    public string? LongDescription { get; set; }

    [JsonPropertyName("skills")]
    public Dictionary<string, ExperienceSkill> Skills { get; set; } = new();

    [JsonPropertyName("projects")]
    public ExperienceProject[] Projects { get; set; } = [];

    [JsonPropertyName("achievements")]
    public Achievement[] Achievements { get; set; } = [];
}
