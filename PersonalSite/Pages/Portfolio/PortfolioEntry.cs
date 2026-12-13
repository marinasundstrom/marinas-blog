using PersonalSite.Pages.Resume.Graph;

namespace PersonalSite.Pages.Portfolio;

public record PortfolioEntry(GraphNode Project, GraphNode[] Skills, string? SampleTitle = null, string? Summary = null);
