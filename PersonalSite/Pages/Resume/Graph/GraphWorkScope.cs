namespace PersonalSite.Pages.Resume.Graph;

internal static class GraphWorkScope
{
    public static bool IsPrimary(GraphNode node, GraphEdge edge) => edge.Source == node.Id &&
        (node.Type == "company" && edge.Type is ("employment" or "assignment" or "consultancy") ||
         node.Type == "experience" && edge.Type is ("contains" or "clientAssignment"));

    public static HashSet<string> WorkIds(GraphNode node, CompetencyGraph graph)
    {
        var ids = new HashSet<string> { node.Id };
        var queue = new Queue<string>();
        queue.Enqueue(node.Id);
        while (queue.TryDequeue(out var id))
        {
            foreach (var edge in graph.Edges.Where(e => e.Source == id &&
                (e.Type is "contains" or "clientAssignment" || id == node.Id && node.Type == "company" && e.Type is ("employment" or "assignment" or "consultancy"))))
                if (ids.Add(edge.Target)) queue.Enqueue(edge.Target);
        }
        return ids;
    }
}
