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
    // Share in-flight and successful reads for this app session. A failed
    // request must remain retryable, including optional stories and samples.
    private Task<ResumeDocument>? documentTask;
    private Task<ResumeData>? resumeTask;
    private Task<Dictionary<string, WorkSample>>? samplesTask;
    private bool samplesAttached;
    private Task<Dictionary<string, CvStory>>? storiesTask;
    private Task<Dictionary<string, StackInfo>>? stacksTask;
    private Task<string>? summaryTask;

    private static Task<T> Reuse<T>(ref Task<T>? task, Func<Task<T>> load)
    {
        if (task is null || task.IsCanceled || task.IsFaulted) task = load();
        return task;
    }

    public Task<ResumeDocument> LoadDocumentAsync() =>
        Reuse(ref documentTask, () => ReadAsync<ResumeDocument>("resume"));

    public Task<ResumeData> LoadAsync() => Reuse(ref resumeTask, BuildResumeAsync);

    private async Task<ResumeData> BuildResumeAsync()
    {
        var document = LoadDocumentAsync();
        var skills = ReadAsync<Dictionary<string, Dictionary<string, SkillInfo>>>("skills");
        var contexts = ReadAsync<Dictionary<string, WorkContext>>("contexts");
        var roles = LoadRoleCatalogAsync();
        await Task.WhenAll(document, skills, contexts, roles);
        var resume = await document;
        resume.ContextCatalog = await contexts;
        resume.RoleCatalog = await roles;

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

    private async Task<Dictionary<string, ProfessionalRole>> LoadRoleCatalogAsync()
    {
        try
        {
            return await ReadAsync<Dictionary<string, ProfessionalRole>>("roles");
        }
        catch (HttpRequestException ex) when (ex.StatusCode == System.Net.HttpStatusCode.NotFound)
        {
            return [];
        }
    }

    internal async Task<ResumeData> LoadWithSamplesAsync()
    {
        var resume = LoadAsync();
        if (samplesAttached) return await resume;

        Dictionary<string, WorkSample> samples;
        try
        {
            samples = await Reuse(ref samplesTask, () => ReadAsync<Dictionary<string, WorkSample>>("work-samples"));
        }
        catch (Exception ex) when (ex is HttpRequestException or JsonException or OperationCanceledException)
        {
            logger.LogWarning(ex, "Work samples unavailable. Showing existing project links.");
            return await resume;
        }

        var data = await resume;
        if (samplesAttached) return data;
        data.Document.SampleCatalog = samples.Where(pair => ValidUrl(pair.Value.Url))
            .ToDictionary(pair => pair.Key, pair => pair.Value);

        data.Document.WorkSamples = data.Document.SampleCatalog.Values
            .SelectMany(sample => sample.Targets().Select(id => (id, sample)))
            .GroupBy(pair => pair.id)
            .ToDictionary(g => g.Key, g => g.Select(pair => pair.sample).DistinctBy(s => s.Url).ToArray());
        samplesAttached = true;
        return data;

        static bool ValidUrl(string value) =>
            Uri.TryCreate(value, UriKind.Absolute, out var url) && url.Scheme is "https" or "http";
    }

    public async Task<InteractiveCvData> LoadInteractiveAsync()
    {
        var resume = LoadWithSamplesAsync();
        var stories = await LoadStoriesAsync();
        return new(await resume, stories);
    }

    public async Task<Dictionary<string, CvStory>> LoadStoriesAsync()
    {
        try
        {
            return await Reuse(ref storiesTask, () => ReadAsync<Dictionary<string, CvStory>>("cv-stories"));
        }
        catch (Exception ex) when (ex is HttpRequestException or JsonException or OperationCanceledException)
        {
            logger.LogWarning(ex, "CV stories unavailable. Showing standard descriptions.");
            return [];
        }
    }

    public Task<string> LoadSummaryAsync() => Reuse(ref summaryTask, () => http.GetStringAsync("/pages/resume.md"));

    public async Task<ResumePageData> LoadPageAsync()
    {
        var resume = LoadWithSamplesAsync();
        var summary = LoadSummaryAsync();
        var stacks = Reuse(ref stacksTask, () => ReadAsync<Dictionary<string, StackInfo>>("stacks"));
        await Task.WhenAll(resume, summary, stacks);
        return new(await resume, await summary, await stacks);
    }

    private async Task<T> ReadAsync<T>(string name) where T : class =>
        await http.GetFromJsonAsync<T>($"/pages/{name}.json")
            ?? throw new JsonException($"Missing {name} data.");
}
