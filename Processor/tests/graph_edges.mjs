import assert from "node:assert/strict";
import test from "node:test";
import { canvasEdges, workSummary } from "../../PersonalSite/Pages/Resume/Graph/SkillGraph.razor.js";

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
    const projects = company => workSummary(company, links).projects.map(e => [e.source.id, e.target.id]);
    assert.deepEqual(projects(client), [["consultant", "portal"]]);
    assert.deepEqual(projects(employer), [["employee", "internal"], ["consultant", "portal"]]);
    assert.deepEqual(projects({ id: "unrelated" }), []);
});

test("clients and consulting employers share project evidence only through enabled roles", () => {
    const data = [...edges, edge("employer", "role", "consultancy")];
    const types = new Set([...relations, "consultancy"]);
    const visible = new Set(["company", "employer", "Blazor"]);
    const links = () => canvasEdges(data, visible, types, true);
    assert.deepEqual(links(), ["company", "employer"].map(id =>
        ({ ...edge(id, "Blazor", "applied", true), via: ["store", "role"] })));
    types.delete("assignment");
    assert.deepEqual(links().map(e => e.source), ["employer"]);
    visible.add("store");
    assert.deepEqual(links().map(e => [e.source, e.target]), [["store", "Blazor"], ["employer", "store"]]);
});

test("skills connect to contexts and industries through the same hidden work only", () => {
    const data = [...edges, edge("role", "industry", "industry"),
        edge("role", "team", "context"), edge("portal", "migration", "context"),
        edge("store", "SQL", "applied"), edge("other", "unrelated", "context")];
    const types = new Set([...relations, "industry", "context"]);
    const visible = new Set(["industry", "team", "migration", "unrelated", "Blazor", "SQL"]);
    const pairs = () => canvasEdges(data, visible, types, false).map(e => e.source + "/" + e.target).sort();
    assert.deepEqual(pairs(), ["industry/Blazor", "industry/SQL", "industry/migration", "industry/team",
        "migration/Blazor", "team/Blazor", "team/SQL"]);
    types.delete("contains");
    assert.deepEqual(pairs(), ["industry/team", "migration/Blazor"]);
    types.add("contains");
    visible.add("role");
    assert.deepEqual(pairs(), ["migration/Blazor", "role/Blazor", "role/SQL", "role/industry", "role/migration", "role/team"]);
});

test("visible projects show the hidden role's industry and preserve explicit project context", () => {
    const direct = edge("portal", "team", "context");
    const data = [...edges, edge("role", "industry", "industry"), edge("role", "team", "context"), direct];
    const visible = new Set(["portal", "team", "industry"]);
    const types = new Set([...relations, "industry", "context"]);
    const links = canvasEdges(data, visible, types, false);
    assert.deepEqual(links.find(e => e.target === "team" && e.source === "portal"), direct);
    assert.deepEqual(links.find(e => e.target === "industry"),
        { ...edge("portal", "industry", "industry"), via: ["role"] });
    visible.add("role");
    assert.ok(canvasEdges(data, visible, types, false).every(e => !e.via));
});

test("company skills combine role and project evidence, keeping key status and excluding assessments", () => {
    const company = { id: "company" }, role = { id: "role" }, project = { id: "project" };
    const assessment = { id: "test" }, skill = { id: "skill", label: "Blazor" };
    const direct = edge(role, skill, "applied");
    const example = { ...edge(project, skill, "applied", true), description: "Built the portal" };
    const links = [edge(company, role, "employment"), edge(role, project, "contains"),
        direct, example, edge(assessment, role, "assessment"), edge(assessment, skill, "applied")];
    const { skills } = workSummary(company, links);
    assert.equal(skills.length, 1);
    assert.equal(skills[0].keySkill, true);
    assert.deepEqual(skills[0].sources, [direct, example]);
    assert.deepEqual(workSummary({ id: "elsewhere" }, links).skills, []);
});

test("role skills include its own projects without leaking skills from another role", () => {
    const role = { id: "role", type: "experience" }, project = { id: "project" };
    const skill = { id: "skill", label: "C#" }, other = { id: "other", label: "SQL" };
    const direct = edge(role, skill, "applied");
    const example = edge(project, skill, "applied", true);
    const data = [edge(role, project, "contains"), direct, example, edge(project, other, "applied"),
        edge({ id: "otherRole" }, { id: "unrelated" }, "applied")];
    const { skills } = workSummary(role, data);
    assert.deepEqual(skills.map(e => e.target.label), ["C#", "SQL"]);
    assert.deepEqual(skills[0].sources, [direct, example]);
    assert.equal(skills[0].keySkill, true);
});

test("industries and contexts collect project skills once and never cross into siblings", () => {
    const industry = { id: "insurance", type: "industry" }, context = { id: "small", type: "context" };
    const role = { id: "role" }, portal = { id: "portal" }, api = { id: "api" };
    const skill = { id: "skill", label: "Blazor" }, other = { id: "other", label: "SQL" };
    const example = edge(portal, skill, "applied", true);
    const data = [edge(role, industry, "industry"), edge(portal, context, "context"),
        edge(role, portal, "contains"), edge(role, api, "contains"),
        edge(role, skill, "applied"), example, edge(api, other, "applied")];
    const labels = owner => workSummary(owner, data).skills.map(e => e.target.label);
    assert.deepEqual(labels(industry), ["Blazor", "SQL"]);
    assert.deepEqual(labels(context), ["Blazor"]);
    assert.deepEqual(workSummary(context, data).skills[0].sources, [example]);
    data.push(edge(role, context, "context"));
    assert.deepEqual(labels(context), labels(industry));
    assert.deepEqual(workSummary(context, data).skills[0].sources.length, 2);
    assert.deepEqual(workSummary(context, data).projects.map(e => e.target.id), ["api"]);
});

test("employment skills span only its own assignments and their projects", () => {
    const job = { type: "experience", id: "nexer" }, previous = { type: "experience", id: "previous" };
    const hsb = { type: "experience", id: "hsb" }, portal = { id: "portal" };
    const blazor = { id: "blazor", label: "Blazor" }, azure = { id: "azure", label: "Azure" };
    const company = { id: "company", type: "company" };
    const data = [
        edge(company, job, "employment"), edge(company, previous, "employment"),
        edge(company, hsb, "consultancy"), edge(job, hsb, "clientAssignment"),
        edge(hsb, portal, "contains"), edge(job, azure, "applied"),
        edge(hsb, azure, "applied"), edge(portal, blazor, "applied", true),
        edge(previous, { id: "sql", label: "SQL" }, "applied")
    ];
    const skills = owner => workSummary(owner, data).skills;
    assert.deepEqual(skills(job).map(e => e.target.label), ["Azure", "Blazor"]);
    assert.deepEqual(skills(job)[0].sources.map(e => e.source.id), ["nexer", "hsb"]);
    assert.equal(skills(job)[1].keySkill, true);
    assert.deepEqual(skills(hsb)[0].sources.map(e => e.source.id), ["hsb"]);
    assert.equal(skills(company)[1].sources.length, 1);
    assert.deepEqual(skills(previous).map(e => e.target.label), ["SQL"]);
});
