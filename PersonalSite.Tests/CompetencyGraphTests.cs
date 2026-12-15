using PersonalSite.Pages.Resume.Graph;
using Xunit;

namespace PersonalSite.Tests;

public class CompetencyGraphTests
{
    [Fact]
    public void AppliedSkillsKeepTheirOwnerAndNoteWithoutMaterializingParentEdges()
    {
        var data = CvFixture.Create();
        var graph = CompetencyGraphBuilder.Build(data.Document, data.SkillAreas);
        var role = data.Document.Experience[0];
        var project = CompetencyGraphBuilder.WorkProjectId(role, role.Projects[0]);
        Assert.Contains(graph.Edges, e => e.Type == "contains" && e.Source == CompetencyGraphBuilder.ExperienceId(role) && e.Target == project);
        var use = Assert.Single(graph.Edges, e => e.Type == "applied" && e.Source == project);
        Assert.Equal("skill:Android", use.Target);
        Assert.True(use.KeySkill);
        Assert.Equal("Built checkout.", use.Description);
        Assert.DoesNotContain(graph.Edges, e => e.Type == "applied" && e.Source == CompetencyGraphBuilder.ExperienceId(role));
        var parent = Assert.Single(graph.Nodes, n => n.Id == "skill:Development");
        Assert.Contains(use.Target, parent.Article!.Specializations!);
        Assert.DoesNotContain("skill:Backend", parent.Article.Specializations!);
    }

    [Theory]
    [InlineData(2020, true)]
    [InlineData(2022, false)]
    public void AssignmentNeedsOneUnambiguousEmployment(int otherEndYear, bool expected)
    {
        var data = CvFixture.Create();
        var roles = data.Document.Experience;
        data.Document.Experience = [..roles, new() { Title = "Earlier role", Company = "Agency", EmployerOnly = true,
            StartDate = new(2019, 1, 1), EndDate = new(otherEndYear, 12, 31) }];
        var edges = CompetencyGraphBuilder.Build(data.Document, data.SkillAreas).Edges.Where(e => e.Type == "clientAssignment");
        if (!expected) { Assert.Empty(edges); return; }
        var edge = Assert.Single(edges);
        Assert.Equal(CompetencyGraphBuilder.ExperienceId(roles[1]), edge.Source);
        Assert.Equal(CompetencyGraphBuilder.ExperienceId(roles[0]), edge.Target);
    }
}
