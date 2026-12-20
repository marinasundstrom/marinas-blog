using PersonalSite.Pages.Resume.Explore;
using Xunit;

namespace PersonalSite.Tests;

public class CvMatchEngineTests
{
    private readonly CvMatchEngine engine = new(new CvSearch(CvFixture.Create()));

    [Fact]
    public void SearchRanksOverlappingInterestsAndOnlyRequiresExplicitFilters()
    {
        var index = new CvMatchEngine(new CvSearch(CvFixture.Create()));
        var report = index.Search("Android, Commerce, Small team", null, [], false);
        Assert.Empty(report.Requirements);
        Assert.Equal("Store · Client", report.Matches.First().Entry.Title);
        Assert.Equal(2, report.Matches.First().ByTerm.Count);
        Assert.Contains(report.Matches, hit => hit.Entry.Title == "Demo");
        Assert.Contains(report.Matches, hit => hit.Entry.Title == "Developer · Client");
        Assert.Single(index.Search("Android", null, ["Commerce"], false).Matches);
        Assert.Empty(index.Evaluate(new("Android, Commerce, Small team")).Matches);
        Assert.Equal("Store · Client", Assert.Single(index.Search("checkout", null, [], false).Matches).Entry.Title);
    }

    [Fact]
    public void RoleRequirementsUsePerformedAssignmentsAndPreservePositionTitles()
    {
        var data = CvFixture.Create();
        data.Document.RoleCatalog["consultant"] = new("Consultant", "Client work", ["Consulting specialist"]);
        var position = data.Document.Experience[0];
        position.RoleAssignments["consultant"] = new(FormallyAssigned: true, Performed: false);
        position.Projects[0].RoleAssignments["consultant"] = new("Advised the client.", Performed: true, Skills: ["Android"]);
        position.Projects[0].Skills["Backend"] = new();
        var index = new CvSearch(data);
        Assert.Equal("role", Assert.Single(index.Complete("Consulting spec")).Type);

        var engine = new CvMatchEngine(index);
        var report = engine.Evaluate(new("Consulting specialist, CONSULTANT"));
        Assert.Equal("Consultant", Assert.Single(report.Requirements).Term);
        var project = Assert.Single(report.Matches);
        Assert.Equal("Store · Client", project.Entry.Title);
        var role = Assert.Single(project.Evidence);
        Assert.True(role.IsRole);
        Assert.False(role.IsSkill);
        Assert.Equal("Advised the client.", role.Note);
        Assert.Equal(1, report.AssessSelection(new HashSet<string> { project.Entry.Node.Id }).Covered);
        Assert.Single(engine.Evaluate(new("Commerce, Android", Role: "Consultant")).Matches);
        Assert.Empty(engine.Evaluate(new("Small team, Android", Role: "Consultant")).Matches);
        Assert.Single(engine.Evaluate(new("Consultant, Android", RequireTogether: true)).Matches);
        Assert.Empty(engine.Evaluate(new("Consultant, Backend", RequireTogether: true)).Matches);
    }

    [Theory]
    [InlineData(false)]
    [InlineData(true)]
    public void ConsultantFilterGroupsOnlyMatchingProjectsWithTheirAssignment(bool checking)
    {
        var data = CvFixture.Create();
        var position = data.Document.Experience[0];
        data.Document.RoleCatalog["consultant"] = new("Consultant", "Client work");
        data.Document.RoleCatalog["developer"] = new("Developer", "Implementation");
        position.RoleAssignments["consultant"] = new(Performed: true);
        data.Document.Experience[1].RoleAssignments["consultant"] = new(Performed: true);
        position.Projects[0].RoleAssignments["developer"] = new(Performed: true);
        var engine = new CvMatchEngine(new CvSearch(data));
        MatchReport Find(string input) => checking
            ? engine.Evaluate(new(input, Role: "Consultant"))
            : engine.Search(input, "Consultant", [], false);

        var all = Assert.Single(Find("").AssignmentGroups!);
        Assert.Equal(2, all.Projects.Length);
        Assert.NotNull(all.Position.Entry.EmploymentLink);
        var narrowed = Find("Android");
        var group = Assert.Single(narrowed.AssignmentGroups!);
        var project = Assert.Single(group.Projects);
        Assert.Equal("Store · Client", project.Entry.Title);
        Assert.Contains(project.Evidence, field => field.IsSkill && field.Label == "Android");
        Assert.Equal("Developer", Assert.Single(project.Entry.Fields, f => f.IsRole).Label);
        Assert.DoesNotContain("Android", group.Position.ByTerm.Keys);
        Assert.Equal(new[] { group.Position, project }, narrowed.Selectable);
    }

    [Fact]
    public void ConsultantSkillCountsDistinctAssignmentsAndNarrowsExistingSearch()
    {
        var data = CvFixture.Create();
        var position = data.Document.Experience[0];
        data.Document.RoleCatalog["consultant"] = new("Consultant", "Client work");
        position.RoleAssignments["consultant"] = new(Performed: true);
        position.Skills["Backend"] = new();
        var engine = new CvMatchEngine(new CvSearch(data));

        var all = engine.Search("", "Consultant", ["Small team"], true);
        Assert.Contains(("Backend", 1), all.AssignmentSkills);
        Assert.Contains(("Android", 1), all.AssignmentSkills);
        var narrowed = engine.Search("", "Consultant", ["Small team"], true, "Android");
        Assert.Equal("Store · Client", Assert.Single(Assert.Single(narrowed.AssignmentGroups!).Projects).Entry.Title);
        Assert.Empty(engine.Search("Store", "Consultant", ["Small team"], true, "Backend").Matches);
    }

    [Fact]
    public void AliasAndParentResolveOnceWithTheActualSkillAndItsNote()
    {
        var report = engine.Evaluate(new("dev, Development"));
        Assert.Equal("Development", Assert.Single(report.Requirements).Term);
        Assert.Equal(2, report.Matches.Length);
        var best = report.Matches[0];
        Assert.Equal("Store · Client", best.Entry.Title);
        Assert.Equal("2022-01 – 2022-09", best.Entry.Period);
        var evidence = Assert.Single(best.Evidence);
        Assert.Equal("Android", evidence.Label);
        Assert.Equal("Built checkout.", evidence.Note);
        Assert.True(evidence.KeySkill);
    }

    [Fact]
    public void RelatedSkillsCannotProveARequirement()
    {
        var report = engine.Evaluate(new("Backend, Android"));
        Assert.Equal(2, report.Covered);
        Assert.Equal(0, report.Together);
        Assert.Single(report.Requirements[0].Examples);
    }

    [Fact]
    public void ProfessionalScopeExcludesExplorationsAndUnattributedSamples()
    {
        var report = engine.Evaluate(new("Mobile, Cloud", ProfessionalOnly: true));
        Assert.Equal("Store · Client", Assert.Single(report.Matches).Entry.Title);
        Assert.Equal("Store", Assert.Single(report.Samples).Sample.Title);
        Assert.Equal(MatchStatus.OutsideScope, report.Requirements[1].Status);
        Assert.Equal(1, report.Covered);
    }

    [Fact]
    public void FiltersRequireTheSameEntryAndDoNotCountAsSkills()
    {
        var report = engine.Evaluate(new("commerce, Mobile"));
        Assert.Single(report.Filters);
        Assert.Single(report.Requirements);
        Assert.Single(report.Matches);
        Assert.Empty(engine.Evaluate(new("Small team, Commerce, Mobile")).Matches);
        Assert.Single(engine.Evaluate(new("Commerce")).Matches);
    }

    [Fact]
    public void MinimumsDistinguishMissingLevelsFromInsufficientLevels()
    {
        var report = engine.Evaluate(new("Android, Cloud", Minimums: new Dictionary<string, int>
            { ["Android"] = 4, ["Cloud"] = 1 }));
        Assert.Empty(report.Matches);
        Assert.Empty(report.Samples);
        Assert.Equal(MatchStatus.BelowMinimum, report.Requirements[0].Status);
        Assert.Equal(MatchStatus.NoAssessment, report.Requirements[1].Status);
    }

    [Fact]
    public void SuggestionsPrioritizeCoverageAndReportGapsAfterDeselection()
    {
        var report = engine.Evaluate(new("Android, Backend, Cloud"));
        var choices = CvMatchEngine.SelectExamples(report.Matches, 2);
        Assert.Equal(2, choices.Length);
        Assert.Equal("Demo", choices[0].Entry.Title);
        var complete = report.AssessSelection(choices.Select(m => m.Entry.Node.Id).ToHashSet());
        Assert.Equal(3, complete.Covered);
        Assert.Null(complete.Suggestion);
        var partial = report.AssessSelection(new HashSet<string> { choices[0].Entry.Node.Id });
        Assert.Equal("Backend", Assert.Single(partial.Available));
        Assert.Same(choices[1], partial.Suggestion);
    }

    [Fact]
    public void NextExamplePrioritizesNewEvidenceAndLeavesUnmatchedTermsOut()
    {
        var report = engine.Evaluate(new("Android, Backend, Cloud, Unknown"));
        var initial = report.AssessSelection(new HashSet<string>());
        Assert.Equal("Demo", initial.Suggestion!.Entry.Title);
        Assert.Equal("Unknown", Assert.Single(initial.Unavailable).Term);
        var selected = new HashSet<string> { report.Matches.Single(m => m.Entry.Title == "Store · Client").Entry.Node.Id };
        var next = report.AssessSelection(selected);
        Assert.Equal(1, next.Covered);
        Assert.Equal(["Backend", "Cloud"], next.Available);
        Assert.Equal("Demo", next.Suggestion!.Entry.Title);
        Assert.Single(selected);
    }

    [Fact]
    public void SuggestionsRespectScopeAndKeepMinimumLevelReasons()
    {
        var report = engine.Evaluate(new("Mobile, Cloud, Backend", ProfessionalOnly: true,
            Minimums: new Dictionary<string, int> { ["Backend"] = 1 }));
        var coverage = report.AssessSelection(new HashSet<string>());
        Assert.Equal("Store · Client", coverage.Suggestion!.Entry.Title);
        Assert.Equal("Mobile", Assert.Single(coverage.Available));
        Assert.Equal([MatchStatus.OutsideScope, MatchStatus.NoAssessment], coverage.Unavailable.Select(r => r.Status));
        var selected = report.AssessSelection(new HashSet<string> { coverage.Suggestion.Entry.Node.Id });
        Assert.Null(selected.Suggestion);
        Assert.Equal(1, selected.Covered);
    }

    [Fact]
    public void SamplesMustDemonstrateTheRequestedSkill()
    {
        var report = engine.Evaluate(new("Android"));
        Assert.DoesNotContain(report.Samples, s => s.Sample.Title == "Demo");
        Assert.Contains(report.Samples, s => s.Sample.Title == "Store");
    }

    [Theory]
    [InlineData("")]
    [InlineData("unknown")]
    public void EmptyAndUnmatchedRequestsHaveNoEvidence(string input)
    {
        var report = engine.Evaluate(new(input));
        Assert.Empty(report.Matches);
        Assert.Empty(report.Samples);
        Assert.Equal(0, report.Covered);
    }

    [Fact]
    public void RequiringSkillsTogetherNeverCombinesSiblingProjects()
    {
        var report = engine.Evaluate(new("Android, Backend", RequireTogether: true));
        Assert.Empty(report.Matches);
        Assert.Empty(report.Samples);
        Assert.All(report.Requirements, r => Assert.Equal(MatchStatus.OutsideScope, r.Status));
    }

    [Fact]
    public void TogetherFiltersExamplesAndSamplesAndRespectsProfessionalScope()
    {
        var report = engine.Evaluate(new("Development, Cloud", RequireTogether: true));
        var demo = Assert.Single(report.Matches);
        Assert.Equal("Demo", demo.Entry.Title);
        Assert.All(report.Requirements, r => Assert.Same(demo, Assert.Single(r.Examples)));
        Assert.Equal("Demo", Assert.Single(report.Samples).Sample.Title);
        Assert.Empty(engine.Evaluate(new("Development, Cloud", ProfessionalOnly: true, RequireTogether: true)).Matches);
    }

    [Fact]
    public void RankingPrefersNotesThenKeySkillsAndSuggestionsAvoidRepeatingARole()
    {
        var data = CvFixture.Create();
        var role = data.Document.Experience[0];
        role.Skills["Android"] = new();
        role.Projects[1].Skills["Android"] = new() { KeySkill = true };
        role.Projects[0].Skills["Android"].KeySkill = false;
        var report = new CvMatchEngine(new CvSearch(data)).Evaluate(new("Android"));
        Assert.Equal(["Store · Client", "API · Client", "Developer · Client", "Demo"],
            report.Matches.Select(m => m.Entry.Title));
        Assert.Equal(["Store · Client", "Demo"],
            CvMatchEngine.SelectExamples(report.Matches, 6).Select(m => m.Entry.Title));
    }
}
