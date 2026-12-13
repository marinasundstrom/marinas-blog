using System.Text.Json.Serialization;

namespace PersonalSite.Pages.Resume.Education;

public record EducationCourse(string Title, string[]? Skills = null, string? Note = null, string? Language = null)
{
    public string? CurrentProficiency { get; internal set; }
}

public class EducationEntry
{
    [JsonPropertyName("id")]
    public string Id { get; set; } = null!;

    [JsonPropertyName("school")]
    public string School { get; set; } = null!;

    [JsonPropertyName("logo")]
    public string? Logo { get; set; }  = null!;

    [JsonPropertyName("location")]
    public string Location { get; set; } = null!;

    [JsonPropertyName("degree")]
    public string? Degree { get; set; }

    [JsonPropertyName("fieldOfStudy")]
    public string FieldOfStudy { get; set; } = null!;

    [JsonPropertyName("startDate")]
    public DateTime StartDate { get; set; }

    [JsonPropertyName("endDate")]
    public DateTime? EndDate { get; set; }

    [JsonPropertyName("activities")]
    public CvActivity[] Activities { get; set; } = [];

    [JsonPropertyName("description")]
    public string Description { get; set; } = null!;

    [JsonPropertyName("courses")]
    public EducationCourse[] Courses { get; set; } = [];

    [JsonPropertyName("link")]
    public string? Link { get; set; }  = null!;
}
