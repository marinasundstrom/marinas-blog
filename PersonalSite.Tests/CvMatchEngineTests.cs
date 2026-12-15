using PersonalSite.Pages.Resume.Explore;
using Xunit;

namespace PersonalSite.Tests;

public class CvMatchEngineTests
{
    private readonly CvMatchEngine engine = new(new CvSearch(CvFixture.Create()));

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
        Assert.Empty(report.UncoveredBy(choices.Select(m => m.Entry.Node.Id).ToHashSet()));
        Assert.Equal("Backend", Assert.Single(report.UncoveredBy(new HashSet<string> { choices[0].Entry.Node.Id })));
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
}
