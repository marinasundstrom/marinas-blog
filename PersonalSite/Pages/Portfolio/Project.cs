using System.Text.Json.Serialization;

namespace PersonalSite.Pages.Portfolio;

public class Project
{
    [JsonPropertyName("name")]
    public string Name { get; set; } = null!;

    [JsonPropertyName("type")]
    public string Type { get; set; } = null!;

    [JsonPropertyName("for")]
    public string? For { get; set; }

    [JsonPropertyName("license")]
    public string? License { get; set; }

    [JsonPropertyName("startDate")]
    public DateTime? StartDate { get; set; }

    [JsonPropertyName("endDate")]
    public DateTime? EndDate { get; set; }

    [JsonPropertyName("ongoing")]
    public bool Ongoing { get; set; }

    [JsonPropertyName("description")]
    public string Description { get; set; } = null!;

    [JsonPropertyName("image")]
    public string? Image { get; set; }

    [JsonPropertyName("links")]
    public ProjectLink[] Links { get; set; } = [];

    [JsonPropertyName("skills")]
    public ProjectSkills? Skills { get; set; }
}

public class ProjectLink
{
    [JsonPropertyName("name")]
    public string Name { get; set; } = null!;

    [JsonPropertyName("type")]
    public string Type { get; set; } = null!;

    [JsonPropertyName("url")]
    public Uri Url { get; set; } = null!;
}

public class ProjectSkills
{
    [JsonPropertyName("platforms")]
    public string[]? Platforms { get; set; }

    [JsonPropertyName("programmingLanguages")]
    public string[]? ProgrammingLanguages { get; set; }

    [JsonPropertyName("frameworks")]
    public string[]? Frameworks { get; set; }

    [JsonPropertyName("technologies")]
    public string[]? Technologies { get; set; }

    [JsonPropertyName("applications")]
    public string[]? Applications { get; set; }
}
