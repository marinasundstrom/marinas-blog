namespace PersonalSite.Pages.Resume.Graph;

internal static class GraphArticleLabels
{
    public static string MarkerKind(GraphNode node) => node.Type switch
    {
        "experience" when node.EmployerOnly => "consulting-employment",
        "independent-project" when node.ProjectTypeLabel == "Educational project" => "educational-project",
        "independent-project" when node.OpenSource => "open-source",
        _ => node.Type
    };
    public static string PageKind(GraphNode node) => node.Type switch
    {
        "experience" when node.Employer is not null => "Client assignment",
        "experience" when node.EmployerOnly => "Consulting employment",
        "experience" => "Professional experience",
        "company" => "Company",
        "project" => "Work project",
        "independent-project" => "Independent project",
        "skill" => "Skill",
        "role" => "Professional role",
        _ => Kind(node.Type)
    };
    public static string Kind(string kind) => kind switch
    {
        "role" => "Professional roles",
        "skill" => "Skills",
        "experience" => "Professional experience",
        "company" => "Companies",
        "education" => "Education",
        "project" => "Work projects",
        "independent-project" => "Independent projects",
        "context" => "Work contexts",
        "industry" => "Industries",
        _ => kind
    };
    public static string Relationship(string type, bool outgoing) => type switch
    {
        "roleAssignment" => outgoing ? "Professional roles" : "Positions and projects",
        "roleSkill" => outgoing ? "Skills used in this role" : "Roles where I used this skill",
        "relatedRole" => outgoing ? "Related roles" : "Related roles",
        "story" => outgoing ? "Story about" : "Stories",
        "applied" => outgoing ? "Demonstrated skill" : "Demonstrated in",
        "influenced" => outgoing ? "Influenced" : "Influenced by",
        "clientCaseFor" => outgoing ? "Client case for" : "Client cases",
        "integratesWith" => outgoing ? "Integrates with" : "Integrates with",
        "forkedFrom" => outgoing ? "Forked from" : "Forks",
        "mergedBackInto" => outgoing ? "Merged back into" : "Merged forks",
        "partiallyMergedBackInto" => outgoing ? "Partially merged back into" : "Partial merges",
        "integratedInto" => outgoing ? "Integrated into" : "Incorporates",
        "rewriteOf" => outgoing ? "Rewrites parts of" : "Reworked in",
        "continued" => outgoing ? "Continued in" : "Continued from",
        "activity" => outgoing ? "Activity skills" : "Activities",
        "studied" => outgoing ? "Course skills" : "Studied in",
        "coursework" => outgoing ? "School projects" : "Education",
        "assessment" => outgoing ? "Hiring assessment for" : "Hiring assessments",
        "ledToRole" => outgoing ? "Led to position" : "Projects that led to this position",
        "origin" => outgoing ? "Started at" : "Projects started here",
        "contains" => outgoing ? "Contains project" : "Part of experience",
        "employment" => outgoing ? "Employment experience" : "Employer",
        "assignment" => outgoing ? "Client assignment" : "Client company",
        "consultancy" => outgoing ? "Consulting assignment" : "Consulting employer",
        "clientAssignment" => outgoing ? "Assignment during employment" : "Consulting employment",
        "context" => outgoing ? "Work context" : "Work in this context",
        "industry" => outgoing ? "Industry experience" : "Experience in industry",
        _ => type
    };
}
