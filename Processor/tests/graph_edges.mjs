import assert from "node:assert/strict";
import test from "node:test";
import { canvasEdges, companyProjects } from "../../PersonalSite/Pages/Resume/Graph/SkillGraph.razor.js";

const edge = (source, target, type, keySkill = false) => ({ source, target, type, keySkill });
const edges = [
    edge("company", "role", "assignment"),
    edge("role", "portal", "contains"),
    edge("role", "store", "contains"),
    edge("portal", "Blazor", "applied"),
    edge("store", "Blazor", "applied", true),
    edge("story", "portal", "story")
];
const relations = new Set(edges.map(e => e.type));

test("hidden projects give one link per role and skill, preserving both sources", () => {
    const visible = new Set(["role", "Blazor"]);
    const [link] = canvasEdges(edges, visible, relations, false);
    assert.deepEqual(link, { ...edge("role", "Blazor", "applied", true), via: ["portal", "store"] });
    assert.deepEqual(canvasEdges(edges, visible, relations, true), [{ ...link, via: ["store"] }]);
    for (const type of ["contains", "applied"])
        assert.deepEqual(canvasEdges(edges, visible, new Set([type]), false), []);
});

test("direct evidence takes precedence and showing projects restores the original links", () => {
    const visible = new Set(["role", "Blazor"]);
    const direct = edge("role", "Blazor", "applied");
    assert.deepEqual(canvasEdges([...edges, direct], visible, relations, false), [direct]);
    visible.add("portal").add("store");
    assert.deepEqual(canvasEdges(edges, visible, relations, false), edges.slice(1, 5));
});

test("stories and skills connect to the nearest visible owner without linking peers", () => {
    const visible = new Set(["company", "story", "Blazor"]);
    const links = canvasEdges(edges, visible, relations, false);
    assert.deepEqual(links.map(e => [e.source, e.target]), [["company", "Blazor"], ["story", "company"]]);
    visible.add("role");
    const roleLinks = canvasEdges(edges, visible, relations, false);
    assert.deepEqual(roleLinks.filter(e => e.via).map(e => [e.source, e.target]),
        [["role", "Blazor"], ["story", "role"]]);
    assert.deepEqual(canvasEdges(edges, new Set(["portal", "store"]), relations, false), []);
});

test("company articles list role projects for clients and employers, excluding hiring assessments", () => {
    const client = { id: "client" }, employer = { id: "employer" };
    const role = { id: "employee" }, assignment = { id: "consultant" };
    const internal = { id: "internal" }, portal = { id: "portal" };
    const links = [
        edge(employer, role, "employment"),
        edge(client, assignment, "assignment"),
        edge(employer, assignment, "consultancy"),
        edge(role, internal, "contains"),
        edge(assignment, portal, "contains"),
        edge({ id: "assessment" }, role, "assessment"),
        edge({ id: "standalone" }, client, "origin")
    ];
    const projects = company => companyProjects(company, links).map(e => [e.role.id, e.target.id]);
    assert.deepEqual(projects(client), [["consultant", "portal"]]);
    assert.deepEqual(projects(employer), [["employee", "internal"], ["consultant", "portal"]]);
    assert.deepEqual(projects({ id: "unrelated" }), []);
});
