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

    internal async Task<ResumeData> LoadWithSamplesAsync()
    {
        var resume = LoadAsync();
        Dictionary<string, WorkSample> samples;
        try
        {
            samples = await ReadAsync<Dictionary<string, WorkSample>>("work-samples");
        }
        catch (Exception ex) when (ex is HttpRequestException or JsonException or OperationCanceledException)
        {
            logger.LogWarning(ex, "Work samples unavailable. Showing existing project links.");
            samples = [];
        }

        var data = await resume;
        // The existing repository field is already explicit project evidence.
        var repositories = data.Document.StandaloneEntries()
            .Select(entry => entry.Project)
            .Select(p => (id: CompetencyGraphBuilder.StandaloneProjectId(p), project: p))
            .Concat(data.Document.Experience.SelectMany(role => role.Projects.Select(p =>
                (id: CompetencyGraphBuilder.WorkProjectId(role, p), project: p))))
            .Where(pair => !string.IsNullOrWhiteSpace(pair.project.Repository))
            .Select(pair => (pair.id, sample: new WorkSample("Source repository", WorkSampleType.SourceCode,
                pair.project.Repository!)));

        data.Document.SampleCatalog = samples.Where(pair => ValidUrl(pair.Value.Url))
            .ToDictionary(pair => pair.Key, pair => pair.Value);
        data.Document.WorkSamples = data.Document.SampleCatalog.Values
            .SelectMany(sample => sample.Targets().Select(id => (id, sample)))
            .Concat(repositories)
            .Where(pair => ValidUrl(pair.sample.Url))
            .GroupBy(pair => pair.id)
            .ToDictionary(g => g.Key, g => g.Select(pair => pair.sample).DistinctBy(s => s.Url).ToArray());
        return data;

        static bool ValidUrl(string value) =>
            Uri.TryCreate(value, UriKind.Absolute, out var url) && url.Scheme is "https" or "http";
    }

    public async Task<InteractiveCvData> LoadInteractiveAsync()
    {
        var resume = LoadWithSamplesAsync();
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
        var resume = LoadWithSamplesAsync();
        var summary = LoadSummaryAsync();
        var stacks = ReadAsync<Dictionary<string, StackInfo>>("stacks");
        await Task.WhenAll(resume, summary, stacks);
        return new(await resume, await summary, await stacks);
    }

    private async Task<T> ReadAsync<T>(string name) where T : class =>
        await http.GetFromJsonAsync<T>($"/pages/{name}.json")
            ?? throw new JsonException($"Missing {name} data.");
}
