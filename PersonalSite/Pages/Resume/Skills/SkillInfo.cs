namespace PersonalSite.Pages.Resume.Skills;

using System.Text.Json.Serialization;

public class SkillInfo
{
    /// <summary>
    /// Self-assessed overall competency level.
    /// </summary>
    public int Level { get; set; }

    public string[]? Aliases { get; set; }

    public int? FirstDocumentedYear { get; set; }

    public int? LastDocumentedYear { get; set; }

    /// <summary>
    /// Manually curated summary of experience with this competency.
    /// </summary>
    public string? ExperienceSummary { get; set; }

    /// <summary>
    /// Contexts in which knowledge or experience has been acquired.
    /// Not limited to explicitly documented experiences.
    /// </summary>
    public SkillContext[]? Contexts { get; set; }

    [JsonPropertyName("stacks")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string[]? Stacks { get; set; }

    /// <summary>
    /// Direct technical or conceptual relationships to other competencies.
    /// Relationships are expressed from this competency to the target.
    /// They do not imply demonstrated experience with the target.
    /// </summary>
    public Dictionary<string, SkillRelationship>? RelatedSkills { get; set; }

    /// <summary>
    /// Overall description of knowledge and experience
    /// within this competency.
    /// </summary>
    public string? Comment { get; set; }

    public LinkInfo? Link { get; set; }
}

public class LinkInfo
{
    public string Title { get; set; } = string.Empty;

    public string Href { get; set; } = string.Empty;
}

[JsonConverter(typeof(JsonStringEnumConverter))]
public enum SkillContext
{
    Professional,
    Independent,
    Education
}

public class SkillRelationship
{
    public SkillRelationshipType Type { get; set; }
        = SkillRelationshipType.Related;

    public string? Description { get; set; }
}

[JsonConverter(typeof(JsonStringEnumConverter))]
public enum SkillRelationshipType
{
    Related,
    DependsOn,
    PartOf,
    SpecializationOf,
    Implements,
    UsedFor,
    AlternativeTo
}