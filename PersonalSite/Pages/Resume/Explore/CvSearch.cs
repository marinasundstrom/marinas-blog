using System.Text.RegularExpressions;
using PersonalSite.Pages.Resume.Graph;

namespace PersonalSite.Pages.Resume.Explore;

internal sealed record Evidence(string Label, string? Note = null, CompanyAlias[]? Aliases = null, bool IsSkill = false, bool IsContext = false)
{
    public bool Matches(Regex pattern) =>
        pattern.IsMatch(Label) || Aliases?.Any(alias => pattern.IsMatch(alias.Name)) == true;
}
internal sealed record CvEntry(GraphNode Node, string Title, string? Period, Evidence[] Fields, string ContextId)
{
    public string Kind => Node.Type switch
    {
        "experience" => Node.Employer is null ? "Role" : $"Assignment via {Node.Employer}",
        "project" => "Work project",
        _ => Node.ProjectTypeLabel ?? "Standalone project"
    };

    public string Link => Node.ArticlePath;
}

internal sealed record CvMatch(CvEntry Entry, Dictionary<string, Evidence[]> ByTerm)
{
    public IEnumerable<Evidence> Evidence => ByTerm.Values.SelectMany(items => items).Distinct();
}

internal sealed record MatchedSample(WorkSample Sample, string[] Skills, CvEntry? Project);

internal sealed class CvSearch
{
    private readonly CvEntry[] entries;
    private readonly WorkSample[] samples;
    private readonly Dictionary<string, GraphNode> skills;
    private readonly Dictionary<string, GraphNode> skillAliases;
    private readonly Dictionary<string, GraphNode> contexts;

    public GraphNode? Context(string term) => contexts.GetValueOrDefault(term);
    public IEnumerable<IGrouping<string?, GraphNode>> ContextGroups =>
        contexts.Values.OrderBy(node => node.Label).GroupBy(node => node.Category).OrderBy(group => group.Key);

    private readonly ILookup<string, GraphNode> relatedSkills;
    private readonly Dictionary<string, HashSet<string>> evidenceLabels;

    public IEnumerable<GraphNode> Suggestions(string[] terms) => terms.Select(Skill)
        .Where(skill => skill?.Category is "Fields" or "Competence areas")
        .SelectMany(skill => relatedSkills[skill!.Id])
        .DistinctBy(skill => skill.Id)
        .Where(skill => !terms.Any(term => evidenceLabels.GetValueOrDefault(term)?.Contains(skill.Label) == true))
        .OrderByDescending(skill => skill.Level)
        .ThenBy(skill => skill.Label, StringComparer.OrdinalIgnoreCase)
        .Take(6);

    public IReadOnlyDictionary<string, string[]> SkillsByCategory { get; }

    public GraphNode? Skill(string term) => skills.GetValueOrDefault(term) ?? skillAliases.GetValueOrDefault(term);

    public IEnumerable<GraphNode> Complete(string fragment) => skills.Keys.Concat(skillAliases.Keys).Concat(contexts.Keys)
        .Where(name => name.Contains(fragment, StringComparison.OrdinalIgnoreCase))
        .OrderByDescending(name => name == "Microsoft Azure" && "Azure".StartsWith(fragment, StringComparison.OrdinalIgnoreCase))
        .ThenByDescending(name => name.StartsWith(fragment, StringComparison.OrdinalIgnoreCase))
        .ThenBy(name => name, StringComparer.OrdinalIgnoreCase)
        .Select(name => Skill(name) ?? contexts[name])
        .DistinctBy(node => node.Id);

    public CvSearch(ResumeData data)
    {
        samples = data.Document.SampleCatalog.Values.ToArray();
        // Use the same applications and identifiers as the interactive articles.
        var graph = CompetencyGraphBuilder.Build(data.Document, data.SkillAreas);
        var nodes = graph.Nodes.ToDictionary(n => n.Id);
        skills = graph.Nodes.Where(n => n.Type == "skill")
            .ToDictionary(n => n.Label, StringComparer.OrdinalIgnoreCase);
        skillAliases = skills.Values.SelectMany(skill => (skill.Article?.SkillAliases ?? [])
                .Select(alias => (alias, skill)))
            .ToDictionary(pair => pair.alias, pair => pair.skill, StringComparer.OrdinalIgnoreCase);
        // Match the same descendants as the skill article, without adding inferred
        // fields to entries or changing the notes and levels of the applied skills.
        evidenceLabels = skills.Values.ToDictionary(skill => skill.Label,
            skill => (skill.Article?.Specializations ?? []).Select(id => nodes[id].Label)
                .Append(skill.Label).ToHashSet(StringComparer.OrdinalIgnoreCase),
            StringComparer.OrdinalIgnoreCase);
        contexts = graph.Nodes.Where(n => n.Type == "context")
            .ToDictionary(n => n.Label, StringComparer.OrdinalIgnoreCase);
        var outgoing = graph.Edges.ToLookup(e => e.Source);
        var parents = graph.Edges.Where(e => e.Type == "contains")
            .ToDictionary(e => e.Target, e => nodes[e.Source]);

        entries = graph.Nodes.Where(n => n.Type is "experience" or "project" or "independent-project")
            .Select(node =>
            {
                parents.TryGetValue(node.Id, out var parent);
                var company = node.Company ?? parent?.Company;
                var group = parent?.Type == "independent-project" ? parent.Label : null;
                var title = group is not null ? $"{group} · {node.Label}"
                    : company is null ? node.Label : $"{node.Label} · {company}";
                var fields = new List<Evidence>();
                foreach (var edge in outgoing[node.Id].Where(e => e.Type == "applied"))
                {
                    var skill = nodes[edge.Target];
                    fields.Add(new(skill.Label, edge.Description, IsSkill: true));
                }

                foreach (var edge in outgoing[node.Id].Where(e => e.Type == "context"))
                    fields.Add(new(nodes[edge.Target].Label, edge.Description, IsContext: true));

                foreach (var edge in outgoing[parent?.Id ?? node.Id].Where(e => e.Type == "industry"))
                    fields.Add(new(nodes[edge.Target].Label));

                var origin = outgoing[node.Id].FirstOrDefault(edge => edge.Type is "origin" or "assessment");
                var target = origin is null ? null : nodes[origin.Target];
                var companyName = target?.Company ?? target?.Label;
                foreach (var name in new[] { company, node.Employer ?? parent?.Employer, companyName })
                    if (!string.IsNullOrWhiteSpace(name))
                        fields.Add(new(name, Aliases: graph.CompanyAliases.GetValueOrDefault(name.Trim())));

                foreach (var value in new[] { node.Label, group, node.Category, node.BusinessArea, node.ProjectTypeLabel, node.OpenSource ? "Open source" : null })
                    if (!string.IsNullOrWhiteSpace(value)) fields.Add(new(value));

                return new CvEntry(node, title, node.Period ?? parent?.Period, fields.ToArray(), parent?.Id ?? node.Id);
            }).ToArray();

        var documented = entries.SelectMany(entry => entry.Fields)
            .Where(field => field.IsSkill).Select(field => field.Label).ToHashSet();
        var searchable = skills.Values.Where(skill => evidenceLabels[skill.Label].Overlaps(documented))
            .Select(skill => skill.Label).ToHashSet();
        SkillsByCategory = skills.Values.Where(skill => searchable.Contains(skill.Label))
            .GroupBy(skill => skill.Category ?? "Other")
            .OrderBy(group => group.Key, StringComparer.OrdinalIgnoreCase)
            .ToDictionary(group => group.Key, group => group.Select(skill => skill.Label)
                .Order(StringComparer.OrdinalIgnoreCase).ToArray());

        relatedSkills = graph.Edges.Where(edge => edge.Type == "related")
            .SelectMany(edge => new[] { (edge.Source, edge.Target), (edge.Target, edge.Source) })
            .Where(pair => searchable.Contains(nodes[pair.Item2].Label))
            .ToLookup(pair => pair.Item1, pair => nodes[pair.Item2]);
    }

    public string[] Parse(string input) => input.Split([',', ';', '\n'],
            StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
        .Select(term => term.ToLowerInvariant() switch
        {
            "csharp" => "C#",
            "dotnet" => ".NET",
            "azure" => "Microsoft Azure",
            _ => Skill(term)?.Label ?? term
        }).Distinct(StringComparer.OrdinalIgnoreCase).ToArray();

    public CvMatch[] Find(string[] terms, IReadOnlyDictionary<string, int>? minimums = null)
    {
        var filters = terms.Where(term => Context(term) != null).ToArray();
        var criteria = terms.Except(filters).Select(term =>
        {
            var skill = Skill(term);
            var pattern = new Regex(@"(?<![\p{L}\d])" + Regex.Escape(term) + @"(?![\p{L}\d+#])",
                RegexOptions.IgnoreCase | RegexOptions.CultureInvariant);
            return (term, skill, pattern, minimum: minimums?.GetValueOrDefault(term) ?? 0);
        }).ToArray();
        var results = new List<CvMatch>();
        foreach (var entry in entries)
        {
            var found = new Dictionary<string, Evidence[]>();
            // All contexts must apply to the same entry as the requested evidence.
            foreach (var filter in filters)
            {
                var field = entry.Fields.FirstOrDefault(f => f.IsContext && f.Label == contexts[filter].Label);
                if (field != null) found.Add(filter, [field]);
            }
            if (found.Count != filters.Length) continue;

            foreach (var (term, skill, pattern, minimum) in criteria)
            {
                if ((skill?.Level ?? 0) < minimum) continue;
                // A related product or project title cannot establish a named skill's proficiency.
                var fields = skill is null
                    ? entry.Fields.Where(f => !f.IsContext && f.Matches(pattern)).ToArray()
                    : entry.Fields.Where(f => f.IsSkill && evidenceLabels[skill.Label].Contains(f.Label))
                        .OrderByDescending(f => f.Label == skill.Label).ToArray();
                if (fields.Length > 0) found.Add(term, fields);
            }
            if (found.Count > filters.Length || (filters.Length > 0 && criteria.Length == 0))
                results.Add(new(entry, found));
        }
        return results.OrderByDescending(m => m.ByTerm.Count)
            .ThenByDescending(m => m.Entry.Period, StringComparer.Ordinal).ToArray();
    }

    public IEnumerable<MatchedSample> FindSamples(CvMatch[] matches, string[] terms)
    {
        if (matches.Length == 0) yield break;
        var byId = matches.ToDictionary(m => m.Entry.Node.Id);
        var skillSearch = terms.Any(term => Skill(term) is not null);
        var filtered = terms.Any(term => Context(term) is not null);
        foreach (var sample in samples.DistinctBy(s => s.Url))
        {
            // Only explicit sample tags can substantiate a skill. Use the filtered
            // evidence so specializations and minimum levels follow the report.
            var linked = sample.Targets().Where(byId.ContainsKey).Select(id => byId[id]).ToArray();
            if (linked.Length == 0 && (filtered || sample.Projects is { Length: > 0 } || !skillSearch)) continue;
            var evidence = linked.Length > 0 ? linked : matches;
            var skills = evidence.SelectMany(m => m.Evidence).Where(e => e.IsSkill)
                .Select(e => e.Label).Intersect(sample.Skills ?? [], StringComparer.OrdinalIgnoreCase).ToArray();
            if (skillSearch && skills.Length == 0) continue;
            yield return new(sample, skills, linked.FirstOrDefault()?.Entry);
        }
    }

    // Cover distinct interests before filling the short CV with further examples.
    public static CvMatch[] SelectExamples(CvMatch[] matches, int limit)
    {
        var selected = new List<CvMatch>();
        var covered = new HashSet<string>();
        var contexts = new HashSet<string>();
        // Keep employer summaries and related projects available for manual selection.
        while (selected.Count < limit)
        {
            var next = matches.Except(selected)
                .Where(m => m.ByTerm.Keys.Any(term => !covered.Contains(term)) ||
                    (!m.Entry.Node.EmployerOnly && !contexts.Contains(m.Entry.ContextId)))
                .OrderByDescending(m => m.ByTerm.Keys.Count(term => !covered.Contains(term)))
                .ThenBy(m => m.Entry.Node.EmployerOnly)
                .ThenBy(m => contexts.Contains(m.Entry.ContextId))
                .FirstOrDefault();
            if (next is null) break;
            covered.UnionWith(next.ByTerm.Keys);
            contexts.Add(next.Entry.ContextId);
            selected.Add(next);
        }
        return selected.ToArray();
    }
}
