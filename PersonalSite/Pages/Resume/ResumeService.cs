using System.Net.Http.Json;
using System.Text.Json;
using PersonalSite.Pages.Resume.Skills;

namespace PersonalSite.Pages.Resume;

public sealed record ResumeData(
    ResumeDocument Document,
    Dictionary<string, Dictionary<string, SkillInfo>> SkillAreas);

public sealed record ResumePageData(
    ResumeData Resume,
    string Summary,
    Dictionary<string, StackInfo> Stacks);

public sealed class ResumeService(HttpClient http)
{
    // The graph only needs the work history and skill catalogue.
    public async Task<ResumeData> LoadAsync()
    {
        var document = ReadAsync<ResumeDocument>("resume");
        var skills = ReadAsync<Dictionary<string, Dictionary<string, SkillInfo>>>("skills");
        await Task.WhenAll(document, skills);
        return new(await document, await skills);
    }

    public Task<string> LoadSummaryAsync() => http.GetStringAsync("/pages/resume.md");

    public async Task<ResumePageData> LoadPageAsync()
    {
        var resume = LoadAsync();
        var summary = LoadSummaryAsync();
        var stacks = ReadAsync<Dictionary<string, StackInfo>>("stacks");
        await Task.WhenAll(resume, summary, stacks);
        return new(await resume, await summary, await stacks);
    }

    private async Task<T> ReadAsync<T>(string name) where T : class =>
        await http.GetFromJsonAsync<T>($"/pages/{name}.json")
            ?? throw new JsonException($"Missing {name} data.");
}
