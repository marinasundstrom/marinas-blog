namespace PersonalSite.Pages.Resume;

public record ProfessionalRole(string Name, string Description, string[]? Aliases = null, string[]? RelatedRoles = null,
    string? LongDescription = null);

public record RoleAssignment(string? Description = null, bool? FormallyAssigned = null, bool? Performed = null,
    bool? EmergedInformally = null, RoleResponsibility[]? Responsibilities = null, string? Scope = null,
    string? Mandate = null, string[]? Contributions = null, string[]? Skills = null);

public record RoleResponsibility(string Description, bool? FormallyAssigned = null, bool? ActuallyHeld = null,
    string? Explanation = null);
