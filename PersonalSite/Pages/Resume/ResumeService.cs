using PersonalSite.Pages.Resume.Contexts;
using System.Net.Http.Json;
using System.Text.Json;
using PersonalSite.Pages.Resume.Skills;
using PersonalSite.Pages.Resume.Graph;

namespace PersonalSite.Pages.Resume;

public sealed record ResumeData(
    ResumeDocument Document,
    Dictionary<string, Dictionary<string, SkillInfo>> SkillAreas);

public sealed record ResumePageData(
    ResumeData Resume,
    string Summary,
    Dictionary<string, StackInfo> Stacks);

public sealed class ResumeService(HttpClient http, ILogger<ResumeService> logger)
{
    public Task<ResumeDocument> LoadDocumentAsync() => ReadAsync<ResumeDocument>("resume");

    public async Task<ResumeData> LoadAsync()
    {
        var document = LoadDocumentAsync();
        var skills = ReadAsync<Dictionary<string, Dictionary<string, SkillInfo>>>("skills");
        var contexts = ReadAsync<Dictionary<string, WorkContext>>("contexts");
        await Task.WhenAll(document, skills, contexts);
        var resume = await document;
        resume.ContextCatalog = await contexts;

        foreach (var course in resume.Education.SelectMany(study => study.Courses))
            if (course.Language is { } name && resume.Languages.TryGetValue(name, out var language) && language.IncludeInCv)
                course.CurrentProficiency = language.Proficiency;

        // Only the company where the work took place supplies defaults.
        foreach (var role in resume.Experience)
        {
            if (!resume.CompanyContexts.TryGetValue(role.Company, out var defaults)) continue;
            foreach (var (name, use) in defaults)
                role.Contexts.TryAdd(name, use);
        }
        return new(resume, await skills);
    }

    public async Task<InteractiveCvData> LoadInteractiveAsync()
    {
        var resume = LoadAsync();
        Dictionary<string, CvStory> stories;
        try
        {
            stories = await ReadAsync<Dictionary<string, CvStory>>("cv-stories");
        }
        catch (Exception ex) when (ex is HttpRequestException or JsonException or OperationCanceledException)
        {
            logger.LogWarning(ex, "CV stories unavailable. Showing standard descriptions.");
            stories = [];
        }

        return new(await resume, stories);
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
