using PersonalSite.Pages.Resume.Experiences;
using PersonalSite.Pages.Resume.Projects;

namespace PersonalSite.Pages.Resume.Skills;

internal enum SkillSortMode { Proficiency, MostRecent, Alphabetical }

internal sealed class SkillCatalog
{
    private readonly ResumePageData data;
    private readonly ILookup<string, SkillExperience> experiences;
    private readonly ILookup<string, SkillProject> projects;

    public SkillCatalog(ResumePageData data)
    {
        this.data = data;
        BuildSkillRelationshipIndex();

        experiences = GetApplications(data.Resume.Document.Experience)
            .ToLookup(x => x.Name, x => x.Application, StringComparer.OrdinalIgnoreCase);

        projects = data.Resume.Document.Projects
            .OrderByDescending(project => project.Current)
            .ThenByDescending(project => project.EndDate ?? project.StartDate, StringComparer.Ordinal)
            .ThenByDescending(project => project.StartDate, StringComparer.Ordinal)
            .ThenBy(project => project.Title, StringComparer.OrdinalIgnoreCase)
            .SelectMany(project => (project.Skills ?? []).Select(pair =>
                (pair.Key, Application: new SkillProject(project, pair.Value))))
            .ToLookup(x => x.Key, x => x.Application, StringComparer.OrdinalIgnoreCase);
    }

    public record SkillExperience(Experience Experience, ExperienceSkill Application, string? ProjectTitle = null);
    public record SkillProject(ExperienceProject Project, ExperienceSkill Application);

    private static IEnumerable<(string Name, SkillExperience Application)> GetApplications(IEnumerable<Experience> roles)
    {
        foreach (var role in roles.OrderByDescending(x => x.EndDate ?? DateTime.MaxValue))
        {
            foreach (var (name, skill) in role.Skills ?? [])
                yield return (name, new(role, skill));

            foreach (var project in role.Projects ?? [])
            foreach (var (name, skill) in project.Skills ?? [])
                yield return (name, new(role, skill, project.Title));
        }
    }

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

    public record StackEvidence(string Title, string Period, string[] Skills);

    public IEnumerable<StackEvidence> GetStackEvidence(IEnumerable<string> names)
    {
        var members = names.ToHashSet(StringComparer.OrdinalIgnoreCase);
        var evidence = new List<StackEvidence>();
        void Add(string title, string period, Dictionary<string, ExperienceSkill>? skills)
        {
            if (skills is null) return;
            var matches = skills.Keys.Where(members.Contains).Distinct(StringComparer.OrdinalIgnoreCase).ToArray();
            if (matches.Length >= 2) evidence.Add(new(title, period, matches));
        }
        foreach (var experience in data.Resume.Document.Experience)
        {
            var period = $"{experience.StartDate:yyyy-MM} – {(experience.Current ? "Present" : experience.EndDate?.ToString("yyyy-MM"))}";
            Add($"{experience.Company} · {experience.Title}", period, experience.Skills);
            foreach (var project in experience.Projects ?? [])
                Add($"{experience.Company} · {project.Title}", FormatProjectPeriod(project) is { Length: > 0 } date ? date : period, project.Skills);
        }
        foreach (var project in data.Resume.Document.Projects ?? [])
            Add(project.Title, FormatProjectPeriod(project), project.Skills);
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

                var (forward, reverse) = relationship.Type switch
                {
                    SkillRelationshipType.DependsOn => ("Depends on", "Required by"),
                    SkillRelationshipType.PartOf => ("Part of", "Includes"),
                    SkillRelationshipType.SpecializationOf => ("Specialization of", "Specialized by"),
                    SkillRelationshipType.Implements => ("Implements", "Implemented by"),
                    SkillRelationshipType.UsedFor => ("Used for", "Supported by"),
                    SkillRelationshipType.AlternativeTo => ("Alternative to", "Alternative to"),
                    _ => ("Related", "Related")
                };

                Add(source, target, forward, relationship.Description);
                Add(target, source, reverse, relationship.Description);
            }
        }

        foreach (var entries in skillRelationshipIndex.Values)
            entries.Sort((a, b) => StringComparer.OrdinalIgnoreCase.Compare(a.Name, b.Name));
    }

    public IReadOnlyList<RelatedSkillView> GetRelatedSkills(string skillName) =>
        skillRelationshipIndex.TryGetValue(skillName, out var entries)
            ? entries : Array.Empty<RelatedSkillView>();

    public static string FormatProjectPeriod(ExperienceProject project)
    {
        var end = project.Current ? "Present" : project.EndDate;
        if (string.IsNullOrWhiteSpace(project.StartDate))
            return end ?? "";
        return string.IsNullOrWhiteSpace(end)
            ? project.StartDate
            : $"{project.StartDate} – {end}";
    }
}
