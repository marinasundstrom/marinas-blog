using System.Text.Json.Serialization;

namespace PersonalSite.Pages.Resume;

public class Achievement
{
    [JsonPropertyName("title")]
    public string Title { get; set; } = null!;

    [JsonPropertyName("description")]
    public string? Description { get; set; }
}
