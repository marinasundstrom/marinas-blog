using System.Text.RegularExpressions;
using PersonalSite.Pages.Resume.Graph;

namespace PersonalSite.Pages.Resume.Explore;

internal sealed record Evidence(string Label, string? Note = null, CompanyAlias[]? Aliases = null)
{
    public bool Matches(Regex pattern) =>
        pattern.IsMatch(Label) || Aliases?.Any(alias => pattern.IsMatch(alias.Name)) == true;
}
internal sealed record CvEntry(GraphNode Node, string Title, string? Period, Evidence[] Fields)
{
    public string Kind => Node.Type switch
    {
        "experience" => Node.Employer is null ? "Role" : $"Assignment via {Node.Employer}",
        "project" => "Work project",
        _ => Node.ProjectTypeLabel ?? "Standalone project"
    };

    public string Link => $"/cv/interactive?node={Uri.EscapeDataString(Node.Id)}#article";
}

internal sealed record CvMatch(CvEntry Entry, Dictionary<string, Evidence[]> ByTerm)
{
    public IEnumerable<Evidence> Evidence => ByTerm.Values.SelectMany(items => items).Distinct();
}

internal sealed class CvSearch
{
    private readonly CvEntry[] entries;

    public CvSearch(ResumeData data)
    {
        // Use the same applications and identifiers as the interactive articles.
        var graph = CompetencyGraphBuilder.Build(data.Document, data.SkillAreas);
        var nodes = graph.Nodes.ToDictionary(n => n.Id);
        var outgoing = graph.Edges.ToLookup(e => e.Source);
        var parents = graph.Edges.Where(e => e.Type == "contains")
            .ToDictionary(e => e.Target, e => nodes[e.Source]);

        entries = graph.Nodes.Where(n => n.Type is "experience" or "project" or "independent-project")
            .Select(node =>
            {
                parents.TryGetValue(node.Id, out var parent);
                var company = node.Company ?? parent?.Company;
                var title = company is null ? node.Label : $"{node.Label} · {company}";
                var fields = new List<Evidence>();
                foreach (var edge in outgoing[node.Id].Where(e => e.Type == "applied"))
                {
                    var skill = nodes[edge.Target];
                    fields.Add(new(skill.Label, edge.Description));
                }

                foreach (var edge in outgoing[parent?.Id ?? node.Id].Where(e => e.Type == "industry"))
                    fields.Add(new(nodes[edge.Target].Label));

                foreach (var name in new[] { company, node.Employer ?? parent?.Employer })
                    if (!string.IsNullOrWhiteSpace(name))
                        fields.Add(new(name, Aliases: graph.CompanyAliases.GetValueOrDefault(name.Trim())));

                foreach (var value in new[] { node.Label, node.Category, node.BusinessArea, node.ProjectTypeLabel, node.OpenSource ? "Open source" : null })
                    if (!string.IsNullOrWhiteSpace(value)) fields.Add(new(value));

                return new CvEntry(node, title, node.Period ?? parent?.Period, fields.ToArray());
            }).ToArray();
    }

    public static string[] Parse(string input) => input.Split([',', ';', '\n'],
            StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
        .Select(term => term.ToLowerInvariant() switch
        {
            "csharp" => "C#",
            "dotnet" => ".NET",
            _ => term
        }).Distinct(StringComparer.OrdinalIgnoreCase).ToArray();

    public CvMatch[] Find(string[] terms)
    {
        var patterns = terms.Select(term => new Regex(
            @"(?<![\p{L}\d])" + Regex.Escape(term) + @"(?![\p{L}\d+#])",
            RegexOptions.IgnoreCase | RegexOptions.CultureInvariant)).ToArray();
        var results = new List<CvMatch>();
        foreach (var entry in entries)
        {
            var found = new Dictionary<string, Evidence[]>();
            for (var i = 0; i < terms.Length; i++)
            {
                var fields = entry.Fields.Where(f => f.Matches(patterns[i])).ToArray();
                if (fields.Length == 0) continue;
                found.Add(terms[i], fields);
            }
            if (found.Count > 0) results.Add(new(entry, found));
        }
        return results.OrderByDescending(m => m.ByTerm.Count)
            .ThenByDescending(m => m.Entry.Period, StringComparer.Ordinal).ToArray();
    }

    // Cover distinct interests before filling the short CV with further examples.
    public static CvMatch[] SelectExamples(CvMatch[] matches, int limit)
    {
        var selected = new List<CvMatch>();
        var covered = new HashSet<string>();
        while (selected.Count < limit && selected.Count < matches.Length)
        {
            var next = matches.Except(selected)
                .MaxBy(match => match.ByTerm.Keys.Count(term => !covered.Contains(term)))!;
            covered.UnionWith(next.ByTerm.Keys);
            selected.Add(next);
        }
        return selected.ToArray();
    }
}
