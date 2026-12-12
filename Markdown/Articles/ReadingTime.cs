using ReadTimeEstimator.Implementations.Estimators;

namespace PersonalSite.Content.Articles;

public static class ReadingTime
{
    public static TimeSpan Estimate(string markdown) =>
        TimeSpan.FromMinutes(new MarkdownEstimator().ReadTimeInMinutes(markdown));
}
