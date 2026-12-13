using PersonalSite.Pages.Resume.Experiences;
using PersonalSite.Pages.Resume.Projects;
using PersonalSite.Pages.Resume.Graph;

namespace PersonalSite.Pages.Resume.Skills;

internal enum SkillSortMode { Proficiency, MostRecent, Alphabetical }

internal sealed class SkillCatalog
{
    private readonly ResumePageData data;
    private readonly SkillEvidenceResolver resolver;
    private readonly ILookup<string, SkillExperience> experiences;
    private readonly ILookup<string, SkillProject> projects;
    private readonly ILookup<string, ActivityReference> activities;

    private readonly Dictionary<string, (string Name, string Preview, string? Hint)> previews = new(StringComparer.OrdinalIgnoreCase);

    public bool HasStacks => data.Stacks.Count > 0;

    public SkillCatalog(ResumePageData data)
    {
        this.data = data;
        resolver = new SkillEvidenceResolver(data.Resume.SkillAreas.Values.SelectMany(area => area));
        BuildSkillRelationshipIndex();
        activities = ActivityReferences(data.Resume.Document)
            .SelectMany(reference => (reference.Activity.Skills ?? []).Select(name => (name, reference)))
            .ToLookup(pair => pair.name, pair => pair.reference, StringComparer.OrdinalIgnoreCase);

        experiences = GetApplications(data.Resume.Document.Experience, resolver)
            .ToLookup(x => x.Name, x => x.Application, StringComparer.OrdinalIgnoreCase);

        projects = data.Resume.Document.StandaloneEntries()
            .SelectMany(entry => resolver.Resolve(entry.Project.Skills).Select(pair =>
                (pair.Name, Application: new SkillProject(entry, pair.Evidence))))
            .ToLookup(x => x.Name, x => x.Application, StringComparer.OrdinalIgnoreCase);

        foreach (var (area, skills) in data.Resume.SkillAreas)
        foreach (var (name, info) in skills)
        {
            var hint = resolver.SpecializationHint(name);
            var lines = new[] { $"{area} · {info.ProficiencyLabel()}", hint, info.ExperienceSummary,
                info.Comment, ApplicationSummary(name) };
            previews[name] = (name, string.Join("\n\n", lines.Where(line => !string.IsNullOrWhiteSpace(line))), hint);
        }
    }

    public string[][]? SpecializationPaths(string name) => resolver.SpecializationPaths(name);

    public string SkillId(string name) =>
        CompetencyGraphBuilder.SkillId(previews.TryGetValue(name, out var skill) ? skill.Name : name);

    public string? GetPreview(string name, string? note = null)
    {
        if (note is not null)
            return previews.GetValueOrDefault(name).Hint is { } hint ? $"{note}\n\n{hint}" : note;


        if (previews.TryGetValue(name, out var preview)) return preview.Preview;

        // A role can mention a skill that has no catalogue entry yet.
        var examples = experiences[name].Select(x => x.Project?.Title ?? x.Experience.Company)
            .Concat(projects[name].Select(x => x.Entry.Title)).Distinct().ToArray();
        return examples.Length == 0 ? null : $"Applied in {string.Join(", ", examples)}";
    }

    private string? ApplicationSummary(string name)
    {
        var roles = experiences[name].Count(x => x.Project is null);
        var projectCount = experiences[name].Count(x => x.Project is not null) + projects[name].Count();
        var counts = new List<string>();
        if (roles > 0) counts.Add(roles == 1 ? "1 role" : $"{roles} roles");
        if (projectCount > 0) counts.Add(projectCount == 1 ? "1 project" : $"{projectCount} projects");
        return counts.Count == 0 ? null : $"Applied in {string.Join(" and ", counts)}";
    }

    public record ActivityReference(string NodeId, string Parent, CvActivity Activity);

    public IEnumerable<ActivityReference> GetActivities(string name) => activities[name];

    private static IEnumerable<ActivityReference> ActivityReferences(ResumeDocument document)
    {
        foreach (var role in document.Experience)
        {
            foreach (var activity in role.Activities)
                yield return new(CompetencyGraphBuilder.ExperienceId(role), $"{role.Title} · {role.Company}", activity);
            foreach (var project in role.Projects)
            foreach (var activity in project.Activities)
                yield return new(CompetencyGraphBuilder.WorkProjectId(role, project), project.Title, activity);
        }
        foreach (var entry in document.StandaloneEntries())
        foreach (var activity in entry.Project.Activities)
            yield return new(CompetencyGraphBuilder.StandaloneProjectId(entry.Project), entry.Title, activity);
        foreach (var group in document.IndependentActivityGroups)
        foreach (var activity in group.Activities)
            yield return new(CompetencyGraphBuilder.EducationId(group.EducationId), group.Title, activity);
        foreach (var study in document.Education)
        foreach (var activity in study.Activities)
            yield return new(CompetencyGraphBuilder.EducationId(study.Id), study.School, activity);
    }

    public record SkillExperience(Experience Experience, SkillEvidence[] Evidence, ExperienceProject? Project = null);
    public record SkillProject(StandaloneEntry Entry, SkillEvidence[] Evidence);

    private static IEnumerable<(string Name, SkillExperience Application)> GetApplications(
        IEnumerable<Experience> roles, SkillEvidenceResolver resolver)
    {
        foreach (var role in roles.OrderByDescending(x => x.EndDate ?? DateTime.MaxValue))
        {
            foreach (var (name, skill) in resolver.Resolve(role.Skills))
                yield return (name, new(role, skill));

            foreach (var project in role.Projects ?? [])
            foreach (var (name, skill) in resolver.Resolve(project.Skills))
                yield return (name, new(role, skill, project));
        }
    }

    public IEnumerable<(string Id, string School, string Period, string Courses)> GetCourses(string name) =>
        from study in data.Resume.Document.Education
        let courses = study.Courses.Where(course => course.Skills?.Contains(name) == true).Select(course => course.Title)
        let titles = string.Join(" · ", courses)
        where titles.Length > 0
        select (study.Id, study.School, $"{study.StartDate:yyyy} – {study.EndDate?.ToString("yyyy") ?? "Present"}", titles);

    public IEnumerable<SkillExperience> GetSkillExperiences(string name) => experiences[name];
    public IEnumerable<SkillProject> GetSkillProjects(string name) => projects[name];

    public static IEnumerable<KeyValuePair<string, SkillInfo>> SortSkills(
        IEnumerable<KeyValuePair<string, SkillInfo>> skills, SkillSortMode sortMode) => sortMode switch
    {
        SkillSortMode.MostRecent => skills
            .OrderByDescending(x => x.Value.LastDocumentedYear)
            .ThenByDescending(x => x.Value.Level)
            .ThenBy(x => x.Key, StringComparer.OrdinalIgnoreCase),
        SkillSortMode.Alphabetical => skills
            .OrderBy(x => x.Key, StringComparer.OrdinalIgnoreCase),
        _ => skills
            .OrderByDescending(x => x.Value.Level)
            .ThenByDescending(x => x.Value.LastDocumentedYear)
            .ThenBy(x => x.Key, StringComparer.OrdinalIgnoreCase)
    };

    public IEnumerable<(string Title, Dictionary<string, SkillInfo> Skills, string? Description)> GetSkillGroups(bool showStacks)
    {
        if (!showStacks)
        {
            foreach (var area in data.Resume.SkillAreas) yield return (area.Key, area.Value, null);
            yield break;
        }
        foreach (var (id, stack) in data.Stacks)
        {
            var members = new Dictionary<string, SkillInfo>(StringComparer.OrdinalIgnoreCase);
            foreach (var (name, info) in data.Resume.SkillAreas.Values.SelectMany(x => x))
                if (info.Stacks?.Contains(id, StringComparer.OrdinalIgnoreCase) == true)
                    members.TryAdd(name, info);
            if (members.Count > 0) yield return (stack.Title, members, stack.Description);
        }
    }

    public record StackEvidence(string NodeId, string Title, string Period, string[] Skills);

    public IEnumerable<StackEvidence> GetStackEvidence(IEnumerable<string> names)
    {
        var members = names.ToHashSet(StringComparer.OrdinalIgnoreCase);
        var evidence = new List<StackEvidence>();
        void Add(string nodeId, string title, string period, Dictionary<string, ExperienceSkill>? skills)
        {
            if (skills is null) return;
            var matches = skills.Keys.Where(members.Contains).Distinct(StringComparer.OrdinalIgnoreCase).ToArray();
            if (matches.Length >= 2) evidence.Add(new(nodeId, title, period, matches));
        }
        foreach (var experience in data.Resume.Document.Experience)
        {
            var period = $"{experience.StartDate:yyyy-MM} – {(experience.Current ? "Present" : experience.EndDate?.ToString("yyyy-MM"))}";
            Add(CompetencyGraphBuilder.ExperienceId(experience), $"{experience.Company} · {experience.Title}", period, experience.Skills);
            foreach (var project in experience.Projects ?? [])
                Add(CompetencyGraphBuilder.WorkProjectId(experience, project), $"{experience.Company} · {project.Title}", project.FormatPeriod() ?? period, project.Skills);
        }
        foreach (var entry in data.Resume.Document.StandaloneEntries())
            Add(CompetencyGraphBuilder.StandaloneProjectId(entry.Project), entry.Title, entry.Period ?? string.Empty, entry.Project.Skills);
        foreach (var entry in evidence.OrderByDescending(x => x.Skills.Length).ThenByDescending(x => x.Period, StringComparer.Ordinal))
            yield return entry;
    }

    public record RelatedSkillView(string Name, string Label, string? Description);

    private readonly Dictionary<string, List<RelatedSkillView>> skillRelationshipIndex =
        new(StringComparer.OrdinalIgnoreCase);

    private void BuildSkillRelationshipIndex()
    {

        var names = data.Resume.SkillAreas.Values.SelectMany(x => x.Keys)
            .ToHashSet(StringComparer.OrdinalIgnoreCase);

        void Add(string source, string target, string label, string? description)
        {
            if (!skillRelationshipIndex.TryGetValue(source, out var entries))
                skillRelationshipIndex[source] = entries = new();

            if (!entries.Any(x => StringComparer.OrdinalIgnoreCase.Equals(x.Name, target)
                && x.Label == label))
                entries.Add(new(target, label, description));
        }

        foreach (var skills in data.Resume.SkillAreas.Values)
        foreach (var (source, info) in skills)
        {
            if (info.RelatedSkills is null)
                continue;

            foreach (var (name, relationship) in info.RelatedSkills)
            {
                if (!names.TryGetValue(name, out var target) ||
                    StringComparer.OrdinalIgnoreCase.Equals(source, target))
                    continue;

                var labels = relationship.Type.Labels();
                // The expanded skill already links to its parents above the description.
                if (relationship.Type != SkillRelationshipType.SpecializationOf ||
                    resolver.SpecializationPaths(source) is null || !string.IsNullOrWhiteSpace(relationship.Description))
                    Add(source, target, labels.Forward, relationship.Description);
                Add(target, source, labels.Reverse, relationship.Description);
            }
        }

        foreach (var entries in skillRelationshipIndex.Values)
            entries.Sort((a, b) => StringComparer.OrdinalIgnoreCase.Compare(a.Name, b.Name));
    }

    public IReadOnlyList<RelatedSkillView> GetRelatedSkills(string skillName) =>
        skillRelationshipIndex.TryGetValue(skillName, out var entries)
            ? entries : Array.Empty<RelatedSkillView>();
}
