namespace PersonalSite.Pages.Resume.Graph;

public sealed record StoryPeriod(int Start, int? End = null);

public sealed record CvStory(
    string Title,
    string[] Paragraphs,
    string[]? Topics = null,
    string? Period = null,
    string? SortDate = null,
    string[]? Experiences = null,
    string[]? Projects = null,
    string[]? Skills = null,
    string? Next = null,
    StoryPeriod[]? TimelinePeriods = null);

public sealed record InteractiveCvData(
    ResumeData Resume,
    IReadOnlyDictionary<string, CvStory> Stories);
