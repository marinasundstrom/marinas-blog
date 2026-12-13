using System.Globalization;
using PersonalSite.Content.Articles;
using PersonalSite.Pages.Resume.Graph;
using PersonalSite.Pages.Resume.Projects;

namespace PersonalSite.Pages.Resume.Timeline;

internal enum Track { Employment, Assignments, Projects, OpenSource, Articles, Education, Activities, Awards }

internal record TimelineEntry(Track Track, DateTime? Start, int? LastYear, string Period,
    string Title, string? Detail, string Url, bool ShowByDefault = true)
{
    public bool Includes(int year) => Start?.Year <= year && year <= LastYear;

    public static IEnumerable<TimelineEntry> Build(ResumeDocument resume, IEnumerable<PostInfo> posts, DateTime today)
    {
        static string Article(string id) => InteractiveCvPage.ArticleUrl(id);
        static string Month(DateTime date) => date.ToString("MMM yyyy", CultureInfo.InvariantCulture);
        static string Period(DateTime start, DateTime? end, bool current) =>
            current ? $"{Month(start)} – Present" :
            end is null || Month(start) == Month(end.Value) ? Month(start) : $"{Month(start)} – {Month(end.Value)}";

        static IEnumerable<TimelineEntry> Activities(CvActivity[] activities, string owner, string url, string? ownerPeriod)
        {
            foreach (var activity in activities)
            {
                var dates = activity.Period?.Split('–', StringSplitOptions.TrimEntries);
                DateTime? start = null;
                int? lastYear = null;
                if (dates is { Length: 1 or 2 } && TryTimelineDate(dates[0], out var first)
                    && TryTimelineDate(dates[^1], out var last) && last >= first)
                {
                    start = first;
                    lastYear = last.Year;
                }

                var detail = start is null && ownerPeriod is not null ? $"{owner} ({ownerPeriod})" : owner;
                yield return new(Track.Activities, start, lastYear, activity.Period ?? "",
                    activity.Title, activity.Role is null ? detail : $"{activity.Role} · {detail}", url);
            }
        }

        foreach (var role in resume.Experience)
        {
            var via = role.Consultant && !string.IsNullOrEmpty(role.For) ? $" · via {role.For}" : "";
            var url = Article(CompetencyGraphBuilder.ExperienceId(role));
            var period = Period(role.StartDate, role.EndDate, role.Current);
            yield return new(role.Consultant ? Track.Assignments : Track.Employment, role.StartDate,
                role.Current ? today.Year : role.EndDate?.Year ?? role.StartDate.Year,
                period, role.Company, role.Title + via, url);
            foreach (var entry in Activities(role.Activities, role.Company, url, period))
                yield return entry;
            foreach (var project in role.Projects)
            foreach (var entry in Activities(project.Activities, $"{project.Title} · {role.Company}",
                Article(CompetencyGraphBuilder.WorkProjectId(role, project)), project.FormatPeriod() ?? period))
                yield return entry;
        }

        foreach (var project in resume.Projects)
        {
            if (!TryTimelineDate(project.StartDate, out var start)) continue;
            var hasEnd = TryTimelineDate(project.EndDate, out var end);
            var period = !hasEnd && !project.Current ? $"Started {project.StartDate}" : project.FormatPeriod()!;
            var detail = project.Type.Label();
            if (!string.IsNullOrWhiteSpace(project.OriginCompany))
                detail = $"{detail ?? "Project"} · Started at {project.OriginCompany}";
            yield return new(project.OpenSource ? Track.OpenSource : Track.Projects, start,
                project.Current ? today.Year : hasEnd ? end.Year : start.Year,
                period, project.Title, detail, Article(CompetencyGraphBuilder.StandaloneProjectId(project)),
                project.TimelineHighlight);
        }

        foreach (var standalone in resume.StandaloneEntries())
        foreach (var entry in Activities(standalone.Project.Activities, standalone.Project.Title,
            Article(CompetencyGraphBuilder.StandaloneProjectId(standalone.Project)), standalone.Period))
            yield return entry;

        foreach (var award in resume.Awards)
            if (TryTimelineDate(award.Period, out var date))
                yield return new(Track.Awards, date, date.Year, award.Period, award.Title, award.Note,
                    Article(award.Nodes[0]));

        foreach (var post in posts)
            if (post.Published is DateTime published && published.Date <= today.Date)
                yield return new(Track.Articles, published, published.Year,
                    published.ToString("d MMM yyyy", CultureInfo.InvariantCulture), post.Title, post.Subtitle,
                    $"/articles/{post.Slug}");

        foreach (var group in resume.IndependentActivityGroups)
        foreach (var entry in Activities(group.Activities, group.Title,
            Article(CompetencyGraphBuilder.EducationId(group.EducationId)), null))
            yield return entry;

        foreach (var study in resume.Education)
        {
            var url = Article(CompetencyGraphBuilder.EducationId(study.Id));
            var period = Period(study.StartDate, study.EndDate, study.EndDate is null);
            yield return new(Track.Education, study.StartDate, study.EndDate?.Year ?? today.Year,
                period, study.School, study.FieldOfStudy, url);
            foreach (var entry in Activities(study.Activities, study.School, url, period))
                yield return entry;
        }
    }

    private static bool TryTimelineDate(string? value, out DateTime date) =>
        DateTime.TryParseExact(value, ["yyyy", "yyyy-MM"], CultureInfo.InvariantCulture, DateTimeStyles.None, out date);
}
