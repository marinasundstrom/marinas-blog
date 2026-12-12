using Microsoft.AspNetCore.Components.Routing;

namespace PersonalSite.Shared;

// The article index is also the homepage.
public sealed class ArticlesLink : NavLink
{
    protected override bool ShouldMatch(string currentUriAbsolute)
    {
        var path = new Uri(currentUriAbsolute).AbsolutePath;
        return base.ShouldMatch(currentUriAbsolute) ||
            path.Equals("/articles", StringComparison.OrdinalIgnoreCase) ||
            path.StartsWith("/articles/", StringComparison.OrdinalIgnoreCase) ||
            path.StartsWith("/topics/", StringComparison.OrdinalIgnoreCase);
    }
}
