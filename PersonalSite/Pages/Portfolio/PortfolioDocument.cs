using PersonalSite.Pages.Resume;
using PersonalSite.Pages.Resume.Graph;

namespace PersonalSite.Pages.Portfolio;

public record PortfolioDocument(string[] FeaturedProjects, string[] MoreProjects, string[] FeaturedSamples, string[] MoreSamples, Dictionary<string, PortfolioLink>? ProjectLinks = null)
{
    internal Portfolio Build(ResumeData data)
    {
        var graph = CompetencyGraphBuilder.Build(data.Document, data.SkillAreas);
        var nodes = graph.Nodes.ToDictionary(n => n.Id);
        var skills = graph.Edges.Where(e => e.Type == "applied" && e.KeySkill)
            .ToLookup(e => e.Source, e => nodes[e.Target]);

        PortfolioEntry[] Projects(IEnumerable<string> ids) => ids.Where(nodes.ContainsKey)
            .Select(id => new PortfolioEntry(nodes[id], skills[id].ToArray(), Link: ProjectLinks?.GetValueOrDefault(id))).ToArray();

        var samples = new List<PortfolioEntry>();
        var catalog = data.Document.SampleCatalog;
        var featuredCount = 0;
        foreach (var key in FeaturedSamples.Concat(MoreSamples).Distinct())
        {
            if (!catalog.TryGetValue(key, out var sample)) continue;
            var target = sample.Targets().FirstOrDefault(nodes.ContainsKey);
            if (target is not null)
            {
                samples.Add(new(nodes[target], skills[target].ToArray(), sample));
                if (FeaturedSamples.Contains(key)) featuredCount++;
            }
        }

        return new(Projects(FeaturedProjects), Projects(MoreProjects), samples.ToArray(), featuredCount);
    }
}

internal record Portfolio(PortfolioEntry[] Projects, PortfolioEntry[] MoreProjects, PortfolioEntry[] Samples, int FeaturedCount);
