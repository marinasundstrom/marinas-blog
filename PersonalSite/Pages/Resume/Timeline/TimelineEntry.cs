using System.Globalization;
using PersonalSite.Content.Articles;
using PersonalSite.Pages.Resume.Graph;
using PersonalSite.Pages.Resume.Projects;

namespace PersonalSite.Pages.Resume.Timeline;

internal enum Track { Employment, Assignments, Projects, OpenSource, Articles, Education }

internal record TimelineEntry(Track Track, DateTime Start, int LastYear, string Period,
    string Title, string? Detail, string Url, bool ShowByDefault = true)
{
    public bool Includes(int year) => Start.Year <= year && year <= LastYear;

    public static IEnumerable<TimelineEntry> Build(ResumeDocument resume, IEnumerable<PostInfo> posts, DateTime today)
    {
        static string Article(string id) => $"{InteractiveCvPage.CanonicalPath}?node={Uri.EscapeDataString(id)}#article";
        static string Month(DateTime date) => date.ToString("MMM yyyy", CultureInfo.InvariantCulture);
        static string Period(DateTime start, DateTime? end, bool current) =>
            current ? $"{Month(start)} – Present" :
            end is null || Month(start) == Month(end.Value) ? Month(start) : $"{Month(start)} – {Month(end.Value)}";

        foreach (var role in resume.Experience)
        {
            var via = role.Consultant && !string.IsNullOrEmpty(role.For) ? $" · via {role.For}" : "";
            yield return new(role.Consultant ? Track.Assignments : Track.Employment, role.StartDate,
                role.Current ? today.Year : role.EndDate?.Year ?? role.StartDate.Year,
                Period(role.StartDate, role.EndDate, role.Current), role.Company, role.Title + via,
                Article(CompetencyGraphBuilder.ExperienceId(role)));
        }

        foreach (var project in resume.Projects)
        {
            if (!TryProjectDate(project.StartDate, out var start)) continue;
            var hasEnd = TryProjectDate(project.EndDate, out var end);
            var period = !hasEnd && !project.Current ? $"Started {project.StartDate}" : project.FormatPeriod()!;
            var detail = project.Type.Label();
            if (!string.IsNullOrWhiteSpace(project.OriginCompany))
                detail = $"{detail ?? "Project"} · Started at {project.OriginCompany}";
            yield return new(project.OpenSource ? Track.OpenSource : Track.Projects, start,
                project.Current ? today.Year : hasEnd ? end.Year : start.Year,
                period, project.Title, detail, Article(CompetencyGraphBuilder.StandaloneProjectId(project)),
                project.TimelineHighlight);
        }

        foreach (var post in posts)
            if (post.Published is DateTime published && published.Date <= today.Date)
                yield return new(Track.Articles, published, published.Year,
                    published.ToString("d MMM yyyy", CultureInfo.InvariantCulture), post.Title, post.Subtitle,
                    $"/articles/{post.Slug}");

        foreach (var study in resume.Education)
            yield return new(Track.Education, study.StartDate, study.EndDate?.Year ?? today.Year,
                Period(study.StartDate, study.EndDate, study.EndDate is null), study.School, study.FieldOfStudy,
                Article(CompetencyGraphBuilder.EducationId(study.Id)));
    }

    private static bool TryProjectDate(string? value, out DateTime date) =>
        DateTime.TryParseExact(value, ["yyyy", "yyyy-MM"], CultureInfo.InvariantCulture, DateTimeStyles.None, out date);
}
