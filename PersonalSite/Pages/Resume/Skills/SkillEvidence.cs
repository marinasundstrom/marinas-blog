namespace PersonalSite.Pages.Resume.Skills;

// Only specializations carry evidence upwards. Keep the original application
// so a note or key-skill flag always belongs to the skill it was written for.
public record SkillEvidence(string Name, ExperienceSkill Application, bool Direct);

internal sealed class SkillEvidenceResolver
{
    private readonly Dictionary<string, HashSet<string>> descendants = new(StringComparer.OrdinalIgnoreCase);

    private readonly Dictionary<string, string[][]> specializationPaths = new(StringComparer.OrdinalIgnoreCase);

    // Each path runs from the broadest skill to the immediate parent.
    public string[][]? SpecializationPaths(string name) => specializationPaths.GetValueOrDefault(name);

    public string? SpecializationHint(string name)
    {
        if (SpecializationPaths(name) is not { } paths) return null;
        var labels = paths.Select(path => path.Length == 1 ? path[0]
            : $"{path[^1]} (within {string.Join(" › ", path.SkipLast(1))})");
        return $"Specialization of {string.Join(" and ", labels)}";
    }

    public SkillEvidenceResolver(IEnumerable<KeyValuePair<string, SkillInfo>> skills)
    {
        var catalogue = skills.ToDictionary(x => x.Key, StringComparer.OrdinalIgnoreCase);
        foreach (var name in catalogue.Keys)
        {
            var paths = new List<string[]>();
            var path = new List<string>();
            var visited = new HashSet<string>(StringComparer.OrdinalIgnoreCase) { name };
            void Visit(string child)
            {
                var hasParent = false;
                foreach (var (related, relationship) in catalogue[child].Value.RelatedSkills ?? [])
                {
                    if (relationship.Type != SkillRelationshipType.SpecializationOf ||
                        !catalogue.TryGetValue(related, out var entry)) continue;
                    var parent = entry.Key;
                    hasParent = true;
                    if (!visited.Add(parent)) continue;

                    if (!descendants.TryGetValue(parent, out var children))
                        descendants[parent] = children = new(StringComparer.OrdinalIgnoreCase);
                    children.Add(name);
                    path.Add(parent);
                    Visit(parent);
                    path.RemoveAt(path.Count - 1);
                    visited.Remove(parent);
                }

                if (path.Count > 0 && !hasParent)
                    paths.Add(path.AsEnumerable().Reverse().ToArray());
            }
            Visit(name);
            if (paths.Count > 0)
                specializationPaths[name] = paths.ToArray();
        }
    }

    public IEnumerable<string> Specializations(string name) =>
        descendants.TryGetValue(name, out var children) ? children : [];

    public IEnumerable<(string Name, SkillEvidence[] Evidence)> Resolve(Dictionary<string, ExperienceSkill>? skills)
    {
        if (skills is null || skills.Count == 0) yield break;

        var applications = skills.ToDictionary(pair => pair.Key, pair => pair.Value, StringComparer.OrdinalIgnoreCase);
        foreach (var name in skills.Keys.Concat(descendants.Keys).Distinct(StringComparer.OrdinalIgnoreCase))
        {
            var evidence = new List<SkillEvidence>();
            if (applications.TryGetValue(name, out var direct))
                evidence.Add(new(name, direct, true));
            foreach (var child in Specializations(name))
                if (applications.TryGetValue(child, out var application))
                    evidence.Add(new(child, application, false));
            if (evidence.Count > 0) yield return (name, evidence.ToArray());
        }
    }
}
