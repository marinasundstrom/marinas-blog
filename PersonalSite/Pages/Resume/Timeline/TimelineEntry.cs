using System.Globalization;
using PersonalSite.Content.Articles;
using PersonalSite.Pages.Resume.Graph;
using PersonalSite.Pages.Resume.Projects;

namespace PersonalSite.Pages.Resume.Timeline;

internal enum Track { Employment, Assignments, Projects, OpenSource, Articles, Education, Activities, Awards, Stories, WorkProjects }

internal record TimelineEntry(Track Track, DateTime? Start, int? LastYear, string Period,
    string Title, string? Detail, string Url, bool ShowByDefault = true, StoryPeriod[]? Periods = null)
{
    public bool Includes(int year) => Start?.Year <= year && year <= LastYear
        && (Periods is null || Periods.Any(span => span.Start <= year && (span.End is null || year <= span.End)));

    public static IEnumerable<TimelineEntry> Build(ResumeDocument resume, IEnumerable<PostInfo> posts,
        IReadOnlyDictionary<string, CvStory> stories, DateTime today)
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

        var sources = new Dictionary<string, (DateTime? Start, int? LastYear, string Period, string Label)>();
        void AddProject(string id, ExperienceProject project, string label, string? fallbackId = null)
        {
            if (TryTimelineDate(project.StartDate, out var start))
                sources[id] = (start, project.Current ? today.Year : TryTimelineDate(project.EndDate, out var end)
                    ? end.Year : start.Year, project.FormatPeriod()!, label);
            else if (fallbackId != null && sources.TryGetValue(fallbackId, out var parent))
                sources[id] = (parent.Start, parent.LastYear, parent.Period, label);
        }

        foreach (var role in resume.ExperiencesInCareerOrder().Reverse())
        {
            var via = role.Consultant && !string.IsNullOrEmpty(role.For) ? $" · via {role.For}" : "";
            var roleId = CompetencyGraphBuilder.ExperienceId(role);
            var url = Article(roleId);
            var period = Period(role.StartDate, role.EndDate, role.Current);
            yield return new(role.Consultant ? Track.Assignments : Track.Employment, role.StartDate,
                role.Current ? today.Year : role.EndDate?.Year ?? role.StartDate.Year,
                period, role.Title, role.Company + via, url);
            foreach (var entry in Activities(role.Activities, role.Company, url, period))
                yield return entry;
            sources[roleId] = (role.StartDate, role.Current ? today.Year : role.EndDate?.Year ?? role.StartDate.Year,
                period, $"{role.Title} · {role.Company}");
            foreach (var project in role.Projects)
            {
                var id = CompetencyGraphBuilder.WorkProjectId(role, project);
                var label = $"{project.Title} · {role.Company}";
                AddProject(id, project, label, roleId);
                var source = sources[id];
                var projectPeriod = project.StartDate is null ? $"Position dates · {period}" : source.Period;
                yield return new(Track.WorkProjects, source.Start, source.LastYear, projectPeriod,
                    project.Title, $"{role.Company} · {role.Title}{via}", Article(id));
                foreach (var entry in Activities(project.Activities, label, Article(id), project.FormatPeriod() ?? period))
                    yield return entry;
            }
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
        {
            var id = CompetencyGraphBuilder.StandaloneProjectId(standalone.Project);
            AddProject(id, standalone.Project, standalone.Title, standalone.Parent is null ? null
                : CompetencyGraphBuilder.StandaloneProjectId(standalone.Parent));
            foreach (var entry in Activities(standalone.Project.Activities, standalone.Project.Title,
                Article(id), standalone.Period))
                yield return entry;
        }

        foreach (var (key, story) in stories)
        {
            var target = story.Projects?.FirstOrDefault() ?? story.Experiences?.FirstOrDefault()
                ?? (story.Skills?.FirstOrDefault() is { } skill ? CompetencyGraphBuilder.SkillId(skill) : null);
            if (target is null) continue;
            var (start, lastYear, period, label) = sources.GetValueOrDefault(target);
            if (TryTimelineDate(story.SortDate, out var date))
            {
                start = date;
                lastYear = date.Year;
                period = story.SortDate!;
            }
            if (story.TimelinePeriods is { Length: > 0 } spans)
            {
                var first = spans.Min(span => span.Start);
                if (start?.Year != first) start = new DateTime(first, 1, 1);
                lastYear = spans.Max(span => span.End ?? today.Year);
            }
            yield return new(Track.Stories, start, lastYear, story.Period ?? period ?? "", story.Title,
                label ?? string.Join(" · ", story.Topics ?? []), $"{Article(target)}#story-{key}",
                Periods: story.TimelinePeriods);
        }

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
