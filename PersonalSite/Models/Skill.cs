namespace PersonalSite.Models;

using System.Text.Json;
using System.Text.Json.Serialization;

public class SkillInfo
{
    public int Level { get; set; }

    public int? FirstDocumentedYear { get; set; }

    public int? LastDocumentedYear { get; set; }

    public int? ProfessionalYears { get; set; }

    public string? ExperienceSummary { get; set; }

    public SkillContext[]? Contexts { get; set; }

    public string[]? RelatedSkills { get; set; }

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