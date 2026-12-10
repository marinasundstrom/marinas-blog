
import * as d3 from "https://cdn.jsdelivr.net/npm/d3@7/+esm";

const colors = {
    skill: "#5286c1",
    experience: "#389782",
    project: "#9575bd",
    "independent-project": "#c276a0",
    industry: "#b48c42"
};

export function createGraph(container, data) {
    const allNodes = data.nodes.map(n => ({ ...n }));
    const allEdges = data.edges.map(e => ({ ...e }));

    const width = Math.max(container.clientWidth, 300);
    const height = 650;

    const root = d3.select(container);
    root.selectAll("*").remove();

    const controls = root.append("div")
        .attr("class", "graph-controls");

    const enabledTypes = new Set(Object.keys(colors));

    let keySkillsOnly = false;
    let selectedId = null;
    let simulation;

    const search = controls.append("input")
        .attr("type", "search")
        .attr("class", "form-control form-control-sm")
        .attr("placeholder", "Find a skill or experience...");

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

    const svg = root.append("svg")
        .attr("viewBox", [0, 0, width, height])
        .attr("class", "graph-svg")
        .attr("aria-label", "Interactive competency graph");

    const viewport = svg.append("g");

    const zoom = d3.zoom()
        .scaleExtent([0.1, 5])
        .on("zoom", event => {
            viewport.attr("transform", event.transform);
        });

    svg.call(zoom);

    controls.append("button")
        .attr("class", "btn btn-sm btn-outline-secondary")
        .text("Reset view")
        .on("click", () => {
            svg.transition()
                .duration(350)
                .call(zoom.transform, d3.zoomIdentity);

            selectedId = null;
            highlight();
        });

    const edgeLayer = viewport.append("g");
    const nodeLayer = viewport.append("g");

    const info = root.append("div")
        .attr("class", "graph-info")
        .text("Select a node to explore its relationships.");

    let links;
    let nodes;
    let linkSelection;
    let nodeSelection;

    function radius(d) {
        if (d.type === "skill")
            return 5 + (d.level ?? 1) * 1.8;

        return d.type === "experience" ? 13 : 11;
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
                (!keySkillsOnly ||
                    e.type !== "applied" ||
                    e.keySkill))
            .map(e => ({ ...e }));

        if (!ids.has(selectedId))
            selectedId = null;

        linkSelection = edgeLayer
            .selectAll("line")
            .data(links, d =>
                `${d.source}|${d.target}|${d.type}`)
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
            .text(d => d.description ?? d.type);

        nodeSelection = nodeLayer
            .selectAll("g.graph-node")
            .data(nodes, d => d.id)
            .join(enter => {
                const group = enter.append("g")
                    .attr("class", "graph-node");

                group.append("circle");
                group.append("text");
                group.append("title");

                return group;
            });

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
                    .attr("x1", d => d.source.x)
                    .attr("y1", d => d.source.y)
                    .attr("x2", d => d.target.x)
                    .attr("y2", d => d.target.y);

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

        info.append("strong").text(selected.label);

        if (selected.category)
            info.append("div").text(selected.category);

        if (selected.period)
            info.append("small").text(selected.period);

        if (selected.description)
            info.append("p").text(selected.description);

        const connections = links.filter(e =>
            e.source.id === selectedId ||
            e.target.id === selectedId);

        info.append("h6").text(
            `Connections (${connections.length})`);

        const list = info.append("ul");

        for (const edge of connections) {
            const other = edge.source.id === selectedId
                ? edge.target : edge.source;

            const item = list.append("li");

            item.append("button")
                .attr("type", "button")
                .attr("class", "btn btn-link btn-sm p-0")
                .text(other.label)
                .on("click", () => {
                    selectedId = other.id;
                    highlight();
                });

            if (edge.keySkill)
                item.append("small").text(" · Key skill");

            if (edge.description)
                item.append("div").text(edge.description);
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
            root.selectAll("*").remove();
        }
    };
}
