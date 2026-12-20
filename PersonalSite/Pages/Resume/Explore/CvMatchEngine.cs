using System.Text.RegularExpressions;
using PersonalSite.Pages.Resume.Graph;

namespace PersonalSite.Pages.Resume.Explore;

internal sealed record MatchRequest(string Input, bool ProfessionalOnly = false,
    IReadOnlyDictionary<string, int>? Minimums = null, bool RequireTogether = false, string? Role = null);

internal enum MatchStatus { Documented, NoAssessment, BelowMinimum, NoExample, OutsideScope }

internal sealed record RequirementResult(string Term, GraphNode? Skill, int Minimum,
    MatchStatus Status, CvMatch[] Examples);

internal sealed record SelectionCoverage(int Covered, string[] Available, RequirementResult[] Unavailable,
    CvMatch? Suggestion);

internal sealed record MatchReport(string[] Terms, string[] Filters, RequirementResult[] Requirements,
    CvMatch[] Matches, MatchedSample[] Samples)
{
    public AssignmentGroup[]? AssignmentGroups { get; init; }
    public (string Skill, int Count)[] AssignmentSkills { get; init; } = [];
    public CvMatch[] Selectable { get; init; } = Matches;
    public int Covered => Requirements.Count(r => r.Status == MatchStatus.Documented);
    public int Together => Matches.Count(m => m.ByTerm.Count == Terms.Length);

    public SelectionCoverage AssessSelection(IReadOnlySet<string> selection)
    {
        var available = Requirements
            .Where(r => r.Examples.Length > 0 && !r.Examples.Any(m => selection.Contains(m.Entry.Node.Id)))
            .Select(r => r.Term).ToArray();
        var unavailable = Requirements.Where(r => r.Examples.Length == 0).ToArray();
        // MaxBy keeps the report's ranking when two entries close the same number of gaps.
        var suggestion = available.Length == 0 ? null
            : Matches.MaxBy(m => available.Count(m.ByTerm.ContainsKey));
        return new(Covered - available.Length, available, unavailable, suggestion);
    }
}

internal sealed record AssignmentGroup(CvMatch Position, CvMatch[] Projects);

internal sealed record CvMatch(CvEntry Entry, Dictionary<string, Evidence[]> ByTerm)
{
    public IEnumerable<Evidence> Evidence => ByTerm.Values.SelectMany(items => items).Distinct();
}

internal sealed record MatchedSample(WorkSample Sample, string[] Skills, CvEntry? Project);

internal sealed class CvMatchEngine(CvSearch index)
{
    public MatchReport Search(string input, string? roleFilter, IReadOnlyList<string> contexts, bool professionalOnly, string? assignmentSkill = null)
    {
        var interests = index.Parse(input);
        var terms = index.Parse(string.Join(", ", interests.Concat(contexts).Append(roleFilter ?? "")));
        var criteria = interests.Select(term => (term, skill: index.Skill(term), pattern: TermPattern(term))).ToArray();
        var results = new List<CvMatch>();
        foreach (var (entry, scopedFields) in index.Scope(roleFilter))
        {
            if (professionalOnly && !entry.Professional) continue;
            var filters = scopedFields.Where(f => (f.IsContext && contexts.Contains(f.Label)) ||
                (f.IsRole && f.Label == roleFilter)).ToArray();
            if (filters.Length != contexts.Count + (roleFilter == null ? 0 : 1)) continue;
            var found = new Dictionary<string, Evidence[]>(StringComparer.OrdinalIgnoreCase);
            foreach (var (term, skill, pattern) in criteria)
            {
                var fields = entry.Fields.Where(f => f.Matches(pattern) ||
                    (skill != null && f.IsSkill && index.Demonstrates(skill, f.Label))).ToArray();
                if (fields.Length == 0)
                {
                    var note = entry.Fields.Select(f => f.Note).Prepend(entry.Node.Description)
                        .Concat((entry.Node.Article?.Achievements ?? []).Select(a => a.Title + " · " + a.Description))
                        .Concat(entry.Node.Article?.LongDescription?.Split('\n', StringSplitOptions.RemoveEmptyEntries) ?? [])
                        .FirstOrDefault(text => text != null && pattern.IsMatch(text));
                    if (note != null) fields = [new Evidence(term, note)];
                }
                if (fields.Length > 0) found[term] = fields;
            }
            if (interests.Length > 0 && found.Count == 0) continue;

            foreach (var filter in filters) found[filter.Label] = [filter];
            if (found.Count > 0)
                results.Add(new(entry, found));
        }
        (string Skill, int Count)[] assignmentSkills = [];
        if (roleFilter == "Consultant")
        {
            var skillsByEntry = results.Where(hit => index.ConsultantAssignments.ContainsKey(hit.Entry.ContextId))
                .ToDictionary(hit => hit.Entry.Node.Id, hit => hit.Entry.Fields
                    .SelectMany(field => field.IsSkill ? new[] { field.Label } : field.RoleSkills ?? [])
                    .ToHashSet(StringComparer.OrdinalIgnoreCase));
            assignmentSkills = results.Where(hit => skillsByEntry.ContainsKey(hit.Entry.Node.Id))
                .SelectMany(hit => skillsByEntry[hit.Entry.Node.Id].Select(skill => (skill, hit.Entry.ContextId)))
                .Distinct().GroupBy(pair => pair.skill)
                .Select(group => (Skill: group.Key, Count: group.Count()))
                .OrderByDescending(item => item.Count).ThenBy(item => item.Skill, StringComparer.OrdinalIgnoreCase).ToArray();
            if (assignmentSkill != null)
            {
                results.RemoveAll(hit => !skillsByEntry.TryGetValue(hit.Entry.Node.Id, out var skills) || !skills.Contains(assignmentSkill));
                foreach (var hit in results)
                    hit.ByTerm[assignmentSkill] = hit.Entry.Fields.Where(field => field.IsSkill && field.Label == assignmentSkill).ToArray();
                terms = terms.Append(assignmentSkill).Distinct(StringComparer.OrdinalIgnoreCase).ToArray();
            }
        }
        var ranked = Rank(results, discovery: true);
        var samples = FindSamples(ranked, assignmentSkill != null || criteria.Any(c => c.skill != null), professionalOnly || contexts.Count > 0 || roleFilter != null, includeLinked: true)
            .OrderByDescending(sample => sample.Skills.Length).ToArray();
        return GroupConsultantAssignments(new(terms, contexts.ToArray(), [], ranked, samples) { AssignmentSkills = assignmentSkills }, roleFilter);
    }

    private static Regex TermPattern(string term) => new(@"(?<![\p{L}\d])" + Regex.Escape(term) +
        @"(?![\p{L}\d+#])", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant);

    public MatchReport Evaluate(MatchRequest request)
    {
        var terms = index.Parse(string.Join(", ", request.Role, request.Input));
        var filters = terms.Where(term => index.Context(term) != null).ToArray();
        var criteria = terms.Except(filters).Select(term =>
        {
            var skill = index.Skill(term);
            var pattern = TermPattern(term);
            return (term, skill, role: index.Role(term), pattern, minimum: request.Minimums?.GetValueOrDefault(term) ?? 0);
        }).ToArray();
        var requireTogether = request.RequireTogether && criteria.Length > 1;
        var roleTerms = criteria.Where(c => c.role != null).Select(c => c.role!.Label).ToHashSet();
        var scoped = roleTerms.Count > 0 || filters.Length > 0 || request.ProfessionalOnly || requireTogether;
        var results = new List<CvMatch>();
        foreach (var (entry, scopedFields) in index.Scope(request.Role))
        {
            if (request.ProfessionalOnly && !entry.Professional) continue;
            var found = new Dictionary<string, Evidence[]>();
            // All contexts must apply to the same entry as the requested evidence.
            foreach (var filter in filters)
            {
                var field = scopedFields.FirstOrDefault(f => f.IsContext && f.Label == index.Context(filter)!.Label);
                if (field != null) found.Add(filter, [field]);
            }
            if (found.Count != filters.Length) continue;

            var matchingRoles = scopedFields.Where(f => f.IsRole && roleTerms.Contains(f.Label)).ToArray();
            if (roleTerms.Count > 0 && matchingRoles.Length == 0) continue;
            if (request.Role is not null && !matchingRoles.Any(f => f.Label == request.Role)) continue;
            var roleSkills = matchingRoles.SelectMany(f => f.RoleSkills ?? []).ToHashSet();

            foreach (var (term, skill, role, pattern, minimum) in criteria)
            {
                if ((skill?.Level ?? 0) < minimum) continue;
                // A related product or project title cannot establish a named skill's proficiency.
                var fields = role is not null
                    ? scopedFields.Where(f => f.IsRole && f.Label == role.Label).ToArray()
                    : skill is null
                    ? entry.Fields.Where(f => !f.IsContext && !f.IsRole && f.Matches(pattern)).ToArray()
                    : entry.Fields.Where(f => f.IsSkill && (matchingRoles.Length == 0 || (request.Role == "Consultant" && index.ConsultantAssignments.ContainsKey(entry.ContextId)) || roleSkills.Contains(f.Label)) && index.Demonstrates(skill, f.Label))
                        .OrderByDescending(f => f.Label == skill.Label).ToArray();
                if (fields.Length > 0) found.Add(term, fields);
            }
            if (roleTerms.Count > 0 && criteria.Any(c => c.role == null) &&
                !criteria.Any(c => c.role == null && found.ContainsKey(c.term))) continue;
            if (requireTogether && found.Count != terms.Length) continue;
            if (found.Count > filters.Length || (filters.Length > 0 && criteria.Length == 0))
                results.Add(new(entry, found));
        }
        var ranked = Rank(results);
        var requirements = criteria.Select(c =>
        {
            var examples = ranked.Where(m => m.ByTerm.ContainsKey(c.term)).ToArray();
            var status = examples.Length > 0 ? MatchStatus.Documented
                : c.minimum > 0 && c.skill?.Level is null or 0 ? MatchStatus.NoAssessment
                : c.skill?.Level < c.minimum ? MatchStatus.BelowMinimum
                : scoped ? MatchStatus.OutsideScope : MatchStatus.NoExample;
            return new RequirementResult(c.term, c.skill, c.minimum, status, examples);
        }).ToArray();
        var samples = FindSamples(ranked, criteria.Any(c => c.skill != null), scoped)
            .OrderByDescending(s => s.Skills.Length).ToArray();
        return GroupConsultantAssignments(new(terms, filters, requirements, ranked, samples), request.Role);
    }

    private MatchReport GroupConsultantAssignments(MatchReport report, string? role)
    {
        if (role != "Consultant") return report;
        var groups = report.Matches.GroupBy(hit => index.ConsultantAssignments.ContainsKey(hit.Entry.ContextId)
            ? hit.Entry.ContextId : hit.Entry.Node.Id).Select(group =>
        {
            // A project-only skill match still needs a selectable assignment heading.
            var position = group.FirstOrDefault(hit => hit.Entry.Node.Id == group.Key)
                ?? new CvMatch(index.ConsultantAssignments[group.Key], new());
            return new AssignmentGroup(position, group.Where(hit => hit.Entry.Node.Id != group.Key).ToArray());
        }).ToArray();
        return report with { AssignmentGroups = groups,
            Selectable = groups.SelectMany(group => group.Projects.Prepend(group.Position)).ToArray() };
    }

    // A stable order also breaks ties when choosing examples for the short CV.
    private static CvMatch[] Rank(IEnumerable<CvMatch> results, bool discovery = false) => results.OrderByDescending(m => m.ByTerm.Count)
            .ThenByDescending(m => discovery ? m.ByTerm.Values.Count(fields => fields.Any(f => f.IsRole || f.IsSkill || f.IsContext)) : 0)
            .ThenBy(m => m.Entry.Node.EmployerOnly)
            .ThenByDescending(m => m.Entry.Professional)
            .ThenByDescending(m => m.Evidence.Any(e => e.IsSkill && !string.IsNullOrWhiteSpace(e.Note)))
            .ThenByDescending(m => m.Evidence.Any(e => e.KeySkill))
            .ThenByDescending(m => m.Entry.Current)
            .ThenByDescending(m => m.Entry.LastDate, StringComparer.Ordinal)
            .ThenBy(m => m.Entry.Node.Id, StringComparer.Ordinal).ToArray();

    private IEnumerable<MatchedSample> FindSamples(CvMatch[] matches, bool skillSearch, bool filtered, bool includeLinked = false)
    {
        if (matches.Length == 0) yield break;
        var byId = matches.ToDictionary(m => m.Entry.Node.Id);
        foreach (var sample in index.Samples.DistinctBy(s => s.Url))
        {
            // Only explicit sample tags can substantiate a skill. Use the filtered
            // evidence so specializations and minimum levels follow the report.
            var linked = sample.Targets().Where(byId.ContainsKey).Select(id => byId[id]).ToArray();
            if (linked.Length == 0 && (filtered || sample.Projects is { Length: > 0 } || !skillSearch)) continue;
            var evidence = linked.Length > 0 ? linked : matches;
            var skills = evidence.SelectMany(m => m.Evidence).Where(e => e.IsSkill)
                .Select(e => e.Label).Intersect(sample.Skills ?? [], StringComparer.OrdinalIgnoreCase).ToArray();
            if (skillSearch && skills.Length == 0 && !(includeLinked && linked.Length > 0)) continue;
            yield return new(sample, skills, linked.FirstOrDefault()?.Entry);
        }
    }

    // Cover distinct interests before filling the short CV with further examples.
    public static CvMatch[] SelectExamples(CvMatch[] matches, int limit)
    {
        var selected = new List<CvMatch>();
        var covered = new HashSet<string>();
        var contexts = new HashSet<string>();
        // Keep employer summaries and related projects available for manual selection.
        while (selected.Count < limit)
        {
            var next = matches.Except(selected)
                .Where(m => m.ByTerm.Keys.Any(term => !covered.Contains(term)) ||
                    (!m.Entry.Node.EmployerOnly && !contexts.Contains(m.Entry.ContextId)))
                .OrderByDescending(m => m.ByTerm.Keys.Count(term => !covered.Contains(term)))
                .ThenBy(m => m.Entry.Node.EmployerOnly)
                .ThenBy(m => contexts.Contains(m.Entry.ContextId))
                .FirstOrDefault();
            if (next is null) break;
            covered.UnionWith(next.ByTerm.Keys);
            contexts.Add(next.Entry.ContextId);
            selected.Add(next);
        }
        return selected.ToArray();
    }
}
