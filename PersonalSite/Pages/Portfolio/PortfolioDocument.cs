using System.Text.Json;
using System.Text.Json.Serialization;

namespace PersonalSite.Pages.Portfolio;

public class PortfolioDocument
{
    [JsonPropertyName("projects")]
    public Project[] Projects { get; set; } = [];

    public static PortfolioDocument FromJson(string json) => JsonSerializer.Deserialize<PortfolioDocument>(json, new JsonSerializerOptions() {
        ReadCommentHandling = JsonCommentHandling.Skip
    })!;
}
