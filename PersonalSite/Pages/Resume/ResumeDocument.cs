using System.Text.Json;
using System.Text.Json.Serialization;
using PersonalSite.Pages.Resume.Education;
using PersonalSite.Pages.Resume.Experiences;
using PersonalSite.Pages.Resume.Projects;

namespace PersonalSite.Pages.Resume;

public class ResumeDocument
{
    [JsonPropertyName("experience")]
    public Experience[] Experience { get; set; } = null!;

    [JsonPropertyName("education")]
    public EducationEntry[] Education { get; set; } = null!;

    [JsonPropertyName("projects")]
    public ExperienceProject[] Projects { get; set; } = [];

    public static ResumeDocument FromJson(string json) => JsonSerializer.Deserialize<ResumeDocument>(json)!;
}

public static class Serialize
{
    public static string ToJson(this ResumeDocument self) => JsonSerializer.Serialize(self);
}
