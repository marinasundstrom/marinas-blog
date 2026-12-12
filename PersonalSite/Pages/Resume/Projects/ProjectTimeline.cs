namespace PersonalSite.Pages.Resume.Projects;

internal static class ProjectTimeline
{
    // Dates retain the precision supplied by the résumé (yyyy or yyyy-MM).
    public static IOrderedEnumerable<ExperienceProject> InResumeOrder(
        this IEnumerable<ExperienceProject> projects, bool highlightedFirst = false) =>
        projects.OrderByDescending(project => highlightedFirst && project.Highlight)
            .ThenByDescending(project => project.Current)
            .ThenByDescending(project => project.EndDate ?? project.StartDate, StringComparer.Ordinal)
            .ThenByDescending(project => project.StartDate, StringComparer.Ordinal)
            .ThenBy(project => project.Title, StringComparer.OrdinalIgnoreCase);

    public static string? FormatPeriod(this ExperienceProject project)
    {
        var start = project.StartDate;
        var end = project.Current ? "Present" : project.EndDate;

        if (string.IsNullOrWhiteSpace(start))
            return string.IsNullOrWhiteSpace(end) ? null : end;

        return string.IsNullOrWhiteSpace(end) || start == end ? start : $"{start} – {end}";
    }
}
