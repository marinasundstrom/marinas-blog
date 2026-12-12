namespace PersonalSite.Pages.Resume.Graph;

public sealed record CvStory(string Title, string[] Paragraphs, string Next);

public sealed record InteractiveCvData(
    ResumeData Resume,
    IReadOnlyDictionary<string, CvStory> Stories);
