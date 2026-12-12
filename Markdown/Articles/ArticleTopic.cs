namespace PersonalSite.Content.Articles;

public sealed record ArticleTopic(string Name, string Slug, string Description, params string[] Aliases)
{
    public static readonly ArticleTopic[] All =
    [
        new(".NET", "dotnet", "Building applications with C#, the .NET runtime and its libraries."),
        new("Programming languages", "programming-languages", "Language design, type systems and the trade-offs behind everyday syntax."),
        new("Web development", "web-development", "Building for the browser and the server with Blazor, WebAssembly and ASP.NET Core.", "Web"),
        new("Software architecture", "software-architecture", "How design decisions shape the structure and evolution of applications."),
        new("Distributed systems", "distributed-systems", "Messaging, deployment and the challenges of running software across multiple services.", "Distributed applications", "Distributed apps"),
        new("AI and development", "ai-and-development", "How AI tools change the way developers and teams work.", "AI", "AI assisted development"),
        new("Software engineering", "software-engineering", "The people, practices and decisions behind building software.", "Software development", "Programming"),
        new("Projects", "projects", "A closer look at software I’ve built and the problems it solves."),
        new("Career and personal experiences", "career-and-personal-experiences", "Stories from my working life and how I learned to program.", "Personal", "Work experience")
    ];

    public static ArticleTopic? Find(string value) => All.FirstOrDefault(topic =>
        topic.Name.Equals(value, StringComparison.OrdinalIgnoreCase) ||
        topic.Slug.Equals(value, StringComparison.OrdinalIgnoreCase) ||
        topic.Aliases.Contains(value, StringComparer.OrdinalIgnoreCase));

    public static string[] Resolve(string[]? names) => (names ?? [])
        .Select(name => Find(name.Trim())?.Name ?? throw new InvalidDataException($"Unknown article topic '{name}'."))
        .Distinct().ToArray();
}
