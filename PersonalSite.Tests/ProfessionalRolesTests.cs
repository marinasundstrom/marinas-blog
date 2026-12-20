using PersonalSite.Pages.Resume;
using PersonalSite.Pages.Resume.Graph;
using Xunit;

namespace PersonalSite.Tests;

public class ProfessionalRolesTests
{
    [Fact]
    public void TitlesAndSkillsDoNotCreateAssignments()
    {
        var data = CvFixture.Create();
        data.Document.RoleCatalog["developer"] = new("Developer", "Builds software.");
        var graph = CompetencyGraphBuilder.Build(data.Document, data.SkillAreas);
        Assert.Contains(graph.Nodes, n => n.Id == "role:developer" && n.Type == "role");
        Assert.DoesNotContain(graph.Edges, e => e.Type is "roleAssignment" or "roleSkill");
    }

    [Fact]
    public void AssignmentsKeepTheirOwnerAndOnlyExplicitlyEvidencedSkills()
    {
        var data = CvFixture.Create();
        var experience = data.Document.Experience[0];
        var project = experience.Projects[0];
        data.Document.RoleCatalog["consultant"] = new("Consultant", "Advises clients.");
        data.Document.RoleCatalog["developer"] = new("Developer", "Builds software.", RelatedRoles: ["consultant"]);
        experience.RoleAssignments["consultant"] = new(Performed: true);
        project.RoleAssignments["developer"] = new(Performed: true, EmergedInformally: true,
            Responsibilities: [new("Testing", ActuallyHeld: true)], Skills: ["Android", "Backend"]);
        data.Document.Projects[0].RoleAssignments["developer"] = new(FormallyAssigned: true, Performed: false,
            Responsibilities: [new("Deployment", FormallyAssigned: true, ActuallyHeld: false)], Skills: ["Cloud"]);

        var graph = CompetencyGraphBuilder.Build(data.Document, data.SkillAreas);
        var assignments = graph.Edges.Where(e => e.Type == "roleAssignment").ToArray();
        Assert.Equal(3, assignments.Length);
        Assert.Contains(assignments, e => e.Source == CompetencyGraphBuilder.ExperienceId(experience) && e.Target == "role:consultant");
        var work = Assert.Single(assignments, e => e.Source == CompetencyGraphBuilder.WorkProjectId(experience, project));
        var use = Assert.IsType<RoleAssignment>(work.Assignment);
        Assert.Null(use.FormallyAssigned);
        Assert.True(use.EmergedInformally);
        var responsibility = Assert.Single(use.Responsibilities!);
        Assert.Null(responsibility.FormallyAssigned);
        Assert.True(responsibility.ActuallyHeld);
        Assert.Equal("Android", Assert.Single(use.Skills!));
        var independent = Assert.Single(assignments, e => e.Source == "independent:demo").Assignment!;
        Assert.False(independent.Performed);
        Assert.False(Assert.Single(independent.Responsibilities!).ActuallyHeld);
        var skill = Assert.Single(graph.Edges, e => e.Type == "roleSkill");
        Assert.Equal(("role:developer", "skill:Android"), (skill.Source, skill.Target));
        Assert.Contains(graph.Edges, e => e.Type == "relatedRole");
    }
}
