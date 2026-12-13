using PersonalSite.Pages.Resume.Projects;

namespace PersonalSite.Pages.Portfolio;

public record PortfolioEntry(string Title, string ArticlePath, string? Description,
    ProjectScreenshot? Preview, string[] Skills);
