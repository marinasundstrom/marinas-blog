namespace PersonalSite.Pages.Resume.Skills;

public record RelationshipLabels(string Forward, string Reverse, bool Directional = true);

internal static class SkillLabels
{
    public static string ProficiencyLabel(this SkillInfo skill) => ProficiencyLabel(skill.Level);

    public static string ProficiencyLabel(int level) => level switch
    {
        1 => "Familiarity",
        2 => "Working Knowledge",
        3 => "Applied Experience",
        4 => "Advanced Experience",
        5 => "Core Expertise",
        _ => "Unspecified"
    };

    public static RelationshipLabels Labels(this SkillRelationshipType type) => type switch
    {
        SkillRelationshipType.DependsOn => new("Depends on", "Required by"),
        SkillRelationshipType.PartOf => new("Part of", "Includes"),
        SkillRelationshipType.SpecializationOf => new("Specialization of", "Specialized by"),
        SkillRelationshipType.Implements => new("Implements", "Implemented by"),
        SkillRelationshipType.UsedFor => new("Used for", "Supported by"),
        SkillRelationshipType.AlternativeTo => new("Alternative to", "Alternative to", Directional: false),
        _ => new("Related", "Related", Directional: false)
    };
}
