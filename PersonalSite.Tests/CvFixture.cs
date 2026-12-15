using PersonalSite.Pages.Resume;
using PersonalSite.Pages.Resume.Graph;
using PersonalSite.Pages.Resume.Projects;
using PersonalSite.Pages.Resume.Skills;

namespace PersonalSite.Tests;

internal static class CvFixture
{
    internal static ResumeData Create()
    {
        var document = new ResumeDocument
        {
            Education = [],
            Experience = [
                new()
                {
                    Title = "Developer", Company = "Client", Consultant = true, For = "Agency",
                    StartDate = new(2022, 1, 1), EndDate = new(2022, 9, 1),
                    Contexts = { ["Small team"] = new() },
                    Projects = [
                        new()
                        {
                            Id = "app", Title = "Store", Contexts = { ["Commerce"] = new() },
                            Skills = { ["Android"] = new() { KeySkill = true, Description = "Built checkout." } }
                        },
                        new() { Title = "API", Skills = { ["Backend"] = new() } }
                    ]
                },
                new()
                {
                    Title = "Consultant", Company = "Agency", EmployerOnly = true,
                    StartDate = new(2021, 1, 1), EndDate = new(2023, 1, 1)
                }
            ],
            Projects = [
                new() { Id = "demo", Title = "Demo", Type = ExperienceProjectType.Exploration,
                    Current = true, Skills = { ["Android"] = new(), ["Cloud"] = new() } }
            ],
            ContextCatalog = { ["Commerce"] = new("Domain", "Shopping"), ["Small team"] = new("Team", "Small") }
        };
        var workId = CompetencyGraphBuilder.WorkProjectId(document.Experience[0], document.Experience[0].Projects[0]);
        document.SampleCatalog = new()
        {
            ["store"] = new("Store", WorkSampleType.Article, "https://example.org/store", Projects: [workId], Skills: ["Android"]),
            ["demo"] = new("Demo", WorkSampleType.TechnicalVideo, "https://example.org/demo", Projects: ["demo"], Skills: ["Cloud"]),
            ["other"] = new("Other", WorkSampleType.Article, "https://example.org/other", Skills: ["Android"])
        };
        return new(document, new()
        {
            ["Engineering"] = new()
            {
                ["Development"] = new() { Level = 4, Aliases = ["Dev"] },
                ["Mobile"] = new() { RelatedSkills = new() { ["Development"] = new() { Type = SkillRelationshipType.SpecializationOf } } },
                ["Android"] = new() { Level = 3, RelatedSkills = new()
                    {
                        ["Mobile"] = new() { Type = SkillRelationshipType.SpecializationOf },
                        ["Backend"] = new() { Type = SkillRelationshipType.Related }
                    }
                },
                ["Backend"] = new(),
                ["Cloud"] = new()
            }
        });
    }
}
