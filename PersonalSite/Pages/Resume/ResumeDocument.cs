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
}
