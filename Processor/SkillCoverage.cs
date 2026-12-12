using System.Text.Json;

internal static class SkillCoverage
{
    private sealed record Resume(Entry[] Experience, Entry[] Projects);
    private sealed record Entry(string Title, string? Company, string? StartDate,
        Dictionary<string, Skill>? Skills, Entry[]? Projects);
    private sealed record Skill(bool KeySkill, string? Description)
    {
        public bool HasNote => !string.IsNullOrWhiteSpace(Description);
    }

    private static IEnumerable<(string Label, Entry Entry)> Entries(Resume resume)
    {
        foreach (var role in resume.Experience)
        {
            var label = $"{role.Company} · {role.Title} ({role.StartDate})";
            yield return (label, role);
            foreach (var project in role.Projects ?? [])
                yield return ($"{label} / {project.Title}", project);
        }
        foreach (var project in resume.Projects)
            yield return ($"Standalone project · {project.Title}", project);
    }

    public static void Print(string path)
    {
        using var file = File.OpenRead(path);
        var resume = JsonSerializer.Deserialize<Resume>(file, JsonSerializerOptions.Web)
            ?? throw new InvalidDataException($"Missing resume in {path}");
        var entries = Entries(resume).ToArray();
        var skills = entries.SelectMany(item => item.Entry.Skills?.Values.AsEnumerable() ?? []).ToArray();
        var keySkills = skills.Where(skill => skill.KeySkill).ToArray();
        Console.WriteLine($"Skill uses with notes: {skills.Count(s => s.HasNote)}/{skills.Length}");
        Console.WriteLine($"Key skill uses with notes: {keySkills.Count(s => s.HasNote)}/{keySkills.Length}");

        foreach (var (label, entry) in entries)
        {
            if (entry.Skills is not { Count: > 0 } uses) continue;
            var missing = uses.Where(pair => !pair.Value.HasNote).ToArray();
            if (missing.Length == 0) continue;

            Console.WriteLine($"\n{label} — {uses.Count - missing.Length}/{uses.Count} with notes");
            foreach (var group in missing.GroupBy(pair => pair.Value.KeySkill).OrderByDescending(g => g.Key))
            {
                var category = group.Key ? "Missing key" : "Missing additional";
                Console.WriteLine($"  {category}: {string.Join(", ", group.Select(pair => pair.Key))}");
            }
        }
    }
}
