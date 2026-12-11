using System.Collections.Generic;

namespace PersonalSite.Models;

public record CompetencyGraph(
    IReadOnlyList<GraphNode> Nodes,
    IReadOnlyList<GraphEdge> Edges
);

public record GraphNode(
    string Id,
    string Label,
    string Type,
    string? Category = null,
    string? Description = null,
    int? Level = null,
    string? Period = null
);

public record GraphEdge(
    string Source,
    string Target,
    string Type,
    bool KeySkill = false,
    string? Description = null,
    SkillRelationshipType? RelationshipType = null
);