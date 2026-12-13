using PersonalSite.Pages.Resume;
using PersonalSite.Pages.Resume.Graph;

namespace PersonalSite.Pages.Portfolio;

public record PortfolioDocument(string[] FeaturedProjects, string[] FeaturedSamples)
{
    internal Portfolio Build(ResumeData data)
    {
        var graph = CompetencyGraphBuilder.Build(data.Document, data.SkillAreas);
        var nodes = graph.Nodes.ToDictionary(n => n.Id);
        var skills = graph.Edges.Where(e => e.Type == "applied" && e.KeySkill)
            .ToLookup(e => e.Source, e => nodes[e.Target].Label);

        PortfolioEntry Preview(GraphNode node, WorkSample? sample = null) =>
            new(sample?.Title ?? node.Label, node.ArticlePath,
                sample?.Description ?? node.Category ?? node.Description,
                node.Screenshots?.FirstOrDefault(), skills[node.Id].ToArray());

        var projects = FeaturedProjects.Where(nodes.ContainsKey).Select(id => Preview(nodes[id]));
        var samples = new List<PortfolioEntry>();
        foreach (var key in FeaturedSamples)
        {
            if (!data.Document.SampleCatalog.TryGetValue(key, out var sample)) continue;
            // A sample opens its first linked project, or its skill for skill-only evidence.
            var target = sample.Targets().FirstOrDefault(nodes.ContainsKey);
            if (target is not null) samples.Add(Preview(nodes[target], sample));
        }

        return new(projects.ToArray(), samples.ToArray());
    }
}

internal record Portfolio(PortfolioEntry[] Projects, PortfolioEntry[] Samples);
