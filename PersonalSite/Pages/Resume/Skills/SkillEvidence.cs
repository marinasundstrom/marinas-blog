namespace PersonalSite.Pages.Resume.Skills;

// Only specializations carry evidence upwards. Keep the original application
// so a note or key-skill flag always belongs to the skill it was written for.
public record SkillEvidence(string Name, ExperienceSkill Application, bool Direct);

internal sealed class SkillEvidenceResolver
{
    private readonly Dictionary<string, HashSet<string>> descendants = new(StringComparer.OrdinalIgnoreCase);

    public SkillEvidenceResolver(IEnumerable<KeyValuePair<string, SkillInfo>> skills)
    {
        var catalogue = skills.ToDictionary(x => x.Key, x => x.Value, StringComparer.OrdinalIgnoreCase);
        foreach (var name in catalogue.Keys)
        {
            var visited = new HashSet<string>(StringComparer.OrdinalIgnoreCase) { name };
            void Visit(string child)
            {
                foreach (var (parent, relationship) in catalogue[child].RelatedSkills ?? [])
                {
                    if (relationship.Type != SkillRelationshipType.SpecializationOf ||
                        !catalogue.ContainsKey(parent) || !visited.Add(parent)) continue;

                    if (!descendants.TryGetValue(parent, out var children))
                        descendants[parent] = children = new(StringComparer.OrdinalIgnoreCase);
                    children.Add(name);
                    Visit(parent);
                }
            }
            Visit(name);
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
