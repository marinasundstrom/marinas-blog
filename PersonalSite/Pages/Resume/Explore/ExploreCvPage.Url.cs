using Microsoft.AspNetCore.Components;

namespace PersonalSite.Pages.Resume.Explore;

public partial class ExploreCvPage
{
    [SupplyParameterFromQuery(Name = "tab")] private string? Tab { get; set; }
    [SupplyParameterFromQuery(Name = "from")] private string? Source { get; set; }
    [SupplyParameterFromQuery(Name = "q")] private string? Query { get; set; }
    [SupplyParameterFromQuery(Name = "role")] private string? Role { get; set; }
    [SupplyParameterFromQuery(Name = "skill")] private string? SkillFilter { get; set; }
    [SupplyParameterFromQuery(Name = "context")] private string[]? Contexts { get; set; }
    [SupplyParameterFromQuery(Name = "scope")] private string? Scope { get; set; }
    [SupplyParameterFromQuery(Name = "all")] private string? Together { get; set; }
    [SupplyParameterFromQuery(Name = "min")] private string[]? MinimumLevels { get; set; }
    [SupplyParameterFromQuery(Name = "entries")] private string? EntryIds { get; set; }
    [SupplyParameterFromQuery(Name = "sample")] private string[]? SampleUrls { get; set; }
    [SupplyParameterFromQuery(Name = "layout")] private string? Layout { get; set; }
    [SupplyParameterFromQuery(Name = "levels")] private string? Levels { get; set; }
    [SupplyParameterFromQuery(Name = "languages")] private string? ShowLanguages { get; set; }

    [SupplyParameterFromQuery(Name = "edit")] private string? EditSelection { get; set; }
    internal void ToggleSelectionEditor()
    {
        chooseExamples = !chooseExamples;
        UpdateUrl();
        StateHasChanged();
    }

    private string? appliedUrl;

    protected override void OnParametersSet() => RestoreUrl();

    private void RestoreUrl()
    {
        if (search == null || appliedUrl == Navigation.Uri) return;
        appliedUrl = Navigation.Uri;
        editingCriteria = false;
        tailor = Tab == "tailor";
        chooseExamples = EditSelection == "1";
        checking = Tab == "requirements" || (tailor && Source == "requirements");
        input = Query ?? "";
        selectedRole = Role == null ? "" : search.Role(Role)?.Label ?? "";
        AssignmentSkill = !checking && selectedRole == "Consultant" && SkillFilter != null ? search.Skill(SkillFilter)?.Label : null;
        selectedContexts.Clear();
        selectedContexts.AddRange((Contexts ?? []).Select(value => search.Context(value)?.Label)
            .OfType<string>().Distinct());
        professionalOnly = Scope == "professional";
        requireTogether = Together == "1";
        minimums.Clear();
        foreach (var minimum in MinimumLevels ?? [])
        {
            var parts = minimum.Split(':', 2);
            if (parts.Length == 2 && int.TryParse(parts[0], out var level) && level is >= 1 and <= 5)
                minimums[parts[1]] = level;
        }
        cvStructure = Enum.TryParse<CvStructure>(Layout, out var layout) && Enum.IsDefined(layout)
            ? layout : CvStructure.RoleBased;
        includeSkillLevels = Levels != "0";
        includeLanguages = ShowLanguages == "1";
        choices.Clear();
        sampleChoices.Clear();
        EvaluateCriteria();
        if (EntryIds != null)
        {
            var selected = EntryIds.Split(',', StringSplitOptions.RemoveEmptyEntries).ToHashSet();
            foreach (var match in matches)
                UpdateEntry(match.Entry.Node.Id, selected.Contains(match.Entry.Node.Id));
        }
        sampleChoices.UnionWith(samples.Select(hit => hit.Sample.Url).Intersect(SampleUrls ?? []));
        focusReport = false;
    }

    private void UpdateUrl(bool replace = true)
    {
        var saveEntries = terms.Length > 0 && (tailor || choices.Count > 0);
        var url = Navigation.GetUriWithQueryParameters(new Dictionary<string, object?>
        {
            ["edit"] = chooseExamples && !tailor ? "1" : null,
            ["tab"] = tailor ? "tailor" : checking ? "requirements" : null,
            ["from"] = tailor && checking ? "requirements" : null,
            ["q"] = input.Length > 0 ? input : null,
            ["role"] = selectedRole.Length > 0 ? selectedRole : null,
            ["skill"] = AssignmentSkill,
            ["context"] = selectedContexts.ToArray(),
            ["scope"] = professionalOnly ? "professional" : null,
            ["all"] = requireTogether && checking ? "1" : null,
            ["min"] = checking ? minimums.Where(pair => pair.Value > 0).Select(pair => $"{pair.Value}:{pair.Key}").ToArray() : null,
            ["entries"] = saveEntries ? string.Join(',', included.Order(StringComparer.Ordinal)) : null,
            ["sample"] = samples.Select(hit => hit.Sample.Url).Where(sampleChoices.Contains).ToArray(),
            ["layout"] = cvStructure != CvStructure.RoleBased ? cvStructure.ToString() : null,
            ["levels"] = includeSkillLevels ? null : "0",
            ["languages"] = includeLanguages ? "1" : null
        });
        if (url == Navigation.Uri) return;
        appliedUrl = url;
        Navigation.NavigateTo(url, replace: replace);
    }
}
