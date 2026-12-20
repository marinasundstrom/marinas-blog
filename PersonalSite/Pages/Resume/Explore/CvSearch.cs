using System.Text.RegularExpressions;
using PersonalSite.Pages.Resume.Graph;

namespace PersonalSite.Pages.Resume.Explore;

internal sealed record Evidence(string Label, string? Note = null, CompanyAlias[]? Aliases = null, bool IsSkill = false, bool IsContext = false, bool KeySkill = false, bool IsRole = false, string[]? RoleSkills = null)
{
    public bool Matches(Regex pattern) =>
        pattern.IsMatch(Label) || Aliases?.Any(alias => pattern.IsMatch(alias.Name)) == true;
}
internal sealed record CvEntry(GraphNode Node, string Title, string? Period, Evidence[] Fields, string ContextId, bool Current, string? LastDate)
{
    public string? EmploymentLink { get; init; }
    public bool Professional => Node.Type is "experience" or "project";
    public string Kind => Node.Type switch
    {
        "experience" => Node.Employer is null ? "Position" : $"Assignment via {Node.Employer}",
        "project" => "Work project",
        _ => Node.ProjectTypeLabel ?? "Standalone project"
    };

    public string Link => Node.ArticlePath;
}

internal sealed class CvSearch
{
    internal CvEntry[] Entries { get; }
    internal WorkSample[] Samples { get; }
    internal IReadOnlyDictionary<string, CvEntry> ConsultantAssignments { get; }
    private readonly HashSet<string> consultingEmployments;

    // Scope a project to its assignment without changing its own performed roles.
    internal IEnumerable<(CvEntry Entry, Evidence[] Fields)> Scope(string? role)
    {
        foreach (var entry in Entries)
        {
            if (role == "Consultant")
            {
                if (consultingEmployments.Contains(entry.Node.Id)) continue;
                if (entry.Node.Type == "project" && ConsultantAssignments.TryGetValue(entry.ContextId, out var assignment))
                {
                    var inherited = assignment.Fields.Where(f => f.IsContext).Append(new Evidence(role, IsRole: true));
                    yield return (entry, entry.Fields.Concat(inherited).DistinctBy(f => (f.Label, f.IsContext, f.IsRole, f.IsSkill)).ToArray());
                    continue;
                }
            }
            yield return (entry, entry.Fields);
        }
    }

    internal bool Demonstrates(GraphNode skill, string label) => evidenceLabels[skill.Label].Contains(label);
    private readonly Dictionary<string, GraphNode> skills;
    private readonly Dictionary<string, GraphNode> skillAliases;
    private readonly Dictionary<string, GraphNode> contexts;

    private readonly Dictionary<string, GraphNode> roleNames;
    public GraphNode[] Roles { get; }
    public GraphNode? Role(string term) => roleNames.GetValueOrDefault(term);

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

    public IEnumerable<GraphNode> Complete(string fragment) => skills.Keys.Concat(skillAliases.Keys).Concat(contexts.Keys).Concat(roleNames.Keys)
        .Where(name => name.Contains(fragment, StringComparison.OrdinalIgnoreCase))
        .OrderByDescending(name => name == "Microsoft Azure" && "Azure".StartsWith(fragment, StringComparison.OrdinalIgnoreCase))
        .ThenByDescending(name => name.StartsWith(fragment, StringComparison.OrdinalIgnoreCase))
        .ThenBy(name => name, StringComparer.OrdinalIgnoreCase)
        .Select(name => Skill(name) ?? Context(name) ?? roleNames[name])
        .DistinctBy(node => node.Id);

    public CvSearch(ResumeData data)
    {
        Samples = data.Document.SampleCatalog.Values.ToArray();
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
        roleNames = new(StringComparer.OrdinalIgnoreCase);
        foreach (var role in graph.Nodes.Where(node => node.Type == "role"))
        {
            roleNames[role.Label] = role;
            foreach (var alias in role.RoleAliases ?? []) roleNames[alias] = role;
        }
        var outgoing = graph.Edges.ToLookup(e => e.Source);
        var parents = graph.Edges.Where(e => e.Type == "contains")
            .ToDictionary(e => e.Target, e => nodes[e.Source]);

        var employmentByAssignment = graph.Edges.Where(edge => edge.Type == "clientAssignment")
            .ToDictionary(edge => edge.Target, edge => nodes[edge.Source]);
        Entries = graph.Nodes.Where(n => n.Type is "experience" or "project" or "independent-project")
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
                    fields.Add(new(skill.Label, edge.Description, IsSkill: true, KeySkill: edge.KeySkill));
                }

                foreach (var edge in outgoing[node.Id].Where(e => e.Type == "roleAssignment" && e.Assignment?.Performed == true))
                    fields.Add(new(nodes[edge.Target].Label, edge.Assignment!.Description, IsRole: true, RoleSkills: edge.Assignment.Skills));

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

                return new CvEntry(node, title, node.Period ?? parent?.Period, fields.ToArray(), parent?.Id ?? node.Id,
                    node.Current || (node.Period is null && parent?.Current == true), node.LastDate ?? parent?.LastDate)
                    { EmploymentLink = employmentByAssignment.GetValueOrDefault(node.Id)?.ArticlePath };
            }).ToArray();

        ConsultantAssignments = Entries.Where(entry => entry.Node.Type == "experience" && entry.Node.Employer != null &&
            entry.Fields.Any(f => f.IsRole && f.Label == "Consultant")).ToDictionary(entry => entry.Node.Id);
        consultingEmployments = employmentByAssignment.Where(pair => ConsultantAssignments.ContainsKey(pair.Key))
            .Select(pair => pair.Value.Id).ToHashSet();

        Roles = Entries.SelectMany(entry => entry.Fields).Where(field => field.IsRole)
            .Select(field => roleNames[field.Label]).DistinctBy(role => role.Id).OrderBy(role => role.Label).ToArray();

        var documented = Entries.SelectMany(entry => entry.Fields)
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
            _ => Skill(term)?.Label ?? Role(term)?.Label ?? term
        }).Distinct(StringComparer.OrdinalIgnoreCase).ToArray();
}
