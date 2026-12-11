
import * as d3 from "https://cdn.jsdelivr.net/npm/d3@7/+esm";

const colors = {
    skill: "#5286c1",
    experience: "#389782",
    project: "#9575bd",
    "independent-project": "#c276a0",
    industry: "#b48c42"
};

const semantics = {
    Related: ["Related", "Related"],
    DependsOn: ["Depends on", "Required by"],
    PartOf: ["Part of", "Includes"],
    SpecializationOf: ["Specialization of", "Specialized by"],
    Implements: ["Implements", "Implemented by"],
    UsedFor: ["Used for", "Supported by"],
    AlternativeTo: ["Alternative to", "Alternative to"]
};
const structural = {
    applied: ["Demonstrated skill", "Demonstrated in"],
    contains: ["Contains project", "Part of experience"],
    industry: ["Industry experience", "Experience in industry"]
};
const relation = e => e.type === "related" ? e.relationshipType : e.type;
const names = e => semantics[relation(e)] ?? structural[e.type] ?? semantics.Related;
const directional = e => e.type === "related" && !["Related", "AlternativeTo"].includes(relation(e));
const endpoint = n => typeof n === "object" ? n.id : n;
const edgeKey = e => JSON.stringify([endpoint(e.source), endpoint(e.target), e.type, e.relationshipType]);
let graphSequence = 0;

export function createGraph(container, data) {
    const allNodes = data.nodes.map(n => ({ ...n }));
    const allEdges = data.edges.map(e => ({ ...e, relationshipType: e.type === "related" ? (typeof e.relationshipType === "number" ? Object.keys(semantics)[e.relationshipType] : e.relationshipType) ?? "Related" : null }));

    const width = Math.max(container.clientWidth, 300);
    const height = 650;

    const root = d3.select(container);
    root.selectAll("*").remove();

    const controls = root.append("div")
        .attr("class", "graph-controls");

    const enabledTypes = new Set(Object.keys(colors));

    let keySkillsOnly = false;
    let displayMode = "selected";
    const enabledRelations = new Set([...Object.keys(semantics), ...Object.keys(structural)]);
    const markerId = `skill-graph-arrow-${++graphSequence}`;
    let selectedId = null;
    let simulation;

    const toolbar = controls.append("div").attr("class", "graph-toolbar");
    const search = toolbar.append("input").attr("aria-label", "Find a skill or experience")
        .attr("type", "search")
        .attr("class", "form-control form-control-sm")
        .attr("placeholder", "Find a skill or experience...");

    const mode = toolbar.append("select")
        .attr("class", "form-select form-select-sm graph-mode")
        .attr("aria-label", "Relationship label display")
        .on("change", function () { displayMode = this.value; highlight(); });
    mode.selectAll("option").data([["simple", "Simple overview"], ["selected", "Selected relationships"], ["all", "All relationships"]])
        .join("option").attr("value", d => d[0]).text(d => d[1]);
    mode.property("value", displayMode);
    const filters = controls.append("div")
        .attr("class", "graph-filters");

    const labels = {
        skill: "Skills",
        experience: "Experience",
        project: "Work projects",
        "independent-project": "Independent projects",
        industry: "Industries"
    };

    for (const [type, color] of Object.entries(colors)) {
        const label = filters.append("label");

        label.append("input")
            .attr("type", "checkbox")
            .property("checked", true)
            .on("change", function () {
                if (this.checked)
                    enabledTypes.add(type);
                else
                    enabledTypes.delete(type);

                render();
            });

        label.append("span")
            .attr("class", "graph-legend-dot")
            .style("background", color);

        label.append("span").text(labels[type]);
    }

    const keyFilter = filters.append("label");

    keyFilter.append("input")
        .attr("type", "checkbox")
        .on("change", function () {
            keySkillsOnly = this.checked;
            render();
        });

    keyFilter.append("span").text("Key skills only");

    const advanced = controls.append("details").attr("class", "graph-advanced");
    advanced.append("summary").text("Relationship filters");
    const relationFilters = advanced.append("div").attr("class", "graph-filters mt-2");
    const relationInputs = relationFilters.selectAll("label")
        .data([...Object.keys(structural), ...Object.keys(semantics)])
        .join("label");
    relationInputs.append("input").attr("type", "checkbox").property("checked", true)
        .on("change", function (_, type) {
            this.checked ? enabledRelations.add(type) : enabledRelations.delete(type);
            render();
        });
    relationInputs.append("span").text(type => (semantics[type] ?? structural[type])[0]);
    advanced.append("button").attr("type", "button").attr("class", "btn btn-sm btn-outline-secondary mt-2")
        .text("Select all relationships").on("click", () => {
            for (const type of [...Object.keys(structural), ...Object.keys(semantics)]) enabledRelations.add(type);
            relationInputs.select("input").property("checked", true);
            render();
        });
    controls.append("small").attr("class", "graph-hint").text("Drag nodes · Scroll to zoom · Drag background to pan · Select a node to explore");
    const svg = root.append("svg")
        .attr("viewBox", [0, 0, width, height])
        .attr("class", "graph-svg")
        .attr("aria-label", "Interactive competency graph");

    svg.append("defs").append("marker")
        .attr("id", markerId).attr("viewBox", "0 -4 8 8")
        .attr("refX", 8).attr("refY", 0).attr("markerWidth", 7).attr("markerHeight", 7)
        .attr("orient", "auto").attr("markerUnits", "userSpaceOnUse")
        .append("path").attr("d", "M0,-4L8,0L0,4Z").attr("fill", "currentColor");
    const viewport = svg.append("g");

    const zoom = d3.zoom()
        .scaleExtent([0.1, 5])
        .on("zoom", event => {
            viewport.attr("transform", event.transform);
        });

    svg.call(zoom);

    toolbar.append("button").attr("type", "button")
        .attr("class", "btn btn-sm btn-outline-secondary")
        .text("Reset view")
        .on("click", () => {
            svg.transition()
                .duration(350)
                .call(zoom.transform, d3.zoomIdentity);

            selectedId = null;
            search.property("value", "");
            highlight();
        });

    const edgeLayer = viewport.append("g");
    const labelLayer = viewport.append("g").attr("class", "graph-edge-labels");
    const nodeLayer = viewport.append("g");

    const info = root.append("div")
        .attr("class", "graph-info")
        .text("Select a node to explore its relationships.");

    let links;
    let nodes;
    let linkSelection;
    let nodeSelection;
    let edgeLabels;

    function radius(d) {
        if (d.type === "skill")
            return 5 + (d.level ?? 1) * 1.8;

        return d.type === "experience" ? 13 : 11;
    }

    function edgePoint(d, target) {
        const a = target ? d.target : d.source;
        const b = target ? d.source : d.target;
        const dx = b.x - a.x, dy = b.y - a.y;
        const distance = Math.hypot(dx, dy) || 1;
        const inset = Math.min(radius(a) + 2, distance / 2);
        return { x: a.x + dx / distance * inset, y: a.y + dy / distance * inset };
    }

    function render() {
        simulation?.stop();

        nodes = allNodes.filter(n =>
            enabledTypes.has(n.type));

        const ids = new Set(nodes.map(n => n.id));

        links = allEdges
            .filter(e =>
                ids.has(e.source) &&
                ids.has(e.target) &&
                enabledRelations.has(relation(e)) &&
                (!keySkillsOnly ||
                    e.type !== "applied" ||
                    e.keySkill))
            .map(e => ({ ...e }));

        if (!ids.has(selectedId))
            selectedId = null;

        linkSelection = edgeLayer
            .selectAll("line")
            .data(links, edgeKey)
            .join("line")
            .attr("stroke", "currentColor")
            .attr("stroke-opacity", 0.18)
            .attr("stroke-width", d =>
                d.keySkill ? 1.8 : 0.8)
            .attr("stroke-dasharray", d =>
                d.type === "related" ? "3 3" : null);

        linkSelection.selectAll("title")
            .data(d => [d])
            .join("title")
            .text(d => [names(d)[0], d.description].filter(Boolean).join(" — "));

        edgeLabels = labelLayer.selectAll("text").data(links, edgeKey).join("text")
            .attr("class", "graph-edge-label").attr("text-anchor", "middle")
            .attr("dy", "-4").text(d => names(d)[0]);

        nodeSelection = nodeLayer
            .selectAll("g.graph-node")
            .data(nodes, d => d.id)
            .join(enter => {
                const group = enter.append("g")
                    .attr("class", "graph-node").attr("tabindex", 0).attr("role", "button");

                group.append("circle");
                group.append("text");
                group.append("title");

                return group;
            });

        nodeSelection.attr("aria-label", d => `${d.label}, ${labels[d.type]}`);
        nodeSelection.select("circle")
            .attr("r", radius)
            .attr("fill", d => colors[d.type])
            .attr("stroke", "var(--bs-body-bg, white)")
            .attr("stroke-width", 1.5);

        nodeSelection.select("text")
            .attr("x", d => radius(d) + 5)
            .attr("dy", "0.35em")
            .attr("font-size", 10)
            .attr("fill", "currentColor")
            .text(d => d.label);

        nodeSelection.select("title")
            .text(d => d.description ?? d.label);

        simulation = d3.forceSimulation(nodes)
            .force("link", d3.forceLink(links)
                .id(d => d.id)
                .distance(d =>
                    d.type === "related" ? 65 : 105)
                .strength(d =>
                    d.type === "related" ? 0.5 : 0.25))
            .force("charge", d3.forceManyBody()
                .strength(-130))
            .force("center", d3.forceCenter(
                width / 2, height / 2))
            .force("collision", d3.forceCollide()
                .radius(d => radius(d) + 10))
            .on("tick", () => {
                linkSelection
                    .attr("x1", d => edgePoint(d, false).x)
                    .attr("y1", d => edgePoint(d, false).y)
                    .attr("x2", d => edgePoint(d, true).x)
                    .attr("y2", d => edgePoint(d, true).y);
                edgeLabels.attr("x", d => (d.source.x + d.target.x) / 2)
                    .attr("y", d => (d.source.y + d.target.y) / 2);

                nodeSelection.attr("transform", d =>
                    `translate(${d.x},${d.y})`);
            });

        nodeSelection.call(d3.drag()
            .on("start", (event, d) => {
                if (!event.active)
                    simulation.alphaTarget(0.3).restart();

                d.fx = d.x;
                d.fy = d.y;
            })
            .on("drag", (event, d) => {
                d.fx = event.x;
                d.fy = event.y;
            })
            .on("end", (event, d) => {
                if (!event.active)
                    simulation.alphaTarget(0);

                d.fx = null;
                d.fy = null;
            }));

        nodeSelection.on("click", (event, d) => {
            event.stopPropagation();

            selectedId = selectedId === d.id
                ? null : d.id;

            highlight();
        });

        nodeSelection.on("keydown", (event, d) => {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                selectedId = selectedId === d.id ? null : d.id;
                highlight();
            }
        });
        highlight();
    }

    function highlight() {
        if (!nodeSelection || !linkSelection)
            return;

        const query = search.property("value")
            .trim().toLowerCase();

        const focused = new Set();

        if (selectedId) {
            focused.add(selectedId);
        } else if (query) {
            for (const node of nodes) {
                if (node.label.toLowerCase().includes(query))
                    focused.add(node.id);
            }
        }

        const active = selectedId !== null || query.length > 0;
        const neighbors = new Set(focused);

        for (const edge of links) {
            if (focused.has(edge.source.id))
                neighbors.add(edge.target.id);

            if (focused.has(edge.target.id))
                neighbors.add(edge.source.id);
        }

        nodeSelection.attr("opacity", d =>
            !active || neighbors.has(d.id) ? 1 : 0.08);

        linkSelection.attr("stroke-opacity", d =>
            !active ? 0.18 :
                focused.has(d.source.id) ||
                    focused.has(d.target.id) ? 0.85 : 0.025);

        const showLabel = d => displayMode === "all" || (displayMode === "selected" && selectedId !== null && (d.source.id === selectedId || d.target.id === selectedId));
        edgeLabels.attr("display", d => showLabel(d) ? null : "none")
            .attr("opacity", d => !active || focused.has(d.source.id) || focused.has(d.target.id) ? 1 : .15);
        linkSelection.attr("marker-end", d => showLabel(d) && directional(d) ? `url(#${markerId})` : null);
        nodeSelection.select("circle")
            .attr("stroke-width", d =>
                focused.has(d.id) ? 3 : 1.5);

        const selected = nodes.find(n => n.id === selectedId);

        info.selectAll("*").remove();
        info.text("");

        if (!selected) {
            info.text(query
                ? `${focused.size} matching nodes`
                : "Select a node to explore its relationships.");
            return;
        }

        info.node().scrollTop = 0;
        const header = info.append("div").attr("class", "graph-info-header");
        header.append("strong").text(selected.label);
        const meta = [selected.category, selected.period].filter(Boolean);
        if (meta.length) header.append("div").attr("class", "graph-meta").text(meta.join(" · "));
        const body = info.append("div").attr("class", "graph-info-body");
        if (selected.description) body.append("p").text(selected.description);
        const connections = links.filter(e => e.source.id === selectedId || e.target.id === selectedId);
        body.append("h6").attr("class", "graph-section-heading").text(`Connections (${connections.length})`);
        const otherNode = e => e.source.id === selectedId ? e.target : e.source;
        const groups = d3.group(connections, e => names(e)[e.source.id === selectedId ? 0 : 1]);
        const priority = h => ["Demonstrated in", "Demonstrated skill"].includes(h) ? 0 : 1;
        for (const [heading, group] of [...groups].sort(([a], [b]) => priority(a) - priority(b))) {
            const section = body.append("section").attr("class", "graph-connection-group");
            section.append("h6").text(heading === "Demonstrated skill" ? "Demonstrated skills" : heading);
            function tag(parent, edge) {
                const other = otherNode(edge);
                return parent.append("button").attr("type", "button").attr("class", "graph-tag")
                    .attr("data-node-type", other.type)
                    .attr("title", [other.period, edge.description].filter(Boolean).join(" — ") || null)
                    .text(other.label)
                    .on("click", () => { selectedId = other.id; highlight(); });
            }
            function cards(parent, entries) {
                const grid = parent.append("div").attr("class", "graph-evidence-grid");
                for (const edge of entries) {
                    const other = otherNode(edge);
                    const item = grid.append("div").attr("class", "graph-connection");
                    const row = item.append("div").attr("class", "graph-connection-header");
                    tag(row, edge);
                    if (edge.keySkill && heading !== "Demonstrated skill") row.append("small").text("Key skill");
                    if (other.period) item.append("div").attr("class", "graph-meta").text(other.period);
                    if (edge.description) item.append("div").attr("class", "graph-connection-description").text(edge.description);
                }
            }
            if (heading === "Demonstrated in") {
                cards(section, [...group].sort((a,b) => (otherNode(b).period ?? "").localeCompare(otherNode(a).period ?? "")));
                continue;
            }
            const buckets = heading === "Demonstrated skill"
                ? [["Key skills", group.filter(e => e.keySkill)], ["Additional skills", group.filter(e => !e.keySkill)]]
                : [[null, group]];
            for (const [label, entries] of buckets) {
                if (!entries.length) continue;
                if (label) section.append("div").attr("class", "graph-subheading").text(label);
                const tags = section.append("div").attr("class", "graph-tags");
                for (const edge of entries) tag(tags, edge);
            }
            const detailed = group.filter(e => e.description || otherNode(e).period);
            if (detailed.length) {
                const details = section.append("details").attr("class", "graph-application-details");
                details.append("summary").text(`Application and relationship details (${detailed.length})`);
                cards(details, detailed);
            }
        }
    }

    search.on("input", () => {
        selectedId = null;
        highlight();
    });

    svg.on("click", () => {
        selectedId = null;
        highlight();
    });

    render();

    return {
        dispose() {
            simulation?.stop();
            svg.interrupt();
            svg.on(".zoom", null);
            root.selectAll("*").remove();
        }
    };
}
