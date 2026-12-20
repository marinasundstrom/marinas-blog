using PersonalSite.Pages.Resume;
using PersonalSite.Pages.Resume.Graph;

namespace PersonalSite.Pages.Portfolio;

public record PortfolioDocument(string[] Selected, string[] Projects, string[] Samples, Dictionary<string, PortfolioLink>? ProjectLinks = null)
{
    internal Portfolio Build(ResumeData data)
    {
        var graph = CompetencyGraphBuilder.Build(data.Document, data.SkillAreas);
        var nodes = graph.Nodes.ToDictionary(n => n.Id);
        var skills = graph.Edges.Where(e => e.Type == "applied" && e.KeySkill)
            .ToLookup(e => e.Source, e => nodes[e.Target]);

        var catalog = data.Document.SampleCatalog;
        PortfolioEntry Project(string id)
        {
            var link = ProjectLinks?.GetValueOrDefault(id);

            var linkedSample = link?.SampleKey is { } key ? catalog.GetValueOrDefault(key) : null;
            var alternates = link?.AlternateVideos?.Select(key => catalog.GetValueOrDefault(key))
                .OfType<WorkSample>().Where(video => video.Type == WorkSampleType.TechnicalVideo).ToArray();
            return new(nodes[id], skills[id].ToArray(), Link: link, LinkedSample: linkedSample, AlternateVideos: alternates);
        }

        var projects = Projects.Distinct().Where(nodes.ContainsKey).ToDictionary(id => id, Project);
        var samples = new Dictionary<string, PortfolioEntry>();
        foreach (var key in Samples.Distinct())
        {
            if (!catalog.TryGetValue(key, out var sample)) continue;
            var target = sample.Targets().FirstOrDefault(nodes.ContainsKey);
            if (target is not null)
                samples.Add(key, new(nodes[target], [], sample));
        }

        var selected = Selected.Distinct().Select(key => projects.GetValueOrDefault(key) ?? samples.GetValueOrDefault(key))
            .OfType<PortfolioEntry>().ToArray();
        return new(selected, Projects.Distinct().Where(projects.ContainsKey).Select(id => projects[id]).ToArray(),
            Samples.Distinct().Where(samples.ContainsKey).Select(key => samples[key]).ToArray());
    }
}

internal record Portfolio(PortfolioEntry[] Selected, PortfolioEntry[] Projects, PortfolioEntry[] Samples);
