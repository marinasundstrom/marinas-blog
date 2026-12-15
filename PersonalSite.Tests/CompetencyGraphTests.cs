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

    [Fact]
    public void AssessmentPointsToTheRoleUsingItsCanonicalId()
    {
        var data = CvFixture.Create();
        var roleId = CompetencyGraphBuilder.ExperienceId(data.Document.Experience[0]);
        data.Document.Projects[0].AssessmentFor = new(Experience: roleId.ToUpperInvariant(), Comment: "Take-home task");
        var graph = CompetencyGraphBuilder.Build(data.Document, data.SkillAreas);
        var assessment = Assert.Single(graph.Edges, e => e.Type == "assessment");
        Assert.Equal("independent:demo", assessment.Source);
        Assert.Equal(roleId, assessment.Target);
        Assert.Equal("Take-home task", assessment.Description);
    }

    [Fact]
    public void ForkAndMergeKeepDistinctDatesAndReasons()
    {
        var data = CvFixture.Create();
        const string parent = "independent:demo";
        data.Document.Projects = [..data.Document.Projects, new()
        {
            Id = "storefront", Title = "Storefront", ForkedFrom = parent,
            ForkYear = 2023, ForkReason = "Focus on sales",
            IntegratedInto = { [parent] = "Bring ordering back" },
            MergeYears = { [parent] = 2024 }
        }];
        var graph = CompetencyGraphBuilder.Build(data.Document, data.SkillAreas);
        var edges = graph.Edges.Where(e => e.Source == "independent:storefront" && e.Target == parent);
        Assert.Contains(edges, e => e.Type == "forkedFrom" && e.Year == 2023 && e.Description == "Focus on sales");
        Assert.Contains(edges, e => e.Type == "mergedBackInto" && e.Year == 2024 && e.Description == "Bring ordering back");
        Assert.DoesNotContain(edges, e => e.Type == "integratedInto");
    }

    [Fact]
    public void ReciprocalIntegrationsProduceOneEdgeAndInfluenceStaysDirectional()
    {
        var data = CvFixture.Create();
        var role = data.Document.Experience[0];
        var project = role.Projects[0];
        var id = CompetencyGraphBuilder.WorkProjectId(role, project);
        project.IntegratesWith["independent:demo"] = "Shared API";
        var demo = data.Document.Projects[0];
        demo.IntegratesWith[id] = "Shared API";
        demo.InfluencedBy[id] = "Checkout design";
        var graph = CompetencyGraphBuilder.Build(data.Document, data.SkillAreas);
        Assert.Single(graph.Edges, e => e.Type == "integratesWith");
        var influence = Assert.Single(graph.Edges, e => e.Type == "influenced");
        Assert.Equal(id, influence.Source);
        Assert.Equal("independent:demo", influence.Target);
    }

    [Fact]
    public void ActivitySkillsAreSeparateFromRegularProjectWork()
    {
        var data = CvFixture.Create();
        data.Document.Projects[0].Activities = [new("Workshop", Skills: ["Backend"])];
        var graph = CompetencyGraphBuilder.Build(data.Document, data.SkillAreas);
        var edge = Assert.Single(graph.Edges, e => e.Source == "independent:demo" && e.Target == "skill:Backend");
        Assert.Equal("activity", edge.Type);
    }
}
