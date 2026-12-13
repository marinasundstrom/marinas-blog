namespace PersonalSite.Pages.Resume.Projects;

internal static class ProjectLabels
{
    public static string? Label(this ExperienceProjectType type) => type switch
    {
        ExperienceProjectType.Professional => "Professional project",
        ExperienceProjectType.Independent => "Independent project",
        ExperienceProjectType.Educational => "Educational project",
        ExperienceProjectType.Freelance => "Freelance project",
        ExperienceProjectType.HiringAssessment => "Technical assessment",
        ExperienceProjectType.Community => "Community project",
        ExperienceProjectType.Exploration => "Exploration",
        _ => null
    };
}
