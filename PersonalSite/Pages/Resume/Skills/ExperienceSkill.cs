using System.Text.Json.Serialization;

namespace PersonalSite.Pages.Resume.Skills;

public class ExperienceSkill
{
    /// <summary>
    /// Describes how the competency was demonstrated
    /// within this experience or project.
    /// </summary>
    [JsonPropertyName("description")]
    public string? Description { get; set; }

    /// <summary>
    /// Indicates whether the competency was central
    /// to the contribution within this context.
    /// </summary>
    [JsonPropertyName("keySkill")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingDefault)]
    public bool KeySkill { get; set; }
}
