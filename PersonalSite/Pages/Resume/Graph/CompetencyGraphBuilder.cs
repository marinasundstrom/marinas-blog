using PersonalSite.Pages.Resume.Experiences;
using PersonalSite.Pages.Resume.Projects;
using PersonalSite.Pages.Resume.Skills;

namespace PersonalSite.Pages.Resume.Graph;

public static class CompetencyGraphBuilder
{
    internal static string ExperienceId(Experience role) =>
        $"experience:{role.Company}:{role.StartDate:yyyy-MM-dd}:{role.Title}";

    internal static string WorkProjectId(Experience role, ExperienceProject project)
    {
        // Legacy project IDs use the source position, independent of display order.
        var suffix = project.Id ?? $"{Array.IndexOf(role.Projects, project)}:{project.Title}";
        return $"{ExperienceId(role)}:project:{suffix}";
    }

    internal static string CompanyId(string name) => $"company:{name.Trim().ToUpperInvariant()}";
    internal static string IndustryId(string name) => $"industry:{name}";
    internal static string SkillId(string name) => $"skill:{name}";
    internal static string ContextId(string name) => $"context:{name}";

    internal static string EducationId(string id) => $"education:{id}";

    internal static string StandaloneProjectId(ExperienceProject project) =>
        $"independent:{project.Id ?? project.Title}";

    public static CompetencyGraph Build(
        ResumeDocument resume,
        IDictionary<string, Dictionary<string, SkillInfo>> skillAreas)
    {
        var nodes = new Dictionary<string, GraphNode>(
            StringComparer.OrdinalIgnoreCase);

        var edges = new List<GraphEdge>();
        var relationships = Enum.GetValues<SkillRelationshipType>()
            .ToDictionary(type => type.ToString(), type => type.Labels());

        var edgeKeys = new HashSet<string>(
            StringComparer.OrdinalIgnoreCase);

        var evidence = new SkillEvidenceResolver(skillAreas.Values.SelectMany(area => area));
        var skillIds = new Dictionary<string, string>(
            StringComparer.OrdinalIgnoreCase);

        void AddNode(GraphNode node)
        {
            nodes.TryAdd(node.Id, node);
        }

        void AddEdge(
            string source,
            string target,
            string type,
            bool keySkill = false,
            string? description = null,
            SkillRelationshipType? relationshipType = null,
            int? year = null,
            RoleAssignment? assignment = null)
        {
            if (!nodes.TryGetValue(source, out var sourceNode) ||
                !nodes.TryGetValue(target, out var targetNode))
                return;

            // Consumers use exact IDs even when authored references differ in case.
            source = sourceNode.Id;
            target = targetNode.Id;
            if (source == target)
                return;

            var relationshipKey = relationshipType?.ToString();
            var symmetric = type is "integratesWith" or "relatedRole" ||
                (relationshipKey is not null && !relationships[relationshipKey].Directional);

            var endpoints = symmetric
                ? string.Join("|", new[] { source, target }
                    .OrderBy(x => x, StringComparer.OrdinalIgnoreCase))
                : $"{source}|{target}";

            var key = $"{endpoints}|{type}|{relationshipType}";

            if (!edgeKeys.Add(key))
                return;

            edges.Add(new GraphEdge(
                source, target, type, keySkill, description, relationshipKey, year, assignment));
        }

        foreach (var (key, role) in resume.RoleCatalog)
            AddNode(new GraphNode($"role:{key}", role.Name, "role", Description: role.Description, RoleAliases: role.Aliases,
                Article: role.LongDescription is null ? null : new ArticleDetails(LongDescription: role.LongDescription)));

        foreach (var (key, role) in resume.RoleCatalog)
        foreach (var related in role.RelatedRoles ?? [])
            AddEdge($"role:{key}", $"role:{related}", "relatedRole");

        void AddRoleAssignments(string owner, Dictionary<string, RoleAssignment> assignments,
            Dictionary<string, ExperienceSkill> applications)
        {
            foreach (var (key, assignment) in assignments)
            {
                var roleId = $"role:{key}";
                if (!nodes.ContainsKey(roleId)) continue;
                // Only an explicitly attributed skill with evidence in this context belongs to the role.
                var skills = assignment.Performed == true
                    ? (assignment.Skills ?? []).Where(applications.ContainsKey).Distinct().ToArray()
                    : [];
                AddEdge(owner, roleId, "roleAssignment", assignment: assignment with { Skills = skills });
                foreach (var skill in skills)
                    AddEdge(roleId, SkillId(skill), "roleSkill");
            }
        }

        // Create all canonical skill nodes first.

        foreach (var (category, skills) in skillAreas)
        {
            foreach (var (name, skill) in skills)
            {
                var id = SkillId(name);

                skillIds.Add(name, id);

                AddNode(new GraphNode(
                    Id: id,
                    Label: name,
                    Type: "skill",
                    Category: category,
                    Description: skill.Description,
                    Summary: skill.Summary,
                    Level: skill.Level,
                    ProficiencyLabel: skill.ProficiencyLabel(),
                    Article: new ArticleDetails(ExperienceSummary: skill.ExperienceSummary, Reference: skill.Link,
                        SkillAliases: skill.Aliases,
                        SpecializationPaths: evidence.SpecializationPaths(name)?
                            .Select(path => path.Select(SkillId).ToArray()).ToArray(),
                        SpecializationHint: evidence.SpecializationHint(name),
                        Specializations: evidence.Specializations(name).Select(SkillId).ToArray())
                ));
            }
        }

        // Create semantic skill relationships.

        foreach (var skills in skillAreas.Values)
        {
            foreach (var (name, skill) in skills)
            {
                foreach (var (related, relationship) in skill.RelatedSkills ?? [])
                {
                    if (skillIds.TryGetValue(related, out var target))
                    {
                        AddEdge(
                            skillIds[name], target, "related",
                            description: relationship.Description,
                            relationshipType: relationship.Type);
                    }
                }
            }
        }

        void AddSkillApplications(
            string source,
            Dictionary<string, ExperienceSkill> applications)
        {
            foreach (var (name, application) in applications)
            {
                // A role can document a skill before it has a catalogue entry.
                if (!skillIds.TryGetValue(name, out var target))
                {
                    target = SkillId(name);
                    skillIds.Add(name, target);
                    AddNode(new GraphNode(target, name, "skill"));
                }

                AddEdge(
                    source,
                    target,
                    "applied",
                    application.KeySkill,
                    application.Description
                );
            }
        }

        void AddContexts(string source, Dictionary<string, Contexts.ContextUse> contexts)
        {
            foreach (var (name, use) in contexts)
            {
                var definition = resume.ContextCatalog[name];
                var id = ContextId(name);
                AddNode(new GraphNode(id, name, "context", definition.Category, definition.Description));
                AddEdge(source, id, "context", description: use.Comment);
            }
        }

        var awards = resume.Awards.SelectMany(award => award.Nodes.Select(node => (node, award)))
            .ToLookup(pair => pair.node, pair => pair.award);

        var projects = new List<(string Id, ExperienceProject Project, string? Start)>();

        void AddProject(
            ExperienceProject project,
            string id,
            string? parentId = null,
            DateTime? roleStart = null,
            StandaloneEntry? standalone = null)
        {
            AddNode(new GraphNode(
                Id: id,
                Label: project.Title,
                Logo: project.Logo,
                Screenshots: project.Screenshots,
                Type: parentId is null
                    ? "independent-project"
                    : "project",
                Category: project.Subtitle,
                Description: project.Description,
                Period: standalone?.Period ?? project.FormatPeriod(),
                Current: project.Current,
                LastDate: project.EndDate ?? project.StartDate,
                ProjectTypeLabel: standalone?.Parent is null ? project.Type.Label() : "Sub-project",
                BusinessArea: project.BusinessArea,
                OpenSource: project.OpenSource,
                Link: project.Link,
                LinkTitle: project.LinkTitle,
                Repository: project.Repository,
                RepositorySkills: project.RepositorySkills,
                Indexable: project.Indexable,
                Article: new ArticleDetails(Achievements: project.Achievements, Activities: project.Activities,
                    LongDescription: project.LongDescription,
                    Awards: awards[id].ToArray(), HighlightedRelationships: project.HighlightedRelationships)
            ));

            projects.Add((id, project, project.StartDate ?? roleStart?.ToString("yyyy-MM-dd")));
            if (parentId is not null)
                AddEdge(parentId, id, "contains");

            AddContexts(id, project.Contexts);
            AddSkillApplications(id, project.Skills);
            AddRoleAssignments(id, project.RoleAssignments, project.Skills);
        }

        // Canonical company nodes, shared by employment and client assignments.
        string AddCompany(string name)
        {
            var companyId = CompanyId(name);
            if (!nodes.ContainsKey(companyId))
            {
                var roles = resume.Experience.Where(role => CompanyId(role.Company) == companyId);
                var logo = roles.Select(role => role.CompanyLogo).FirstOrDefault(value => !string.IsNullOrWhiteSpace(value));
                var website = roles.Select(role => role.Link).FirstOrDefault(value => !string.IsNullOrWhiteSpace(value));
                var profile = resume.CompanyProfiles.GetValueOrDefault(name.Trim());
                AddNode(new GraphNode(companyId, name.Trim(), "company", Logo: logo,
                    Description: profile?.Description,
                    Article: website is null ? null : new ArticleDetails(
                        Reference: new LinkInfo { Title = profile?.WebsiteTitle ?? "Company website", Href = website })));
            }
            return companyId;
        }

        // Professional experience and associated projects.

        foreach (var experience in resume.Experience)
        {
            var id = ExperienceId(experience);

            var companyId = AddCompany(experience.Company);
            var employer = experience.Consultant ? experience.For : null;

            AddNode(new GraphNode(
                Id: id,
                Label: experience.Title,
                Type: "experience",
                Category: experience.EmploymentType,
                Description: experience.Description,
                Period: $"{experience.StartDate:yyyy-MM} – " +
                    (experience.Current
                        ? "Present"
                        : experience.EndDate?.ToString("yyyy-MM") ?? ""),
                Current: experience.Current,
                LastDate: (experience.EndDate ?? experience.StartDate).ToString("yyyy-MM"),
                Company: experience.Company,
                CompanyId: companyId,
                Employer: employer,
                EmployerId: string.IsNullOrWhiteSpace(employer) ? null : CompanyId(employer),
                EmployerOnly: experience.EmployerOnly,
                Article: new ArticleDetails(
                    LongDescription: experience.LongDescription,
                    Achievements: experience.Achievements,
                    Awards: awards[id].ToArray(),
                    Activities: experience.Activities,
                    Location: experience.Location,
                    WorkArrangement: experience.WorkArrangement,
                    LanguageSummary: experience.LanguageSummary,
                    DepartureNote: experience.DepartureNote,
                    HiringNote: experience.HiringNote,
                    Reference: string.IsNullOrWhiteSpace(experience.Link) ? null
                        : new LinkInfo { Title = "Company website", Href = experience.Link })
            ));

            AddEdge(companyId, id, experience.Consultant ? "assignment" : "employment");
            if (!string.IsNullOrWhiteSpace(employer))
                AddEdge(AddCompany(employer), id, "consultancy");

            AddContexts(id, experience.Contexts);
            AddSkillApplications(id, experience.Skills);
            AddRoleAssignments(id, experience.RoleAssignments, experience.Skills);

            foreach (var project in experience.Projects)
                AddProject(project, WorkProjectId(experience, project), id, experience.StartDate);

            foreach (var industry in experience.Industries)
            {
                var industryId = IndustryId(industry);

                AddNode(new GraphNode(
                    Id: industryId,
                    Label: industry,
                    Type: "industry"
                ));

                AddEdge(id, industryId, "industry");
            }
        }

        // A consulting company can employ me more than once. Link the assignment
        // only when one employment covers its dates, regardless of input order.
        var employments = resume.Experience.Where(role => role.EmployerOnly && !role.Consultant)
            .ToLookup(role => CompanyId(role.Company));
        foreach (var assignment in resume.Experience.Where(role => role.Consultant))
        {
            if (string.IsNullOrWhiteSpace(assignment.For)) continue;
            var matches = employments[CompanyId(assignment.For)]
                .Where(role => role.StartDate <= assignment.StartDate &&
                    (role.EndDate ?? DateTime.MaxValue) >= (assignment.EndDate ?? DateTime.MaxValue))
                .Take(2).ToArray();
            if (matches.Length == 1)
                AddEdge(ExperienceId(matches[0]), ExperienceId(assignment), "clientAssignment");
        }

        foreach (var study in resume.Education)
        {
            AddNode(new GraphNode(
                Id: EducationId(study.Id),
                Label: study.School,
                Logo: study.Logo,
                Type: "education",
                Category: study.FieldOfStudy,
                Description: study.Description,
                Period: $"{study.StartDate:yyyy-MM} – {study.EndDate?.ToString("yyyy-MM") ?? "Present"}",
                Current: study.EndDate is null,
                Article: new ArticleDetails(
                    Location: study.Location,
                    Courses: study.Courses,
                    Awards: awards[EducationId(study.Id)].ToArray(),
                    Activities: study.Activities,
                    RelatedActivities: resume.RelatedActivities(study.Id).ToArray(),
                    Reference: string.IsNullOrWhiteSpace(study.Link) ? null
                        : new LinkInfo { Title = "School website", Href = study.Link })
            ));

            foreach (var name in study.Courses.SelectMany(course => course.Skills ?? []).Distinct())
                if (skillIds.TryGetValue(name, out var skillId))
                    AddEdge(EducationId(study.Id), skillId, "studied");
        }

        // Standalone projects (retain legacy IDs and node type).

        foreach (var entry in resume.StandaloneEntries())
        {
            var (project, parent) = entry;
            var id = StandaloneProjectId(project);
            AddProject(project, id, standalone: entry);
            if (parent is not null)
                AddEdge(StandaloneProjectId(parent), id, "contains");
            if (!string.IsNullOrWhiteSpace(project.OriginCompany))
                AddEdge(id, AddCompany(project.OriginCompany), "origin", description: project.OriginReason);
            if (project.AssessmentFor is { } assessment)
            {
                if (assessment.Experience is { } roleId)
                    AddEdge(id, roleId, "assessment", description: assessment.Comment);
                else if (assessment.Company is { } company)
                    AddEdge(id, AddCompany(company), "assessment", description: assessment.Comment);
            }
        }

        // Keep each role's dates, skills and notes on its own project.
        foreach (var (id, project, _) in projects)
        {
            if (project.EducationId is { } educationId)
                AddEdge(EducationId(educationId), id, "coursework", description: project.CourseworkReason);
            foreach (var (roleId, comment) in project.LedToRole)
                AddEdge(id, roleId, "ledToRole", description: comment);
            foreach (var (source, note) in project.InfluencedBy)
                AddEdge(source, id, "influenced", description: note);
            if (project.ClientCaseFor is { } platformId)
                AddEdge(id, platformId, "clientCaseFor", description: project.ClientCaseReason);
            foreach (var (otherId, note) in project.IntegratesWith)
                AddEdge(id, otherId, "integratesWith", description: note);
            if (project.ForkedFrom is { } sourceProject)
                AddEdge(id, sourceProject, "forkedFrom", description: project.ForkReason, year: project.ForkYear);
            int? MergeYear(string destination) =>
                project.MergeYears.TryGetValue(destination, out var year) ? year : null;

            foreach (var (target, note) in project.PartiallyMergedBackInto)
                AddEdge(id, target, "partiallyMergedBackInto", description: note, year: MergeYear(target));
            foreach (var (target, note) in project.IntegratedInto)
            {
                var relationship = string.Equals(target, project.ForkedFrom, StringComparison.OrdinalIgnoreCase)
                    ? "mergedBackInto"
                    : "integratedInto";
                AddEdge(id, target, relationship, description: note, year: MergeYear(target));
            }
            if (project.RewriteOf is { } original)
                AddEdge(id, original, "rewriteOf", description: project.RewriteReason);
        }

        var products = projects.Where(p => !string.IsNullOrWhiteSpace(p.Project.ProductId))
            .GroupBy(p => p.Project.ProductId);
        foreach (var product in products)
        {
            string? previous = null;
            foreach (var entry in product.OrderBy(p => p.Start, StringComparer.Ordinal))
            {
                if (previous is not null)
                    AddEdge(previous, entry.Id, "continued");
                previous = entry.Id;
            }
        }

        // A workshop can support a skill without making it part of the role's regular work.
        foreach (var node in nodes.Values)
        foreach (var activity in (node.Article?.Activities ?? []).Concat(
            (node.Article?.RelatedActivities ?? []).SelectMany(group => group.Activities)))
        foreach (var name in activity.Skills ?? [])
            if (skillIds.TryGetValue(name, out var skillId))
                AddEdge(node.Id, skillId, "activity");

        return new CompetencyGraph(
            nodes.Values.ToArray(),
            edges,
            relationships,
            resume.CompanyAliases,
            resume.ExperiencesInCareerOrder().Select(ExperienceId).ToArray()
        );
    }
}
