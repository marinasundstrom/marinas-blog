namespace PersonalSite.Pages.Resume.Graph;

public sealed record CvStory(string Title, CvStorySection[] Sections, string? Next = null);

public sealed record CvStorySection(string Heading, string[] Paragraphs);

public sealed record InteractiveCvData(
    ResumeData Resume,
    IReadOnlyDictionary<string, CvStory> Stories);
