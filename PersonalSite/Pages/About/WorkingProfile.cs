namespace PersonalSite.Pages.About;

internal sealed record WorkingProfile(
    string Introduction,
    ProfessionalStrength[] Strengths,
    string[] Approach,
    string[] Preferences);

internal sealed record ProfessionalStrength(
    string Name,
    string Reflection,
    string Example,
    string Node,
    string Story,
    string? SelfAssessment = null);
