namespace PersonalSite.Pages.Resume.Skills;

using System.Text.Json.Serialization;

public class StackInfo
{
    [JsonPropertyName("title")]
    public string Title { get; set; } = null!;

    [JsonPropertyName("description")]
    public string? Description { get; set; }
}