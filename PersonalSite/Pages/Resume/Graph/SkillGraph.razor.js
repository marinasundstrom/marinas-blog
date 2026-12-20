import { renderSkillLevel } from "../Skills/SkillLevel.razor.js";
import { articleReturn, restoreReading } from "../ResumeContainer.razor.js";

const colors = {
    role: "#936040",
    skill: "#5286c1",
    experience: "#389782",
    company: "#64748b",
    education: "#72849e",
    project: "#9575bd",
    "independent-project": "#c276a0",
    context: "#328899",
    industry: "#b48c42",
    story: "#168798"
};

const eventLabels = {
    forkedFrom: "Forked in",
    mergedBackInto: "Merged in",
    partiallyMergedBackInto: "Partially merged in"
};

const structural = {
    roleAssignment: ["Professional roles", "Positions and projects"],
    roleSkill: ["Skills used in this role", "Roles where I used this skill"],
    relatedRole: ["Related roles", "Related roles"],
    story: ["Story about", "Stories"],
    applied: ["Demonstrated skill", "Demonstrated in"],
    influenced: ["Influenced", "Influenced by"],
    clientCaseFor: ["Client case for", "Client cases"],
    integratesWith: ["Integrates with", "Integrates with"],
    forkedFrom: ["Forked from", "Forks"],
    mergedBackInto: ["Merged back into", "Merged forks"],
    partiallyMergedBackInto: ["Partially merged back into", "Partial merges"],
    integratedInto: ["Integrated into", "Incorporates"],
    rewriteOf: ["Rewrites parts of", "Reworked in"],
    continued: ["Continued in", "Continued from"],
    activity: ["Activity skills", "Activities"],
    studied: ["Course skills", "Studied in"],
    coursework: ["School projects", "Education"],
    assessment: ["Hiring assessment for", "Hiring assessments"],
    ledToRole: ["Led to position", "Projects that led to this position"],
    origin: ["Started at", "Projects started here"],
    contains: ["Contains project", "Part of experience"],
    employment: ["Employment experience", "Employer"],
    assignment: ["Client assignment", "Client company"],
    consultancy: ["Consulting assignment", "Consulting employer"],
    clientAssignment: ["Assignment during employment", "Consulting employment"],
    context: ["Work context", "Work in this context"],
    industry: ["Industry experience", "Experience in industry"]
};
const relation = e => e.type === "related" ? e.relationshipType : e.type;
const endpoint = n => typeof n === "object" ? n.id : n;
const edgeKey = e => JSON.stringify([endpoint(e.source), endpoint(e.target), e.type, e.relationshipType]);
let graphSequence = 0;
const contextFields = (n, includeKind = true, company = (name, id, prefix) => prefix + name) => [
    n.parentProject, n.company && company(n.company, n.companyId, ""),
    n.employer && company(n.employer, n.employerId, "Via "), n.category,
    includeKind && n.projectTypeLabel, n.businessArea, n.openSource && "Open source"
].filter(Boolean);
const metadata = n => [...contextFields(n), n.period].filter(Boolean);
const nodeKind = d => d.type === "independent-project" ? d.projectTypeLabel || "Standalone project" :
    ({role: "Professional role", story: "Story", skill: "Skill", experience: "Professional experience", company: "Company", education: "Education", project: "Work project", industry: "Industry", context: "Work context"})[d.type];

// Quote only a sentence that names the skill, preserving the original wording.
function skillExcerpt(description, skill) {
    if (!description || !Intl.Segmenter) return;
    const escaped = skill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const mentions = new RegExp(`(?<![\\p{L}\\d])${escaped}(?![\\p{L}\\d+#])`, "iu");
    const sentences = new Intl.Segmenter("en", { granularity: "sentence" });
    for (const { segment } of sentences.segment(description)) {
        if (mentions.test(segment)) return segment.trim();
    }
}

function appendKind(parent, node, label = nodeKind(node)) {
    const kind = parent.append("span").attr("class", "graph-kind");
    kind.append("span").attr("class", "graph-legend-dot").style("background", colors[node.type]);
    kind.append("span").text(label);
    return kind;
}

function appendRoleAssignment(parent, assignment, skillByName, nodeLink, overview) {
    if (assignment.description) parent.append("p").text(assignment.description);
    else if (overview && assignment.performed && overview.work.description) {
        parent.append("p").attr("class", "graph-connection-description").text(overview.work.description);
    }
    if (overview) {
        for (const [label, contexts] of d3.group(overview.contexts,
            context => context.category === "Software domain" ? "Software domain" : "Work context")) {
            const row = parent.append("div").attr("class", "graph-assignment-context");
            row.append("strong").text(label);
            for (const context of contexts) nodeLink(row, context).text(context.label);
        }
    }
    const status = (value, yes, no) => value === true ? yes : value === false ? no : null;
    const facts = [
        status(assignment.formallyAssigned, "Formally assigned", "Not formally assigned"),
        overview && assignment.performed ? null : status(assignment.performed, "Performed", "Not performed"),
        status(assignment.emergedInformally, "Emerged informally", "Did not emerge informally")
    ].filter(Boolean);
    if (facts.length) parent.append("p").attr("class", "graph-meta").text(facts.join(" · "));
    const { responsibilities, scope, mandate, contributions, skills } = assignment;
    if (!(responsibilities?.length || scope || mandate || contributions?.length || skills?.length || overview?.otherRoles.length)) return;
    const details = parent.append("details");
    details.append("summary").text("Assignment details");
    if (overview?.otherRoles.length) {
        details.append("strong").text("Other roles performed here");
        const list = details.append("ul");
        for (const role of overview.otherRoles) nodeLink(list.append("li"), role).text(role.label);
    }
    if (responsibilities?.length) {
        details.append("strong").text("Responsibilities");
        const list = details.append("ul");
        for (const r of responsibilities) {
            const item = list.append("li");
            item.append("span").text(r.description);
            const states = [status(r.formallyAssigned, "Formally assigned", "Not formally assigned"),
                status(r.actuallyHeld, "Held in practice", "Not held in practice")].filter(Boolean);
            if (states.length) item.append("div").attr("class", "graph-meta").text(states.join(" · "));
            if (r.explanation) item.append("p").text(r.explanation);
        }
    }
    for (const [label, value] of [["Scope", scope], ["Mandate", mandate]]) {
        if (value) {
            details.append("strong").text(label);
            details.append("p").text(value);
        }
    }
    if (contributions?.length) {
        details.append("strong").text("Contributions");
        const list = details.append("ul");
        for (const text of contributions) list.append("li").text(text);
    }
    if (skills?.length) {
        details.append("strong").text("Skills applied in this role");
        const list = details.append("ul");
        for (const name of skills) {
            const skill = skillByName(name);
            if (skill) nodeLink(list.append("li"), skill).text(skill.label);
        }
    }
}

function repositoryIcon(url) {
    return new URL(url).hostname === "github.com" ? "fab fa-github" : "oi oi-code";
}

function appendLinks(parent, node, reference, projectHeader = false) {
    const links = [[node.linkTitle ?? "Project website", node.link], ["Repository", node.repository, "code"],
        [reference?.title, reference?.href]]
        .filter(([, url]) => {
            try { return ["https:", "http:"].includes(new URL(url).protocol); }
            catch { return false; }
        });
    if (!links.length && !projectHeader) return;
    const row = append(parent, "div");
    row.className = "graph-project-links";
    for (const [label, url, icon = "browser"] of links) {
        const link = append(row, "a");
        const symbol = append(link, "span");
        symbol.className = icon === "code" ? repositoryIcon(url) : `oi oi-${icon}`;
        symbol.setAttribute("aria-hidden", "true");
        link.append(" " + label);
        link.href = url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
    }
}

function addMediaShortcuts(article) {
    const row = article.querySelector("header > .graph-project-links");
    if (!row) return;
    const buttons = new Map();
    function shortcut(selector, label, iconName) {
        const items = article.querySelectorAll(selector);
        if (!items.length) return;
        const target = items[0];
        const button = append(row, "button");
        button.type = "button";
        button.className = "btn btn-link p-0";
        const icon = append(button, "span");
        icon.className = `oi oi-${iconName}`;
        icon.setAttribute("aria-hidden", "true");
        button.append(items.length === 1 ? ` ${label}` : ` ${label}s (${items.length})`);
        button.addEventListener("click", () => {
            (target.closest("a") ?? target.querySelector("a")).focus({ preventScroll: true });
            target.scrollIntoView({ block: "start" });
        });
        buttons.set(target, button);
    }
    shortcut(".project-screenshots img", "Screenshot", "camera-slr");
    shortcut(".project-video", "Video", "media-play");
    if (!buttons.size) return;

    // A sliver of a thumbnail at the fold isn't enough to discover the gallery.
    const observer = new IntersectionObserver(entries => {
        for (const entry of entries)
            buttons.get(entry.target).hidden = entry.isIntersecting && entry.intersectionRatio >= 0.5;
    }, { threshold: 0.5 });
    for (const target of buttons.keys()) observer.observe(target);
    return observer;
}


function appendMetadata(header, node, { nodes, open, includeProjectType = true } = {}) {
    const position = node.type === "project" ? nodes?.get(node.experienceId) : null;
    const employment = nodes?.get((position ?? node).consultingEmploymentId);
    function company(name, id, prefix) {
        let target = nodes?.get(id);
        if (!prefix && position) {
            target = position;
            name = position.label + " at " + name;
        } else if (prefix && employment) {
            target = employment;
        }
        if (!target) return prefix + name;
        const fragment = document.createDocumentFragment();
        fragment.append(prefix);
        articleLink(fragment, target, name, open);
        return fragment;
    }

    if (open && node.industryIds?.size) {
        const industries = [...node.industryIds].map(id => nodes.get(id))
            .sort((a, b) => a.label.localeCompare(b.label));
        const line = append(header, "div", industries.length === 1 ? "Industry · " : "Industries · ");
        line.className = "graph-meta";
        industries.forEach((industry, index) => {
            if (index) line.append(" · ");
            articleLink(line, industry, industry.label, open);
        });
    }

    const fields = contextFields(node, includeProjectType, company);
    if (node.type === "company")
        for (const alias of node.aliases ?? [])
            fields.push(alias.relationship ? `${alias.name} (${alias.relationship})` : alias.name);
    if (fields.length || node.period) {
        const line = append(header, "div");
        line.className = "graph-meta";

        fields.forEach((field, index) =>
            line.append(index ? " · " : "", field));

        if (node.period)
            append(line, "span", node.period).className = "graph-period";
    }

    if (!open) return;
    const { workArrangement, location } = node.article ?? {};
    if (!workArrangement && !location) return;
    const line = append(header, "div", workArrangement);
    line.className = "graph-meta";
    if (location) {
        if (workArrangement) line.append(" · ");
        const pin = append(line, "i");
        pin.className = "oi oi-map-marker";
        pin.setAttribute("aria-hidden", "true");
        line.append("\u00a0" + location);
    }
}

function append(parent, element, text) {
    const child = document.createElement(element);
    if (text) child.textContent = text;
    parent.append(child);
    return child;
}

const sampleTypes = {
    TechnicalVideo: ["Video", "media-play"],
    SourceCode: ["Source code", "code"],
    Article: ["Article", "document"],
    LiveDemo: ["Live demo", "browser"],
    Website: ["Website", "browser"],
    Package: ["Package", "box"],
    Presentation: ["Presentation", "monitor"]
};

function relatedSamples(node, nodes) {
    if (node.type !== "skill") return [];
    const seen = new Set(node.samples.map(sample => sample.url));
    const related = [];
    for (const id of [node.id, ...(node.article?.specializations ?? [])]) {
        for (const project of nodes.get(id)?.sampleProjects ?? []) {
            for (const sample of project.samples) {
                if (!sample.projects?.length || seen.has(sample.url)) continue;
                seen.add(sample.url);
                related.push(sample);
            }
        }
    }
    return related;
}

function appendWorkSamples(article, node, nodes, open) {
    if (node.screenshots?.length) {
        const gallery = append(article, "screenshot-gallery");
        gallery.className = "project-screenshots";
        gallery.setAttribute("role", "group");
        gallery.setAttribute("aria-label", node.label + " screenshots");
        for (const shot of node.screenshots) {
            const link = append(gallery, "a");
            link.href = shot.src;
            link.setAttribute("aria-haspopup", "dialog");
            link.target = "_blank";
            link.rel = "noopener";
            const image = append(link, "img");
            image.loading = "lazy";
            image.src = shot.src;
            image.alt = shot.alt;
        }
    }
    const related = relatedSamples(node, nodes);
    const repositories = new Map((node.sampleProjects ?? [])
        .filter(project => project.repository && project.repositorySkills?.includes(node.label))
        .map(project => [project.repository, project]));
    if (!node.samples.length && !related.length && !repositories.size) return;
    const section = append(article, "section");
    section.className = "graph-work-samples";
    if (node.samples.length) {
        sectionHeading(section, "Work samples");
        appendSampleList(section, node.samples, node, nodes, open);
    }
    if (related.length) {
        const details = append(section, "details");
        append(details, "summary", `Related work samples (${related.length})`);
        append(details, "p", "These samples come from projects where I used this skill or a specialization. They may focus on other parts of the work.");
        appendSampleList(details, related, node, nodes, open);
    }
    if (repositories.size) appendRepositories(section, repositories, open);
}

function appendRepositories(section, repositories, open) {
    const group = append(section, "div");
    group.className = "sample-repositories";
    sectionHeading(group, `Repositories (${repositories.size})`);
    const previewCount = 3;
    let parent = group;
    let count = 0;
    for (const [url, project] of repositories) {
        if (count === previewCount) {
            parent = append(group, "details");
            append(parent, "summary", `More repositories (${repositories.size - previewCount})`);
        }
        const row = append(parent, "div");
        row.className = "repository-row";
        articleLink(row, project, `${project.label} →`, open);
        const host = new URL(url).hostname === "github.com" ? "GitHub" : "Source";
        const link = append(row, "a", `${host} ↗`);
        link.href = url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.setAttribute("aria-label", `${host} repository for ${project.label}`);
        count++;
    }
}

function sampleProjects(sample, nodes) {
    return (sample.projects ?? []).map(id =>
        nodes.get(id.startsWith("experience:") ? id : `independent:${id}`)).filter(Boolean);
}

function appendExampleSamples(item, repository, samples) {
    const row = item.append("div").attr("class", "graph-project-links example-samples");
    if (repository) {
        const link = row.append("a").attr("href", repository).attr("target", "_blank").attr("rel", "noopener noreferrer");
        link.append("span").attr("class", repositoryIcon(repository))
            .attr("aria-hidden", "true");
        link.append("span").text("Repository");
    }
    if (samples.length) row.append("span").text(samples.length === 1 ? "Work sample" : "Work samples");
    for (const sample of samples) {
        const [kind, icon] = sampleTypes[sample.type] ?? ["Link", "link-intact"];
        const label = sample.language ? `${kind} (${sample.language})`
            : samples.some(other => other !== sample && other.type === sample.type) ? sample.title : kind;
        const link = row.append("a").attr("href", sample.url)
            .attr("aria-haspopup", sample.type === "TechnicalVideo" ? "dialog" : null)
            .attr("target", "_blank").attr("rel", "noopener noreferrer")
            .attr("title", sample.title).attr("aria-label", `${label} · ${sample.title}`);
        link.append("span").attr("class", `oi oi-${icon}`).attr("aria-hidden", "true");
        link.append("span").text(label);
    }
}

function appendSampleList(parent, samples, node, nodes, open) {
    const list = append(parent, "ul");
    for (const sample of samples) {
        const [label, icon] = sampleTypes[sample.type] ?? ["Link", "link-intact"];
        const item = append(list, "li");
        if (sample.type === "TechnicalVideo") item.className = "project-video";
        const kind = append(item, "span");
        const symbol = append(kind, "span");
        symbol.className = `oi oi-${icon}`;
        symbol.setAttribute("aria-hidden", "true");
        kind.append(label);
        const body = append(item, "div");
        const link = append(body, "a", sample.title);
        link.href = sample.url;
        if (sample.type === "TechnicalVideo") link.setAttribute("aria-haspopup", "dialog");
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        if (sample.description) append(body, "p", sample.description);
        if (node.type === "skill") {
            for (const project of sampleProjects(sample, nodes)) {
                const context = append(body, "div");
                context.className = "sample-project";
                context.append("Project · ");
                articleLink(context, project, project.label, open);
            }
        }
    }
}

function focusStory() {
    if (!location.hash.startsWith("#story-")) return false;
    const heading = document.getElementById(location.hash.slice(1));
    if (!heading) return false;
    const disclosure = heading.closest("details.secondary-story");
    if (disclosure) disclosure.open = true;
    heading.focus({ preventScroll: true });
    heading.scrollIntoView({ block: "start", behavior: "instant" });
    return true;
}

function articleLink(parent, node, label, open, storyId) {
    const link = append(parent, "a", label);
    const hash = storyId ? `#story-${storyId}` : "";
    link.href = node.articlePath + hash;
    link.addEventListener("click", event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button) return;
        event.preventDefault();
        open(node.id, hash);
    });
}

function collectStories(catalog, nodes) {
    const stories = [];
    for (const [id, story] of Object.entries(catalog)) {
        const owners = [...new Set([...(story.projects ?? []), ...(story.experiences ?? [])])]
            .map(key => nodes.get(key)).filter(Boolean);
        const articles = [...owners, ...(story.skills ?? []).map(name => nodes.get(`skill:${name}`)).filter(Boolean)];
        if (!articles.length) continue;
        // A parent role supplies context without automatically publishing the story there.
        const roles = [...new Set(owners.map(owner =>
            owner.type === "experience" ? owner : nodes.get(owner.experienceId)).filter(Boolean))];
        const source = owners[0];
        const date = story.sortDate || source?.lastDate || "";
        const current = !story.sortDate && source?.current === true;
        const entry = { story: { ...story, id }, owners, roles, date, current };
        stories.push({ ...entry, destination: articles[0] });
        for (const article of articles) (article.stories ??= []).push(entry);
    }
    return stories;
}

function renderStories(parent, entries, controls, render) {
    if (!entries?.length) return;
    let order;
    if (controls && entries.length > 1) {
        const label = append(controls, "label", "Story order");
        label.className = "story-order";
        order = append(label, "select");
        order.className = "form-select form-select-sm";
        order.add(new Option("Newest first", "newest"));
        order.add(new Option("Oldest first", "oldest"));
        order.addEventListener("change", draw);
    }

    const list = append(parent, "div");
    list.className = "story-list";
    function draw() {
        // Keep ties in catalog order in both directions.
        const direction = order?.value === "newest" ? -1 : 1;
        const sorted = [...entries].sort((a, b) => direction * (
            Number(a.current) - Number(b.current) || a.date.localeCompare(b.date)));
        list.replaceChildren();
        for (const entry of sorted) render(list, entry);
    }
    draw();
}

function appendStoryTopics(parent, story) {
    if (!story.topics?.length) return;
    const topics = append(parent, "span");
    topics.className = "story-topics";
    append(topics, "span", "Story topics: ").className = "visually-hidden";
    topics.append(story.topics.join(" · "));
}

function storyIndex(parent, stories, open) {
    if (!stories.length) return;
    const menu = append(parent, "details");
    menu.className = "story-index";
    append(menu, "summary", "Stories from my work");
    renderStories(menu, stories, menu, (list, { story, destination }) => {
        const row = append(list, "div");
        row.className = "story-index-row";
        articleLink(row, destination, story.title, (node, hash) => {
            menu.open = false;
            open(node, hash);
        }, story.id);
        appendStoryTopics(row, story);
    });
    return menu;
}

function appendLogo(parent, src) {
    if (!src) return;
    const logo = append(parent, "img");
    logo.alt = "";
    logo.className = "article-logo";
    logo.addEventListener("error", () => logo.remove(), { once: true });
    logo.src = src;
}

function appendArticleTitle(header, node) {
    const title = append(header, "h1");
    title.tabIndex = -1;
    appendLogo(title, node.logo);
    append(title, "span", node.label);
    return title;
}

const sectionIcons = {
    "Skills used": "layers", "Work samples": "folder",
    "Employer": "briefcase", "Client company": "briefcase", "Consulting employer": "briefcase",
    "How I got hired": "person", "How I got the assignment": "person",
    "Professional roles": "briefcase", "Positions and projects": "briefcase", "Roles on projects": "code",
    "Work contexts in this role": "people", "Skills used in this role": "layers", "Roles where I used this skill": "briefcase",
    "Specializations": "layers", "Where I used this skill": "briefcase", "Positions": "briefcase",
    "Client assignments": "briefcase", "Consulting assignments": "briefcase",
    "Positions in this industry": "briefcase", "Work in this context": "briefcase",
    "Work in this domain": "briefcase", "Projects": "code", "Sub-projects": "code",
    "School projects": "code", "Key contributions": "task",
    "Work context": "people", "Software domain": "grid-three-up", "Industries": "globe",
    "Relationships": "link-intact", "Stories": "book", "Courses": "book", "Studied in": "book", "Education": "book",
    "Honors & awards": "star", "Activities": "list", "Parent project": "code", "Position": "briefcase"
};

function workBreakdown(examples) {
    const types = d3.rollup(examples, items => items.length, edge => edge.source.type);
    return [["experience", "position"], ["project", "work project"], ["independent-project", "standalone project"]]
        .filter(([type]) => types.has(type))
        .map(([type, label]) => {
            const count = types.get(type);
            return `${count} ${label}${count === 1 ? "" : "s"}`;
        }).join(" · ");
}

function sectionHeading(parent, title, level = "h2") {
    const heading = append(parent, level);
    if (level === "h2") heading.className = "graph-section-title";
    const icon = level === "h2" && sectionIcons[title];
    if (icon) {
        const symbol = append(heading, "span");
        symbol.className = `oi oi-${icon}`;
        symbol.setAttribute("aria-hidden", "true");
    }
    append(heading, "span", title);
}

function appendEvidence(article, node, nodes, open) {
    if (node.article?.achievements?.length) {
        const contributions = append(article, "section");
        contributions.className = "graph-contributions";
        sectionHeading(contributions, "Key contributions");
        const list = append(contributions, "ul");
        for (const achievement of node.article.achievements) {
            const item = append(list, "li");
            append(item, "strong", achievement.title);
            if (achievement.description) append(item, "div", achievement.description);
        }
    }
    appendWorkSamples(article, node, nodes, open);
    if (node.type === "project" || node.type === "independent-project")
        return addMediaShortcuts(article);
}

// Highlight selected context and link existing prose on these role and project pages.
const solidAssignment = "experience:Solid Försäkring:2025-01-20:Software Developer";
const minaSidor = solidAssignment + ":project:0:My Pages";
const telavoxPosition = "experience:Telavox:2023-03-27:Software Developer";
const provisioning = telavoxPosition + ":project:0:Telecommunications platform";
const retention = telavoxPosition + ":project:1:GDPR data retention service";
const cdonPosition = "experience:CDON:2022-11-14:Senior Developer";
const marketplaceProductPages = cdonPosition + ":project:0:CDON Marketplace – Product pages";
const nexerPosition = "experience:Nexer Group:2022-04-04:Software Developer";
const bornholmHackathon = nexerPosition + ":project:bornholm-hackathon";
const hsbAssignment = "experience:HSB:2022-04-20:Software Developer";
const apartmentTransfer = hsbAssignment + ":project:0:Apartment ownership transfer";
const skymillPosition = "experience:Skymill:2021-12-16:Software Engineer";
const tryggHansaAssignment = "experience:Trygg Hansa:2022-01-11:.NET Developer";
const petClaims = tryggHansaAssignment + ":project:0:Claims management";
const skanskaAssignment = "experience:Skanska AB:2017-02-01:Software Developer";
const skanskaSearch = skanskaAssignment + ":project:0:Enterprise search integration";
const cellaVisionAssignment = "experience:CellaVision:2016-08-01:Software Engineer";
const bloodCellTraining = cellaVisionAssignment + ":project:1:Blood-cell classification training application";
const bloodCellAnalysis = cellaVisionAssignment + ":project:0:Automated blood-cell analysis software";
const bthStudy = "education:bth-software-engineering";
const bthInnovation = "experience:BTH Innovation:2011-06-01:Student Web Developer";
const ericssonInternship = "experience:Ericsson:2012-01-01:Software Developer";
const internshipChargingProject = ericssonInternship + ":project:ev-charging";
const ericssonSummer = "experience:Ericsson:2012-06-01:Software Developer";
const summerChargingProject = ericssonSummer + ":project:ev-charging";
const teleserviceInternship = "experience:Teleservice Skåne AB:2014-01-01:Software Developer";
const internshipMessenger = teleserviceInternship + ":project:0:BLIS Messenger";
const internshipProgrammer = teleserviceInternship + ":project:1:BLIS Programmer";
const teleservicePosition = "experience:Teleservice Skåne AB:2014-08-01:System Developer";
const blisProgrammer = teleservicePosition + ":project:3:BLIS Programmer";
const blisMessenger = teleservicePosition + ":project:2:BLIS Messenger";
const broadbandRegister = teleservicePosition + ":project:0:TBR – Broadband and fibre provisioning";
const supportTickets = teleservicePosition + ":project:ticketing-and-incidents";
const braAssignment = "experience:BRA - Braathens Regional Airlines:2016-05-01:Software Engineer";
const charterBooking = braAssignment + ":project:0:Charter flight quotation and booking";
const tedsysPosition = "experience:Tedsys AB:2016-05-01:Software Developer";
const axisWebAssignment = "experience:AXIS Communications:2017-05-01:Web Developer";
const doorStation = axisWebAssignment + ":project:1:Door Station";
const doorController = axisWebAssignment + ":project:0:Physical access control";
const axisEngineeringAssignment = "experience:AXIS Communications:2018-04-01:Software Engineer";
const cameraManagement = axisEngineeringAssignment + ":project:0:Camera management software";
const essiqPosition = "experience:ESSIQ AB:2018-04-01:Software Engineer";
const tetraPakAssignment = "experience:Tetra Pak:2019-01-01:.NET Senior Expert";
const plantMaster = tetraPakAssignment + ":project:0:PlantMaster";
const nordengrenAssignment = "experience:Nordengren AI:2020-02-01:Software Developer";
const legacyStorefront = nordengrenAssignment + ":project:commerce-modernization";
const insurancePortal = nordengrenAssignment + ":project:0:Insurance commerce website";
const nordengrenEmployment = "experience:Nordengren AI:2020-05-01:Senior Software Developer";
const cleaningWebsites = nordengrenEmployment + ":project:cleaning-service-websites";
const commercePlatform = nordengrenEmployment + ":project:0:Commerce and business platform";
const readingLayouts = new Map([
    [solidAssignment, {
        lead: "blazor-application-structure", source: minaSidor,
        links: [["Mina sidor", minaSidor]],
        highlights: ["context:Small team", "context:Knowledge sharing"]
    }],
    [minaSidor, {
        lead: "solid-my-pages",
        highlights: ["role:full-stack-developer", "context:Integration with existing systems"]
    }],
    [telavoxPosition, {
        highlights: ["context:Established product", "context:Shared codebase"],
        links: [
            ["managing customer accounts and provisioning telecom services", provisioning],
            ["GDPR data retention initiative", retention]
        ]
    }],
    [provisioning, {
        lead: "mapping-telavox",
        highlights: ["role:backend-developer", "context:Communication systems"]
    }],
    [retention, {
        highlights: ["role:system-integrator", "context:Regulatory requirements"],
        links: [["MyServiceBus", "independent:myservicebus"]]
    }],
    [cdonPosition, {
        highlights: ["context:Small team", "context:Commerce platforms"],
        links: [["product pages of CDON’s Nordic marketplace", marketplaceProductPages]]
    }],
    [marketplaceProductPages, {
        highlights: ["role:full-stack-developer", "context:Working within established architecture"]
    }],
    [nexerPosition, {
        highlights: ["role:consultant"],
        links: [
            ["assignment at HSB", hsbAssignment],
            ["internal hackathon", bornholmHackathon]
        ]
    }],
    [bornholmHackathon, {
        highlights: ["role:full-stack-developer", "context:Prototyping"],
        links: [["YourBrand", "independent:yourbrand"]]
    }],
    [hsbAssignment, {
        lead: "hsb-standardisation",
        highlights: ["role:backend-developer", "context:Cross-team collaboration"],
        links: [["consultant with Nexer Group", nexerPosition], ["apartment ownership transfers", apartmentTransfer]]
    }],
    [apartmentTransfer, {
        lead: "yourbrand-local-development",
        highlights: ["role:backend-developer", "role:system-integrator"],
        links: [["HSB assignment", hsbAssignment], ["Nexer Group", nexerPosition]]
    }],
    [skymillPosition, {
        lead: "bringing-apps-together",
        highlights: ["role:consultant"],
        links: [["Trygg-Hansa", tryggHansaAssignment]]
    }],
    [tryggHansaAssignment, {
        highlights: ["context:Distributed development teams", "context:Established product"],
        links: [["Skymill", skymillPosition], ["pet insurance claims management", petClaims]]
    }],
    [petClaims, {
        highlights: ["context:Internal systems", "context:Working within established architecture"]
    }],
    ["company:ESSIQ AB", {
        links: [["senior consultant", essiqPosition],
            ["Axis Communications", axisEngineeringAssignment],
            ["Tetra Pak", tetraPakAssignment], ["Nordengren AI", nordengrenAssignment]]
    }],
    ["company:TETRA PAK", {
        links: [["ESSIQ", essiqPosition], ["year in Lund", tetraPakAssignment], ["PlantMaster", plantMaster]]
    }],
    ["company:NORDENGREN AI", {
        links: [["consulting assignment through ESSIQ", nordengrenAssignment],
            ["joined full-time", nordengrenEmployment]]
    }],
    [plantMaster, {
        highlights: ["role:full-stack-developer", "context:Industrial systems"]
    }],
    [essiqPosition, {
        highlights: ["role:consultant", "context:Consulting assignment"],
        links: [["Axis Communications", axisEngineeringAssignment],
            ["Tetra Pak", tetraPakAssignment],
            ["Nordengren AI", nordengrenAssignment]]
    }],
    [tedsysPosition, {
        highlights: ["role:consultant", "context:Consulting assignment"],
        links: [["BRA", braAssignment],
            ["CellaVision", cellaVisionAssignment],
            ["Skanska", skanskaAssignment],
            ["Axis Communications", axisWebAssignment]]
    }],
    [cellaVisionAssignment, {
        highlights: ["role:software-engineer", "context:Healthcare software"],
        links: [["Tedsys", tedsysPosition],
            ["automated blood-cell analysis", bloodCellAnalysis],
            ["classification training application", bloodCellTraining]]
    }],
    [cellaVisionAssignment + ":project:file-upload-tool", {
        highlights: ["role:frontend-developer"]
    }],
    [bloodCellTraining, {
        highlights: ["role:frontend-developer", "context:Healthcare software"],
        links: [["desktop analysis software", bloodCellAnalysis]]
    }],
    [bloodCellAnalysis, {
        highlights: ["role:full-stack-developer", "context:Hardware–software integration"]
    }],
    ["independent:cloudshell", {
        lead: "cloudshell-dashboard-design",
        highlights: ["context:Developer tooling", "context:Agentic development"]
    }],
    ["independent:yourbrand", {
        highlights: ["context:Business systems"],
        links: [["Finance App", "independent:finance-app"], ["Product Catalog", "independent:product-catalog"],
            ["TimeReport", "independent:time-report"], ["commerce platform at Nordengren AI", commercePlatform]]
    }],
    ["independent:myservicebus", {
        highlights: ["context:Messaging middleware"],
        links: [["GDPR data retention service", retention]]
    }],
    ["independent:checkedexceptions", {
        lead: "checked-exceptions",
        highlights: ["context:Developer tooling"]
    }],
    ["independent:neoclr", {
        links: [["Raven", "independent:raven"]]
    }],
    ["independent:raven", {
        highlights: ["context:Developer tooling"],
        links: [["C Micro", "independent:c-micro"], ["VB Lite", "independent:vb-lite"],
            ["neoCLR", "independent:neoclr"]]
    }],
    ["independent:vb-lite", {
        highlights: ["context:Developer tooling"],
        links: [["C Micro", "independent:c-micro"], ["Blekinge Institute of Technology", bthStudy]]
    }],
    ["independent:c-micro", {
        lead: "c-micro-revisited",
        highlights: ["context:Developer tooling"],
        links: [["John Bauergymnasiet", "education:john-bauergymnasiet-it"]]
    }],
    ["education:john-bauergymnasiet-it", {
        links: [["C Micro", "independent:c-micro"]]
    }],
    [bthStudy, {
        links: [["BTH Innovation", bthInnovation], ["Ericsson in Karlskrona", ericssonInternship],
            ["electric vehicle charging project", internshipChargingProject]]
    }],
    [bthInnovation, {
        highlights: ["role:frontend-developer", "context:Domain expert collaboration"],
        links: [["Blekinge Institute of Technology", bthStudy]]
    }],
    [ericssonInternship, {
        highlights: ["role:software-developer", "context:University–industry collaboration"],
        links: [["mobile payment prototypes", internshipChargingProject]]
    }],
    [internshipChargingProject, {
        lead: "charging-prototype",
        highlights: ["role:frontend-developer", "context:Prototyping"]
    }],
    [ericssonSummer, {
        highlights: ["role:software-developer", "context:Prototyping"],
        links: [["electric vehicle charging project", summerChargingProject],
            ["internship", ericssonInternship]]
    }],
    [summerChargingProject, {
        lead: "charging-prototype",
        highlights: ["role:frontend-developer", "context:Prototyping"],
        links: [["during my internship", internshipChargingProject]]
    }],
    [teleserviceInternship, {
        lead: "testing-blis-messenger",
        highlights: ["context:Sole developer", "context:Joint testing with product specialists"],
        links: [["BLIS Messenger", internshipMessenger], ["BLIS Programmer", internshipProgrammer]]
    }],
    [teleservicePosition, {
        lead: "teleservice-support-systems",
        highlights: ["context:Shared technical responsibility", "context:Direct user collaboration"],
        links: [["internship", teleserviceInternship],
            ["BLIS Messenger", blisMessenger],
            ["BLIS Programmer", blisProgrammer],
            ["broadband register", broadbandRegister],
            ["ticketing system", supportTickets]]
    }],
    [teleservicePosition + ":project:1:FDT item-register tool", {
        highlights: ["role:software-developer", "context:Integration with existing systems"]
    }],
    [teleservicePosition + ":project:blis-alarm-monitoring", {
        highlights: ["role:full-stack-developer", "context:Device management"]
    }],
    [blisProgrammer, {
        highlights: ["role:software-developer", "context:Shared technical responsibility"],
        links: [["first version", internshipProgrammer]]
    }],
    [internshipProgrammer, {
        lead: "blis-programmer",
        highlights: ["context:Sole developer", "context:Joint testing with product specialists"],
        links: [["BLIS Messenger", internshipMessenger]]
    }],
    [internshipMessenger, {
        highlights: ["context:Sole developer", "context:Joint testing with product specialists"],
        links: [["BLIS Programmer", internshipProgrammer]]
    }],
    [blisMessenger, {
        highlights: ["role:software-developer", "context:Shared technical responsibility"],
        links: [["first version", internshipMessenger]]
    }],
    [supportTickets, {
        highlights: ["role:system-integrator", "context:Internal systems"],
        links: [["broadband register", broadbandRegister]]
    }],
    [broadbandRegister, {
        highlights: ["context:Direct user collaboration", "context:Integration with existing systems"],
        links: [["ticketing system", supportTickets]]
    }],
    [braAssignment, {
        highlights: ["role:software-engineer", "context:Internal systems"],
        links: [["Tedsys", tedsysPosition],
            ["charter booking system", charterBooking]]
    }],
    [charterBooking, {
        highlights: ["role:software-developer", "context:Integration with existing systems"]
    }],
    [skanskaAssignment, {
        highlights: ["role:system-integrator", "context:Internal systems"],
        links: [["Tedsys", tedsysPosition],
            ["enterprise search", skanskaSearch]]
    }],
    [skanskaSearch, {
        highlights: ["role:full-stack-developer", "context:Integration with existing systems"]
    }],
    [axisWebAssignment, {
        lead: "axis-r-and-d-team",
        highlights: ["role:frontend-developer", "context:Cross-functional team"],
        links: [["Tedsys", tedsysPosition],
            ["door controllers", doorController],
            ["network intercoms", doorStation]]
    }],
    [doorStation, {
        lead: "axis-r-and-d-team",
        highlights: ["role:frontend-developer", "context:Greenfield development"]
    }],
    [doorController, {
        lead: "axis-door-locks",
        highlights: ["role:frontend-developer", "context:Hardware–software integration"]
    }],
    [axisEngineeringAssignment, {
        highlights: ["context:Device management", "context:Cross-team collaboration"],
        links: [["ESSIQ", essiqPosition],
            ["camera management software", cameraManagement]]
    }],
    [cameraManagement, {
        highlights: ["role:software-developer", "context:Device management"]
    }],
    [tetraPakAssignment, {
        highlights: ["context:Industrial systems", "context:Distributed development teams"],
        links: [["ESSIQ", essiqPosition], ["PlantMaster", plantMaster]]
    }],
    [nordengrenAssignment, {
        lead: "coffee-shop-to-nordengren",
        highlights: ["role:full-stack-developer"],
        links: [["insurance website", insurancePortal],
            ["storefront prototype", legacyStorefront]]
    }],
    [insurancePortal, {
        lead: "nordengren-customer-onboarding",
        highlights: ["role:full-stack-developer"]
    }],
    [legacyStorefront, {
        lead: "coffee-shop-to-nordengren",
        highlights: ["role:full-stack-developer", "context:Integration with existing systems"],
        links: [["Coffee Shop", "independent:coffee-shop"]]
    }],
    [nordengrenEmployment, {
        lead: "nordengren-good-enough",
        highlights: ["context:Sole developer", "context:Direct collaboration with business owners"],
        links: [["shared commerce platform", commercePlatform]]
    }],
    [commercePlatform, {
        lead: "recurring-orders",
        highlights: ["role:backend-developer", "context:Commerce platforms"],
        links: [["window-cleaning business", cleaningWebsites],
            ["Showroom", "independent:showroom"]]
    }],
    [cleaningWebsites, {
        highlights: ["role:full-stack-developer", "context:Integration with existing systems"],
        links: [["shared commerce platform", commercePlatform]]
    }],
    [nordengrenEmployment + ":project:chef-storefront-design", {
        lead: "chef-storefront-design",
        highlights: ["role:frontend-developer"],
        links: [["commerce platform", commercePlatform]]
    }],
    [nordengrenEmployment + ":project:company-website", {
        highlights: ["role:frontend-developer"]
    }]
]);

function appendNarrative(header, node, nodes, open) {
    const layout = readingLayouts.get(node.id);
    if (layout) {
        header.classList.add("narrative-header");
        if (node.readingHighlights?.length) {
            const line = append(header, "div");
            line.className = "reading-highlights";
            for (const related of node.readingHighlights) {
                if (line.childElementCount) line.append(" · ");
                articleLink(line, related, related.label, open);
            }
        }
    }
    const project = node.type === "project" || node.type === "independent-project";
    if (project) appendLinks(header, node, node.article?.reference, true);
    const description = node.article?.longDescription?.trim() || node.description;
    if (description) {
        const intro = layout ? append(header, "div") : header;
        if (layout) intro.className = "narrative-intro";
        for (const paragraph of description.split(/\n\s*\n/)) {
            const line = append(intro, "p");
            let remaining = paragraph;
            for (const [phrase, id] of layout?.links ?? []) {
                const start = remaining.indexOf(phrase);
                const target = nodes.get(id);
                if (start < 0 || !target) continue;
                line.append(remaining.slice(0, start));
                articleLink(line, target, phrase, open);
                remaining = remaining.slice(start + phrase.length);
            }
            line.append(remaining);
        }
    }
    if (node.type === "skill") {
        appendLinks(header, node, node.article?.reference);
        const summary = (node.article?.summary ?? node.summary)?.trim();
        if (summary) {
            const section = append(header, "section");
            section.className = "graph-skill-summary";
            sectionHeading(section, "My experience");
            for (const paragraph of summary.split(/\n\s*\n/)) append(section, "p", paragraph);
        }
    }
    if (node.article?.departureNote?.trim())
        append(header, "p", node.article.departureNote).className = "small text-body-secondary";
    if (!project && node.type !== "skill") appendLinks(header, node, node.article?.reference);
    const hiring = node.article?.hiringNote;
    if (hiring) {
        const section = append(header, "section");
        section.className = "graph-hiring";
        sectionHeading(section, hiring.heading);
        append(section, "p", hiring.summary);
    }
    const entries = [...(node.stories ?? [])];
    if (layout?.source) {
        const lead = nodes.get(layout.source)?.stories?.find(entry => entry.story.id === layout.lead);
        if (lead && !entries.includes(lead)) entries.unshift(lead);
    }
    if (entries.length) appendStories(header, node, nodes, open, entries, layout);
}

function appendStories(header, node, nodes, open, entries, layout) {
    const isSkill = node.type === "skill";
    const controls = isSkill ? append(header, "div") : null;
    if (controls) {
        controls.className = "story-heading";
        sectionHeading(controls, "Stories");
    }
    if (layout?.lead) entries = [...entries].sort((a, b) => Number(b.story.id === layout.lead) - Number(a.story.id === layout.lead));
    const render = (list, { story, owners, roles }) => {
        let headingParent = list;
        if (layout?.lead && story.id !== layout.lead) {
            list = append(list, "details");
            list.className = "secondary-story";
            headingParent = append(list, "summary");
        }
        const heading = append(headingParent, isSkill ? "h3" : "h2");
        heading.className = "story-title";
        heading.id = `story-${story.id}`;
        heading.tabIndex = -1;
        const projects = owners.filter(owner => owner.type !== "experience");
        const project = projects[0];
        const perspective = story.perspectives?.[node.id];
        const onProject = projects.some(owner => owner.id === node.id);
        const title = perspective?.title ?? story.title;
        if (project && !onProject && !perspective && !layout?.lead) articleLink(heading, project, title, open, story.id);
        else heading.textContent = title;

        const period = story.period?.trim() || owners[0]?.period;
        const showRole = isSkill && roles.length > 0;
        if (showRole || period || story.topics?.length) {
            const meta = append(list, "div");
            meta.className = "story-meta";
            if (showRole) {
                for (const role of roles) {
                    const sameTitle = roles.some(other => other !== role && other.company === role.company && other.label === role.label);
                    const label = [role.label, role.company, sameTitle && role.category].filter(Boolean).join(" · ");
                    articleLink(meta, role, `${label} →`, open, owners.includes(role) ? story.id : null);
                }
            }
            if (period) append(meta, "span", period);
            appendStoryTopics(meta, story);
        }
        for (const paragraph of perspective?.paragraphs ?? story.paragraphs) append(list, "p", paragraph);
        if (onProject || perspective) {
            for (const other of projects) {
                if (other.id !== node.id) articleLink(list, other, `${other.label} →`, open, story.id);
            }
        }
        const next = nodes.get(story.next);
        if (next && next.id !== node.id && !owners.some(owner => owner.id === next.id) && !roles.some(role => role.id === next.id))
            articleLink(list, next, `Explore ${next.label} →`, open);
    };
    if (layout?.lead) {
        const list = append(header, "div");
        list.className = "story-list";
        for (const entry of entries) render(list, entry);
    } else {
        renderStories(header, entries, controls, render);
    }
}

function appendReturnLink(parent, path) {
    const source = articleReturn(path);
    if (!source) return false;
    const link = append(parent, "a", "← Back to " + source.label);
    link.className = "graph-return";
    link.href = source.url;
    link.addEventListener("click", event => {
        if (event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        event.stopPropagation();
        if (source.key && window.navigation?.entries().some(entry => entry.key === source.key))
            window.navigation.traverseTo(source.key);
        else history.back();
    });
    return true;
}

// Keep direct article links readable when the external visualization is unavailable.
function articleReader(container, nodes, stories, routes) {
    const message = append(container, "p", "The graph is unavailable. You can still read the stories below.");
    message.className = "text-body-secondary";
    const menu = storyIndex(container, stories, open);
    const article = append(container, "article");
    article.id = "article";
    article.className = "graph-info";
    function open(id, hash = "") {
        history.pushState({ ...history.state, cvReading: null, cvReturn: null, graphView: null }, "", nodes.get(id).articlePath + hash);
        render();
    }
    let mediaObserver;
    function render() {
        if (!routes.includesPage()) return;
        mediaObserver?.disconnect();
        article.replaceChildren();
        const node = routes.current() ?? nodes.get(new URL(location.href).searchParams.get("node"));
        routes.notify(node);
        if (menu) menu.open = !node;
        if (!node) return;
        const header = append(article, "header");
        appendReturnLink(header, node.articlePath);
        append(header, "div", nodeKind(node)).className = "graph-kind";
        const title = appendArticleTitle(header, node);
        appendMetadata(header, node, { nodes, open, includeProjectType: node.type !== "independent-project" });
        if (node.type === "skill") {
            renderSkillLevel(header, node.level, node.proficiencyLabel, { expanded: true });
            if (node.article?.experienceSummary)
                append(header, "div", node.article.experienceSummary).className = "graph-summary";
        }
        appendNarrative(header, node, nodes, open);
        mediaObserver = appendEvidence(article, node, nodes, open);
        if (restoreReading(article) || focusStory()) return;
        title.focus({ preventScroll: true });
        article.scrollIntoView({ block: "start" });
    }
    window.addEventListener("popstate", render);
    render();
    return { syncRoute: render, dispose() {
        mediaObserver?.disconnect();
        window.removeEventListener("popstate", render);
        container.replaceChildren();
    }};
}

export async function createGraph(container, data, canonicalPath, storyCatalog, samples, owner) {
    for (const node of data.nodes) node.samples = samples[node.id] ?? [];
    const nodes = new Map(data.nodes.map(node => [node.id, node]));
    for (const [id, layout] of readingLayouts) {
        const node = nodes.get(id);
        if (!node) continue;
        node.readingHighlights = (layout.highlights ?? []).filter(target => data.edges.some(edge =>
            edge.source === id && edge.target === target && (edge.type === "context" ||
                (edge.type === "roleAssignment" && edge.assignment?.performed))))
            .map(target => nodes.get(target)).filter(Boolean);
    }
    // Resolve article context independently of canvas filters and the availability of D3.
    for (const edge of data.edges) {
        if (edge.type === "industry") {
            const company = nodes.get(nodes.get(edge.source)?.companyId);
            if (company) (company.industryIds ??= new Set()).add(edge.target);
            continue;
        }
        if (edge.type === "clientAssignment") {
            nodes.get(edge.target).consultingEmploymentId = edge.source;
            continue;
        }
        if (edge.type === "contains" && nodes.get(edge.source)?.type === "experience") {
            const project = nodes.get(edge.target);
            const parent = nodes.get(edge.source);
            project.experienceId = parent.id;
            project.ownPeriod = project.period;
            if (!project.period) {
                project.period = parent.period;
                project.current = parent.current;
                project.lastDate = parent.lastDate;
            }
            continue;
        }
        if (edge.type !== "applied") continue;
        const project = nodes.get(edge.source);
        if (!project || !["project", "independent-project"].includes(project.type)) continue;
        const skill = nodes.get(edge.target);
        (skill.sampleProjects ??= []).push(project);
    }
    const byPath = new Map(data.nodes.map(node => [node.articlePath, node]));
    const currentPath = () => location.pathname.replace(/\/$/, "");
    const routes = {
        current: () => byPath.get(currentPath()),
        includesPage: () => currentPath() === canonicalPath || !!routes.current(),
        notify(node) {
            if (!container.isConnected) return;
            const title = node?.type === "experience" && node.company ? node.label + " · " + node.company : node?.label;
            owner.invokeMethodAsync("SetArticle", title ?? null, node?.articlePath ?? null);
            container.dispatchEvent(new Event("toc-refresh", { bubbles: true }));
        }
    };
    const stories = collectStories(storyCatalog, nodes);
    try {
        // The official D3 browser bundle exposes its API on globalThis.
        await import("/js/d3/d3-7.9.0.min.js");
    } catch (error) {
        console.warn("Could not load the CV graph", error);
        return articleReader(container, nodes, stories, routes);
    }
    return renderGraph(container, data, canonicalPath, globalThis.d3, stories, routes);
}

// Follow ownership only. Two nodes sharing a skill or an influence are not
// evidence of a relationship between them. Return fresh edges for D3 to mutate.
export function canvasEdges(edges, visible, relations, keySkillsOnly) {
    const ownership = new Set(["contains", "employment", "assignment", "consultancy", "coursework"]);
    const eligible = edges.filter(e => relations.has(relation(e)) &&
        (!keySkillsOnly || e.type !== "applied" || e.keySkill));
    const parents = new Map();
    const facets = new Map();
    const result = new Map();
    for (const edge of eligible) {
        if (visible.has(edge.source) && visible.has(edge.target))
            result.set(edgeKey(edge), { ...edge });
        if (visible.has(edge.target) && ["context", "industry"].includes(edge.type)) {
            if (!facets.has(edge.source)) facets.set(edge.source, []);
            facets.get(edge.source).push(edge);
        }
        if (ownership.has(edge.type)) {
            if (!parents.has(edge.target)) parents.set(edge.target, []);
            parents.get(edge.target).push(edge.source);
        }
    }

    function infer(source, target, type, keySkill, via) {
        if (source === target) return;
        const link = { source, target, type, keySkill, via };
        const key = edgeKey(link);
        const existing = result.get(key);
        if (!existing) result.set(key, link);
        else if (existing.via) {
            existing.via = [...new Set([...existing.via, ...via])];
            existing.keySkill ||= keySkill;
        }
    }

    function connect(edge, side, hidden, path = []) {
        if (path.includes(hidden)) return;
        const via = [...path, hidden];
        // Join only within this work item or its hidden ancestors. Never walk
        // down into a sibling project or across to another role at the company.
        for (const facet of facets.get(hidden) ?? []) {
            if (edge.type === "applied" || edge.type === "activity")
                infer(facet.target, edge.target, edge.type, edge.keySkill, via);
            else if (edge.type === "context" && facet.type === "industry")
                infer(facet.target, edge.target, "context", false, via);
            else if (edge.type === "contains")
                infer(edge.target, facet.target, facet.type, false, via);
        }
        for (const parent of parents.get(hidden) ?? []) {
            if (!visible.has(parent))
                connect(edge, side, parent, via);
            else if (side === "target")
                infer(edge.source, parent, edge.type, edge.keySkill, via);
            else
                infer(parent, edge.target, edge.type, edge.keySkill, via);
        }
    }

    for (const edge of eligible) {
        if (edge.type === "story" && visible.has(edge.source) && !visible.has(edge.target))
            connect(edge, "target", edge.target);
        if (["applied", "activity", "context", "industry", "contains"].includes(edge.type) &&
            visible.has(edge.target) && !visible.has(edge.source))
            connect(edge, "source", edge.source);
    }
    return [...result.values()];
}

// Start with the work explicitly linked to this article. Follow containment
// downwards only, so a project's context never spreads to sibling projects.
export function workSummary(owner, edges) {
    const work = new Set();
    if (owner.type === "experience") work.add(owner.id);
    const children = new Map();
    for (const edge of edges) {
        if (edge.type === "contains") {
            if (!children.has(edge.source.id)) children.set(edge.source.id, []);
            children.get(edge.source.id).push(edge);
        } else if (edge.source.id === owner.id &&
            ["employment", "assignment", "consultancy", "clientAssignment"].includes(edge.type)) {
            work.add(edge.target.id);
        } else if (edge.target.id === owner.id && edge.type === owner.type) {
            work.add(edge.source.id);
        }
    }
    const projects = [];
    // Set iteration visits newly added children, including nested projects.
    for (const id of work) {
        for (const { source, target } of children.get(id) ?? []) {
            if (work.has(target.id)) continue;
            work.add(target.id);
            projects.push({ source, target });
        }
    }
    const skills = new Map();
    for (const edge of edges) {
        if (edge.type !== "applied" || !work.has(edge.source.id)) continue;
        const id = edge.target.id;
        if (!skills.has(id))
            skills.set(id, { type: "workSkill", source: owner, target: edge.target, sources: [], keySkill: false });
        const skill = skills.get(id);
        skill.sources.push(edge);
        skill.keySkill ||= edge.keySkill;
    }
    return { projects, skills: [...skills.values()].sort((a, b) => a.target.label.localeCompare(b.target.label)) };
}

function renderGraph(container, data, canonicalPath, d3, stories, routes) {
    const allNodes = data.nodes.map(n => ({ ...n }));
    const allEdges = data.edges.map(e => ({ ...e }));
    // A shared story has one canvas node. Reading it opens its existing article anchor.
    for (const { story, owners, destination } of stories) {
        const id = `story:${story.id}`;
        allNodes.push({
            id, type: "story", label: story.title, description: story.paragraphs[0],
            category: story.topics?.join(" · "), period: story.period || destination.period,
            destination: destination.id, hash: `#story-${story.id}`
        });
        const targets = new Set([...owners.map(n => n.id), ...(story.skills ?? []).map(name => `skill:${name}`)]);
        for (const target of targets) allEdges.push({ source: id, target, type: "story" });
    }
    const relationLabels = { ...structural };
    for (const [type, { forward, reverse }] of Object.entries(data.relationships))
        relationLabels[type] = [forward, reverse];

    const names = e => relationLabels[relation(e)] ?? relationLabels.Related;
    const directional = e => e.type === "related" ? data.relationships[e.relationshipType]?.directional
        : ["influenced", "forkedFrom", "mergedBackInto", "partiallyMergedBackInto", "integratedInto", "rewriteOf", "continued", "assessment", "ledToRole", "clientCaseFor"].includes(e.type);

    // Resolve work-project context from the complete graph, before filtering.
    const nodesById = new Map(allNodes.map(n => [n.id, n]));
    const roles = data.experienceIdsInCareerOrder.map(id => nodesById.get(id));
    // Canvas filters must not remove evidence or project links from articles.
    const articleEdges = data.edges.map(e => ({
        ...e, source: nodesById.get(e.source), target: nodesById.get(e.target)
    }));
    for (const edge of allEdges) {
        if (edge.type === "origin" || edge.type === "assessment") {
            const target = nodesById.get(endpoint(edge.target));
            nodesById.get(endpoint(edge.source)).projectCompany = target.company ?? target.label;
            continue;
        }
        if (edge.type !== "contains") continue;
        const parent = nodesById.get(endpoint(edge.source));
        const project = nodesById.get(endpoint(edge.target));
        if (parent?.type === "independent-project") {
            project.parentProject = parent.label;
            continue;
        }
        if (parent?.type !== "experience" || project?.type !== "project") continue;
        project.role = experienceLabel(parent);
        project.company ||= parent.company;
        project.companyId ||= parent.companyId;
        project.employer ||= parent.employer;
        project.employerId ||= parent.employerId;
    }

    // Resolve aliases after projects inherit the role's company and consulting employer.
    const aliases = new Map(Object.entries(data.companyAliases));
    for (const node of allNodes) {
        const companies = node.type === "company" ? [node.label] : [node.company, node.employer, node.projectCompany];
        node.aliases = node.type === "role" ? (node.roleAliases ?? []).map(name => ({ name }))
            : node.type === "skill"
            ? (node.article?.skillAliases ?? []).map(name => ({ name }))
            : companies.flatMap(name => aliases.get(name?.trim()) ?? []);
    }

    // Include the period when the same role or project occurs more than once.
    const labelCounts = d3.rollup(allNodes, group => group.length, experienceLabel);
    function completionLabel(node) {
        const name = experienceLabel(node);
        return node.period && labelCounts.get(name) > 1 ? `${name} · ${node.period}` : name;
    }
    const completions = new Map(allNodes.map(node => [completionLabel(node).toLowerCase(), node]));

    const width = Math.max(container.clientWidth, 300);
    const height = 650;

    const root = d3.select(container);
    root.selectAll("*").remove();

    const markerId = `skill-graph-arrow-${++graphSequence}`;
    const frame = root.append("div").attr("class", "graph-frame").attr("id", markerId + "-frame");
    const storyMenu = storyIndex(container, stories, openArticle);
    const controls = root.insert("div", ".graph-frame")
        .attr("class", "graph-controls");

    const enabledTypes = new Set(Object.keys(colors));

    let keySkillsOnly = false;
    let displayMode = "selected";
    const relationKeys = Object.keys(relationLabels);
    const enabledRelations = new Set(relationKeys);
    let selectedId = null;
    let readingArticle = false;
    let storyHash = "";
    let simulation;
    let restoring = true;
    let pendingCenter = false;
    const mobileLabelLimit = 10;
    let manualZoom = null;
    const typeKeys = Object.keys(colors);
    const defaultTypes = ["experience", "skill"];
    const typeInputs = new Map();
    let scrollFrame;

    function readState(p = new URL(location.href).searchParams) {
        const route = routes.current();
        selectedId = route?.id ?? nodesById.get(p.get("node"))?.id ?? null;
        storyHash = route && location.hash.startsWith("#story-") ? location.hash : "";
        readingArticle = !!route || (!!selectedId && nodesById.get(selectedId).type !== "story" && location.hash === "#article");
        displayMode = ["simple", "selected", "all"].includes(p.get("mode")) ? p.get("mode") : "selected";
        keySkillsOnly = p.get("key") === "1";
        for (const [set, keys, param] of [[enabledTypes, typeKeys, "types"], [enabledRelations, relationKeys, "relations"]]) {
            set.clear();
            const values = p.has(param) ? p.get(param).split(",") : param === "types" ? defaultTypes : keys;
            for (const key of keys) if (values.includes(key)) set.add(key);
        }
        if (selectedId && !readingArticle) enabledTypes.add(nodesById.get(selectedId).type);
        return p.get("q") ?? "";
    }
    function stateUrl(path = canonicalPath, articleView = readingArticle, nodeId = selectedId, hash = "") {
        const url = new URL(location.href);
        url.pathname = articleView && nodeId ? nodesById.get(nodeId).articlePath : path;
        url.hash = articleView ? hash : "";
        const p = url.searchParams;
        for (const key of ["node", "mode", "key", "types", "relations", "q"]) p.delete(key);
        if (nodeId && !articleView) p.set("node", nodeId);
        if (displayMode !== "selected") p.set("mode", displayMode);
        if (keySkillsOnly) p.set("key", "1");
        if (enabledTypes.size !== defaultTypes.length || defaultTypes.some(type => !enabledTypes.has(type)))
            p.set("types", typeKeys.filter(k => enabledTypes.has(k)).join(","));
        if (enabledRelations.size !== relationKeys.length) p.set("relations", relationKeys.filter(k => enabledRelations.has(k)).join(","));
        if (search.property("value")) p.set("q", search.property("value"));
        return url.href;
    }
    // Disclosures belong to the current history entry, not the shared URL.
    function saveView(scrollY) {
        const graphView = {
            scrollY,
            manualZoom,
            transform: { ...d3.zoomTransform(svg.node()) },
            specializations: article.selectAll(".graph-specialization input:checked").nodes().map(el => el.value),
            exampleFacets: article.selectAll(".graph-facets input:checked").nodes().map(el => el.value),
            exampleFilters: article.selectAll("[data-example-filter]:checked").nodes()
                .map(el => el.dataset.exampleFilter),
            groups: article.selectAll("details[open], button[data-group][aria-pressed=true]")
                .nodes().map(el => el.dataset.group)
        };
        history.replaceState({ ...history.state, graphView }, "");
    }

    function syncUrl() {
        if (restoring) return;

        const url = stateUrl(canonicalPath, readingArticle, selectedId, storyHash);
        if (url === location.href) return;

        // Opening an article is a navigation even when the node stays the same.
        const current = new URL(location.href);
        const sameNode = (routes.current()?.id ?? current.searchParams.get("node")) === selectedId;
        if (!sameNode || current.pathname !== new URL(url).pathname || current.hash !== new URL(url).hash) {
            saveView(window.scrollY);
            const graphView = sameNode ? { transform: history.state.graphView.transform, manualZoom } : null;
            history.pushState({ ...history.state, cvReading: null, cvReturn: null, graphView }, "", url);
        } else {
            history.replaceState(history.state, "", url);
        }
    }
    const initialQuery = readState();

    const toolbar = controls.append("div").attr("class", "graph-toolbar");
    const field = toolbar.append("div").attr("class", "graph-search");
    field.append("label").attr("for", markerId + "-search").text("Search");
    const listId = markerId + "-suggestions";
    const search = field.append("input").attr("id", markerId + "-search")
        .attr("type", "search").attr("role", "combobox").attr("autocomplete", "off")
        .attr("aria-autocomplete", "list").attr("aria-controls", listId).attr("aria-expanded", "false")
        .attr("class", "form-control")
        .attr("placeholder", "Separate terms with commas…").property("value", initialQuery);
    const matches = field.append("div").attr("class", "graph-matches").property("hidden", true);
    const matchCount = matches.append("small").attr("role", "status");
    const results = matches.append("div").attr("role", "listbox").attr("id", listId)
        .attr("aria-label", "CV suggestions");
    let activeIndex = -1;

    function dropdown(title, parent = toolbar) {
        const group = parent.append("div").attr("class", "dropdown graph-dropdown");
        const id = markerId + "-" + title.replaceAll(" ", "-");
        group.append("label").attr("for", id).text(title);
        const button = group.append("button").attr("id", id).attr("type", "button")
            .attr("class", "form-select text-start")
            .attr("data-bs-toggle", "dropdown").attr("data-bs-auto-close", "outside")
            .attr("aria-expanded", "false");
        const menu = group.append("div").attr("class", "dropdown-menu p-2")
            .attr("role", "group").attr("aria-label", title);
        return { group, button, menu };
    }
    function exampleFilter(parent, kind, choices, active, onChange) {
        const branches = kind === "specialization";
        const noun = kind === "work context" ? "contexts" : kind + "s";
        const { group, button, menu } = dropdown(`Filter by ${kind}`, parent);
        group.classed("graph-facet-label", true).classed(branches ? "graph-specialization" : "graph-facets", true);
        button.classed("graph-example-facet", true);
        const actions = menu.append("div").attr("class", "d-flex align-items-center justify-content-between");
        actions.append("small").attr("class", "ps-2").text(branches ? "Match any selection" : `Match all selected ${noun}`);
        const reset = actions.append("button").attr("type", "button").attr("class", "btn btn-link btn-sm")
            .text("Clear").on("click", () => {
                options.selectAll("input").property("checked", false);
                update();
                search.node().focus();
            });
        const search = menu.append("input").attr("type", "search").attr("class", "form-control mb-2")
            .attr("aria-label", `Search ${noun}`).attr("placeholder", `Search ${noun}…`)
            .attr("autocomplete", "off").on("input", filterOptions).on("keydown", navigate);
        const options = menu.append("div").attr("class", "graph-facet-options");
        const rows = options.selectAll("label").data(choices).join("label").attr("class", "graph-category");
        rows.append("span").text(d => `${d.label} (${d.count})`);
        rows.append("input").attr("type", "checkbox").attr("class", "form-check-input m-0")
            .attr("value", d => d.id).property("checked", d => active.has(d.id)).on("change", update);
        const status = menu.append("small").attr("role", "status").attr("class", "visually-hidden");
        let matches = rows.nodes();
        let index = -1;
        function highlight(next) {
            index = next;
            const current = matches[index];
            rows.classed("graph-suggestion", function () { return this === current; });
            status.classed("visually-hidden", matches.length > 0).text(!matches.length ? `No matching ${noun}`
                : current ? `${current.textContent}. Enter to ${current.querySelector("input").checked ? "remove" : "select"}.` : "");
            current?.scrollIntoView({ block: "nearest" });
        }
        function filterOptions() {
            const query = search.property("value").trim().toLowerCase();
            function rank(d) {
                const names = [d.label, ...(nodesById.get(d.id)?.article?.skillAliases ?? [])].map(n => n.toLowerCase());
                if (names.includes(query)) return 0;
                if (names.some(n => n.startsWith(query))) return 1;
                return names.some(n => n.includes(query)) ? 2 : 3;
            }
            const ranks = new Map(choices.map(choice => [choice, rank(choice)]));
            const sorted = rows.sort((a, b) => ranks.get(a) - ranks.get(b));
            matches = sorted.classed("d-none", d => ranks.get(d) === 3).filter(d => ranks.get(d) < 3).nodes();
            options.property("scrollTop", 0);
            highlight(query && matches.length ? 0 : -1);
        }
        function navigate(event) {
            if (event.isComposing || !matches.length) return;
            if (event.key === "Enter" && index >= 0) {
                event.preventDefault();
                matches[index].querySelector("input").click();
            } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                event.preventDefault();
                const down = event.key === "ArrowDown";
                highlight(index < 0 ? (down ? 0 : matches.length - 1) :
                    (index + (down ? 1 : -1) + matches.length) % matches.length);
            }
        }
        function resetSearch() {
            search.property("value", "");
            filterOptions();
        }
        group.node().addEventListener("hidden.bs.dropdown", resetSearch);
        function update() {
            active.clear();
            for (const input of options.selectAll("input:checked").nodes()) active.add(input.value);
            if (search.property("value") || index >= 0) {
                resetSearch();
                search.node().focus();
            }
            summarize();
            onChange();
        }
        function summarize() {
            const labels = choices.filter(choice => active.has(choice.id)).map(choice => choice.label);
            const summary = labels.length > 2 ? `${labels.length} ${noun} selected` : labels.join(", ");
            button.text(summary || (branches ? "All examples" : `All ${noun}`)).attr("title", labels.join(", ") || null);
            reset.property("disabled", !active.size);
        }
        summarize();
    }

    const { button: categories, menu: filters } = dropdown("Categories");
    const actions = filters.append("div").attr("class", "d-flex justify-content-between border-bottom");
    for (const [label, types] of [["Select all", typeKeys], ["Select none", []]]) {
        actions.append("button").attr("type", "button").attr("class", "btn btn-link btn-sm")
            .text(label).on("click", () => {
                enabledTypes.clear();
                for (const type of types) enabledTypes.add(type);
                render({ preservePositions: true });
            });
    }
    const labels = {
        role: "Professional roles",
        skill: "Skills",
        experience: "Experience",
        company: "Companies",
        education: "Education",
        project: "Work projects",
        "independent-project": "Standalone projects",
        context: "Work contexts",
        industry: "Industries",
        story: "Stories"
    };

    for (const [type, color] of Object.entries(colors)) {
        const label = filters.append("label").attr("class", "graph-category");
        label.append("span").attr("class", "graph-legend-dot").style("background", color);
        label.append("span").text(labels[type]);
        const input = label.append("input").attr("class", "form-check-input m-0")
            .attr("type", "checkbox").on("change", function () {
                this.checked ? enabledTypes.add(type) : enabledTypes.delete(type);
                render({ preservePositions: true });
            });
        typeInputs.set(type, input);
    }

    const { button: relationships, menu: advanced } = dropdown("Relationships");
    advanced.classed("graph-advanced", true);
    advanced.append("label").attr("for", markerId + "-mode").text("Show labels");
    const mode = advanced.append("select")
        .attr("class", "form-select form-select-sm graph-mode")
        .attr("id", markerId + "-mode")
        .on("change", function () { displayMode = this.value; stopMovement(); highlight(); });
    mode.selectAll("option").data([["simple", "Simple overview"], ["selected", "Automatic"], ["all", "All relationships"]])
        .join("option").attr("value", d => d[0]).text(d => d[1]);
    mode.property("value", displayMode);
    const keyFilter = advanced.append("label").attr("class", "graph-category");
    keyFilter.append("span").text("Key skills only");
    const keyInput = keyFilter.append("input").attr("class", "form-check-input m-0")
        .attr("type", "checkbox").property("checked", keySkillsOnly)
        .on("change", function () {
            keySkillsOnly = this.checked;
            render({ preservePositions: true });
        });

    const relationFilters = advanced.append("div").attr("class", "graph-filters border-top");
    const relationInputs = relationFilters.selectAll("label")
        .data(relationKeys)
        .join("label").attr("class", "graph-category");
    relationInputs.append("span").text(type => type === "story" ? "Stories" : relationLabels[type][0]);
    relationInputs.append("input").attr("class", "form-check-input m-0").attr("type", "checkbox").property("checked", d => enabledRelations.has(d))
        .on("change", function (_, type) {
            this.checked ? enabledRelations.add(type) : enabledRelations.delete(type);
            render({ preservePositions: true });
        });
    advanced.append("button").attr("type", "button").attr("class", "btn btn-sm btn-outline-secondary mt-2")
        .text("Select all relationships").on("click", () => {
            for (const type of relationKeys) enabledRelations.add(type);
            relationInputs.select("input").property("checked", true);
            render({ preservePositions: true });
        });
    controls.append("small").attr("class", "graph-hint graph-mouse-hint")
        .text("Click to select · Double-click to read · Drag to pan · Scroll to zoom");
    controls.append("small").attr("class", "graph-hint graph-touch-hint")
        .text("Tap to select · Drag to pan · Pinch to zoom");
    const selection = frame.append("div").attr("class", "graph-selection");
    const selectionText = selection.append("div").attr("role", "status").attr("aria-atomic", "true");
    const selectionTitle = selectionText.append("strong");
    const selectionContext = selectionText.append("small");
    const readArticle = selection.append("a").attr("class", "btn btn-sm btn-outline-secondary")
        .text("Read article").on("click", event => {
            if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
            event.preventDefault();
            openArticle(selectedId);
        });

    const svg = frame.append("svg")
        .attr("tabindex", -1)
        .attr("viewBox", [0, 0, width, height])
        .attr("class", "graph-svg")
        .attr("aria-label", "CV graph");

    svg.append("defs").append("marker")
        .attr("id", markerId).attr("viewBox", "0 -4 8 8")
        .attr("refX", 8).attr("refY", 0).attr("markerWidth", 7).attr("markerHeight", 7)
        .attr("orient", "auto").attr("markerUnits", "userSpaceOnUse")
        .append("path").attr("d", "M0,-4L8,0L0,4Z").attr("fill", "currentColor");
    const viewport = svg.append("g");

    let lastScale = 1;
    const zoom = d3.zoom()
        .scaleExtent([0.1, 5])
        .on("zoom", event => {
            if (event.sourceEvent) {
                if (event.transform.k !== lastScale) manualZoom = event.transform.k;
                pendingCenter = false;
                hidePreview();
            }
            lastScale = event.transform.k;
            viewport.attr("transform", event.transform);
            svg.classed("graph-zoomed", event.transform.k >= 2);
        });

    svg.call(zoom);

    toolbar.append("button").attr("type", "button")
        .attr("class", "btn btn-link")
        .text("Reset view")
        .on("click", () => {
            manualZoom = null;
            svg.transition()
                .duration(350)
                .call(zoom.transform, d3.zoomIdentity);

            pendingCenter = false;
            svg.style("margin-top", null);
            applyControls(new URLSearchParams());
            render();
        });

    const share = toolbar.append("button").attr("type", "button")
        .attr("class", "btn btn-link").text("Share view")
        .on("click", async () => {
            const url = stateUrl(canonicalPath);
            try {
                await navigator.clipboard.writeText(url);
                shareStatus.text("Link copied.");
            } catch {
                shareStatus.text("Copy the link below:");
                shareLink.property("value", url).style("display", null).node().select();
            }
        });
    const shareStatus = controls.append("small").attr("role", "status").attr("class", "graph-hint");
    const shareLink = controls.append("input").attr("class", "form-control form-control-sm")
        .attr("aria-label", "Shareable graph link").attr("readonly", true).style("display", "none");
    function centerOn(x, y, scale) {
        svg.interrupt().call(zoom.transform, d3.zoomIdentity
            .translate(width / 2, height / 2).scale(manualZoom ?? scale).translate(-x, -y));
    }

    function centerSelected() {
        const node = nodes?.find(n => n.id === selectedId);
        if (node && Number.isFinite(node.x) && Number.isFinite(node.y)) centerOn(node.x, node.y, 1.5);
    }

    function followSelection() {
        pendingCenter = simulation.alpha() > simulation.alphaMin();
        centerSelected();
    }

    function stopMovement() {
        pendingCenter = false;
        svg.interrupt();
        if (simulation.alpha() > 0) {
            simulation.stop().alpha(0);
            nodeSelection.attr("transform", d => `translate(${d.x},${d.y})`);
            placeOverviewLabels();
        }
    }

    function showSelection() {
        // A story link can lead to a node type hidden on the canvas.
        const type = nodesById.get(selectedId)?.type;
        if (!readingArticle && type && !enabledTypes.has(type)) {
            enabledTypes.add(type);
            render({ preservePositions: !readingArticle });
        } else {
            highlight();
        }
    }

    function selectNode(id) {
        // Keep the viewport still while exploring neighboring nodes.
        pendingCenter = false;
        selectedId = id;
        showSelection();
    }

    function selectMatch(node) {
        const { before, after } = currentTerm();
        const prefix = [...before, completionLabel(node)].join(", ") + ", ";
        search.property("value", prefix + (after.length ? after.join(", ") + ", " : ""));
        stopMovement();
        selectNode(node.id);
        // Pan once on explicit completion, including all committed terms and their visible neighbors.
        const [left, right] = d3.extent(highlightedNodes, d => d.x);
        const [top, bottom] = d3.extent(highlightedNodes, d => d.y);
        centerOn((left + right) / 2, (top + bottom) / 2, width < 768 ? 1.5 : 1.3);
        const input = search.node();
        input.focus({ preventScroll: true });
        input.setSelectionRange(prefix.length, prefix.length);
        closeSuggestions();
    }

    function openArticle(id, hash = "") {
        cancelAnimationFrame(scrollFrame);
        const node = nodesById.get(id);
        if (node.type === "story") return openArticle(node.destination, node.hash);
        storyHash = hash;
        const changed = selectedId !== id;
        selectedId = id;
        readingArticle = true;
        showSelection();
        if (changed && enabledTypes.has(node.type)) {
            followSelection();
        }
        if (!focusStory()) reveal(article, article.select("h1"));
    }

    function reveal(target, focus = target) {
        focus.node().focus({ preventScroll: true });
        target.node().scrollIntoView({ block: "start", behavior: "instant" });
    }

    const edgeLayer = viewport.append("g");
    const labelLayer = viewport.append("g").attr("class", "graph-edge-labels");
    const nodeLayer = viewport.append("g");

    const article = root.append("article").attr("id", "article").attr("class", "graph-info")
        .attr("aria-labelledby", markerId + "-title");

    function renderSelection(selected, connectionCount, indirect) {
        controls.property("hidden", readingArticle);
        if (storyMenu) storyMenu.hidden = readingArticle;
        const page = readingArticle ? selected : null;
        renderDetails(page);
        routes.notify(page);
        if (readingArticle) return;

        const browsing = !selected && enabledTypes.size > 0;
        selection.property("hidden", browsing && !svg.node().style.marginTop);
        selectionTitle.text(selected ? experienceLabel(selected) : browsing ? "Select a node" : "No categories selected");
        
        selectionContext.text("");

        const context = selectionContext.node();

        if (selected) {
            context.append(nodeKind(selected));

            if (selected.type === "skill") {
                const indicator = renderSkillLevel(
                    context, selected.level, selected.proficiencyLabel);

                if (indicator)
                    indicator.before(" · ");
            } else if (selected.period) {
                context.append(" · ", selected.period);
            }

            const fields = [
                selected.article?.specializationHint,
                connectionCount === 1
                    ? "1 connection"
                    : `${connectionCount} connections`,
                indirect.length && indirect.length + " via hidden nodes"
            ].filter(Boolean);

            for (const field of fields)
                context.append(" · ", field);
        } else {
            context.textContent = browsing
                ? "Select a position or skill to explore its connections."
                : "Choose a category to show nodes.";
        }

        readArticle.property("hidden", !selected)
            .text(selected?.type === "story" ? "Read story" : "Read article")
            .attr("href", selected ? stateUrl(canonicalPath, true, selected.destination ?? selected.id, selected.hash) : null);
    }

    function revealLinkedArticle() {
        if (!readingArticle) return;
        scrollFrame = requestAnimationFrame(() => {
            if (readingArticle && !restoreReading(article.node()) && !focusStory()) reveal(article, article.select("h1"));
        });
    }

    function backToGraph(parent) {
        const hasSource = appendReturnLink(parent.node(), location.pathname);
        const button = parent.append("button").attr("class", "graph-return").attr("type", "button")
            .on("click", () => {
                readingArticle = false;
                const storyId = storyHash.replace(/^#story-/, "story:");
                if (enabledTypes.has("story") && nodesById.has(storyId)) selectedId = storyId;
                storyHash = "";
                showSelection();
                // Reserve the bar once on return, keeping the canvas stable during later searches.
                svg.style("margin-top", selection.node().offsetHeight + "px");
                followSelection();
                // The sticky selection bar can already be pinned above the visible frame.
                reveal(frame, svg);
            });
        if (!hasSource) button.append("span").attr("aria-hidden", "true").text("← ");
        button.node().append(hasSource ? "View in graph" : "Back to graph");
    }

    let links;
    let nodes;
    let linkSelection;
    let nodeSelection;
    let edgeLabels;

    // Reuse one tooltip for pointer and keyboard previews.
    const preview = root.append("div")
        .attr("class", "popover graph-node-preview")
        .attr("id", `${markerId}-preview`)
        .attr("role", "tooltip").style("display", "none");
    let previewAnchor = null;
    let previewTimer;
    function hidePreview() {
        clearTimeout(previewTimer);
        previewAnchor?.removeAttribute("aria-describedby");
        previewAnchor = null;
        preview.style("display", "none");
    }
    function positionPreview() {
        if (!previewAnchor) return;
        const a = (previewAnchor.querySelector("circle") ?? previewAnchor).getBoundingClientRect();
        const b = preview.node().getBoundingClientRect();
        const margin = 8;
        const right = a.right + 12;
        let left = right + b.width <= window.innerWidth - margin ? right : a.left - b.width - 12;
        let top = a.top + (a.height - b.height) / 2;
        if (left < margin) {
            left = a.left + (a.width - b.width) / 2;
            top = a.bottom + b.height + 16 <= window.innerHeight ? a.bottom + 8 : a.top - b.height - 8;
        }
        preview.style("left", `${Math.max(margin, Math.min(left, window.innerWidth - b.width - margin))}px`)
            .style("top", `${Math.max(margin, Math.min(top, window.innerHeight - b.height - margin))}px`);
    }
    function showPreview(anchor, d) {
        hidePreview();
        previewAnchor = anchor;
        anchor.setAttribute("aria-describedby", preview.attr("id"));
        preview.selectAll("*").remove();
        const header = preview.append("div").attr("class", "popover-header");
        appendKind(header, d);
        header.append("div").text(d.label);

        const body = preview.append("div").attr("class", "popover-body");
        if (displayMode === "selected" && selectedId && selectedId !== d.id) {
            const relations = links.filter(e =>
                (e.source.id === selectedId && e.target.id === d.id) ||
                (e.target.id === selectedId && e.source.id === d.id));
            for (const edge of relations) {
                const label = edge.viaLabel ?? names(edge)[edge.source.id === d.id ? 0 : 1];
                body.append("div").attr("class", "graph-preview-fact")
                    .text(label + " · " + experienceLabel(nodesById.get(selectedId)));
            }
        }
        appendPreviewSummary(body, d);
        preview.style("display", "block");
        positionPreview();
    }

    function appendPreviewSummary(body, d) {
        if (d.type === "skill")
            renderSkillLevel(body.node(), d.level, d.proficiencyLabel, { expanded: true });
        appendMetadata(body.node(), d, { includeProjectType: d.type !== "independent-project" });
        if (d.article?.specializationHint)
            body.append("div").attr("class", "graph-preview-fact").text(d.article.specializationHint);
        if (d.description)
            body.append("p").attr("class", "graph-preview-description").text(d.description);
        const summary = d.type === "skill" && d.article?.experienceSummary?.trim();
        if (summary)
            body.append("p").attr("class", "graph-preview-description").text(summary);
        appendPreviewFacts(body, d);
    }

    // Article badges and graph previews use the same unfiltered application counts.
    const applicationsBySkill = d3.group(allEdges.filter(e => e.type === "applied"), e => e.target);
    function applicationSummary(id) {
        const skills = [id, ...(nodesById.get(id)?.article?.specializations ?? [])];
        const work = new Set(skills.flatMap(skill => applicationsBySkill.get(skill) ?? []).map(e => e.source));
        if (!work.size) return null;
        const roles = [...work].filter(source => nodesById.get(source).type === "experience").length;
        const projects = work.size - roles;
        return "Applied in " + [
            roles && `${roles} ${roles === 1 ? "position" : "positions"}`,
            projects && `${projects} ${projects === 1 ? "project" : "projects"}`
        ].filter(Boolean).join(" and ");
    }

    // Summarize the full CV even when graph filters hide some connections.
    function appendPreviewFacts(body, node) {
        const connections = allEdges.filter(e => e.source === node.id || e.target === node.id);
        const other = e => nodesById.get(e.source === node.id ? e.target : e.source);
        const applications = connections.filter(e => e.type === "applied");
        const fact = text => body.append("div").attr("class", "graph-preview-fact").text(text);

        if (node.type === "story") {
            list("From", connections.map(other).filter(n => n.type !== "skill").map(experienceLabel));
            list("Skills", connections.map(other).filter(n => n.type === "skill").map(n => n.label));
        } else if (node.type === "skill") {
            const summary = applicationSummary(node.id);
            if (summary) fact(summary);
            else list("Related skills", connections.filter(e => e.type === "related").map(e => other(e).label));
        } else if (node.type === "education") {
            list("School projects", connections.filter(e => e.type === "coursework").map(e => other(e).label));
        } else if (node.type === "company") {
            for (const edge of connections.slice(0, 3)) {
                const role = other(edge);
                const title = edge.type === "consultancy" ? experienceLabel(role) : role.label;
                fact([title, role.period].filter(Boolean).join(" · "));
            }
            if (connections.length > 3) fact(`+${connections.length - 3} more`);
        } else if (node.type === "industry" || node.type === "context") {
            list("Companies", connections.map(e => other(e).company));
        } else {
            const key = applications.filter(e => e.keySkill);
            list(key.length ? "Key skills" : "Skills", (key.length ? key : applications).map(e => other(e).label));
        }

        function list(label, items) {
            const names = [...new Set(items.filter(Boolean))];
            if (!names.length) return;
            const row = body.append("div").attr("class", "graph-preview-fact");
            row.append("strong").text(label);
            row.append("span").text(names.slice(0, 4).join(", ") + (names.length > 4 ? ` +${names.length - 4}` : ""));
        }
    }

    function queuePreview(anchor, d) {
        hidePreview();
        previewTimer = setTimeout(() => showPreview(anchor, d), 300);
    }
    function onPreviewScroll() {
        // Keyboard focus can scroll the node into view after the focus event.
        if (previewAnchor === document.activeElement) {
            const rect = previewAnchor.getBoundingClientRect();
            if (rect.bottom > 0 && rect.top < window.innerHeight) {
                positionPreview();
                return;
            }
        }
        hidePreview();
    }
    window.addEventListener("scroll", onPreviewScroll, true);
    window.addEventListener("resize", hidePreview);

    function experienceLabel(d) {
        if (d.type !== "experience" || !d.company) return d.label;
        return `${d.label} · ${d.company}`;
    }

    // In a dense overview, give each label room on either side of its node.
    // Keep all nodes accessible, even when neither side has space for text.
    let highlightedNodes = [];
    let overviewLabels = [];
    function placeOverviewLabels() {
        if (!overviewLabels.length) return;
        const selected = nodesById.get(selectedId);
        const halfWidth = (width / 2 - 12) / (width < 768 ? 1.4 : 1);
        const occupied = (highlightedNodes.length ? highlightedNodes : nodes).map(d => {
            const r = radius(d) + 2;
            return { left: d.x - r, right: d.x + r, top: d.y - r, bottom: d.y + r };
        });
        for (const { node, label, width, height } of overviewLabels) {
            const gap = radius(node) + 5;
            const outward = selected && node.x < selected.x ? -1 : 1;
            const right = { x: gap, y: 0 };
            const left = { x: -gap - width, y: 0 };
            const candidates = outward === 1 ? [right, left] : [left, right];
            if (selected && Math.abs(node.x - selected.x) < halfWidth) {
                const x = Math.max(selected.x - halfWidth + 2 - node.x,
                    Math.min(-width / 2, selected.x + halfWidth - 2 - width - node.x));
                candidates.push({ x, y: -gap - height / 2 }, { x, y: gap + height / 2 });
            }
            const placements = candidates.map(({ x, y }) => {
                const left = node.x + x, top = node.y + y - height / 2 - 1;
                return { x, y, left, right: left + width, top, bottom: top + height + 2 };
            });
            const available = placements.filter(pos => !occupied.some(box =>
                pos.left < box.right && pos.right > box.left && pos.top < box.bottom && pos.bottom > box.top));
            const position = available.find(pos => !selected ||
                (pos.left >= selected.x - halfWidth && pos.right <= selected.x + halfWidth))
                ?? available[0] ?? (node === selected ? placements[0] : null);
            if (position) occupied.push(position);
            label.classed("graph-crowded", !position)
                .attr("transform", position && (position.x !== gap || position.y) ? `translate(${position.x - gap},${position.y})` : null);
        }
    }

    function updateNodeLabels(focused, neighbors, active) {
        highlightedNodes = active ? nodes.filter(node => neighbors.has(node.id)) : [];
        // Keep search hits and the selected node legible in a narrow overview.
        nodeSelection.classed("graph-priority", d => active
            ? focused.has(d.id) || (neighbors.has(d.id) && (neighbors.size <= mobileLabelLimit || d.type === "skill"))
            : d.type === "skill" && d.level === 5)
            .classed("graph-label-link", d => active && neighbors.has(d.id));
        overviewLabels = [];
        nodeSelection.select("text").attr("display", d => active && !neighbors.has(d.id) ? "none" : null)
            .classed("graph-crowded", false).attr("transform", null).each(function (d) {
            const label = d3.select(this);
            const x = radius(d) + 5;
            const companyVisible = d.companyId && links.some(e =>
                endpoint(e.source) === d.companyId && endpoint(e.target) === d.id) &&
                (!active || neighbors.has(d.companyId));
            const emphasized = active && neighbors.has(d.id);
            const lines = [d.label];
            if (d.type === "experience") {
                if (d.company && (!companyVisible || emphasized)) lines.push(d.company);
                if (d.period && (emphasized || !companyVisible)) lines.push(d.period);
            } else if (d.type === "project") {
                lines.push(d.company || "Work project");
                if (d.period) lines.push(d.period);
            } else if (d.type === "independent-project") {
                lines.push(d.parentProject || d.projectTypeLabel || "Standalone project");
                if (d.period) lines.push(d.period);
            }
            label.attr("dy", null).selectAll("tspan").data(lines).join("tspan")
                .attr("x", x)
                .attr("y", (_, i) => (i - (lines.length - 1) / 2) * 12 + 3)
                .attr("font-size", (_, i) => i === 0 ? 10 : 9)
                .attr("fill", (_, i) => i === 0 ? "currentColor" : "var(--bs-secondary-color)")
                .text(line => line);
        });
        if (active || nodes.length > 40) {
            nodeSelection.select("text").each(function (node) {
                if (active && !neighbors.has(node.id)) return;
                const { width, height } = this.getBBox();
                if (width) overviewLabels.push({ node, label: d3.select(this), width, height });
            });
            overviewLabels.sort((a, b) => Number(b.node.id === selectedId) - Number(a.node.id === selectedId)
                || Number(focused.has(b.node.id)) - Number(focused.has(a.node.id))
                || radius(b.node) - radius(a.node));
            placeOverviewLabels();
        }
    }

    function radius(d) {
        if (d.type === "skill")
            return 5 + (d.level ?? 1) * 1.8;

        return d.type === "company" ? 15 : d.type === "experience" ? 13 : 11;
    }

    function edgePoint(d, target) {
        const a = target ? d.target : d.source;
        const b = target ? d.source : d.target;
        const dx = b.x - a.x, dy = b.y - a.y;
        const distance = Math.hypot(dx, dy) || 1;
        const inset = Math.min(radius(a) + 2, distance / 2);
        return { x: a.x + dx / distance * inset, y: a.y + dy / distance * inset };
    }

    function render({ preservePositions = false } = {}) {
        if (preservePositions) stopMovement();
        hidePreview();
        simulation?.stop();

        const count = enabledTypes.size;
        const [first] = enabledTypes;
        categories.text(!count ? "No categories" : count === 1 ? labels[first] :
            count === typeKeys.length ? "All categories" : `${count} of ${typeKeys.length} selected`);
        relationships.text(enabledRelations.size === relationKeys.length
            ? (keySkillsOnly ? "Key skills only" : "All types") : `${enabledRelations.size} of ${relationKeys.length} selected`);
        for (const [type, input] of typeInputs) input.property("checked", enabledTypes.has(type));
        nodes = allNodes.filter(n =>
            enabledTypes.has(n.type));

        const ids = new Set(nodes.map(n => n.id));

        links = canvasEdges(allEdges, ids, enabledRelations, keySkillsOnly);
        for (const link of links) {
            if (!link.via) continue;
            const via = link.via.map(id => nodesById.get(id));
            const kinds = new Set(via.map(node => node.type));
            const label = node => node.type === "experience" ? "Position"
                : node.type === "project" ? "Project" : nodeKind(node);
            link.description = via.map(node => label(node) + " · " + experienceLabel(node)).join("\n");
            link.viaLabel = kinds.size === 1 ? "Via " + label(via[0]).toLowerCase()
                : kinds.size === 2 && kinds.has("experience") && kinds.has("project")
                    ? "Via position & project" : "Indirect";
        }

        if (!readingArticle && !ids.has(selectedId))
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
                d.via ? "7 4" : d.type === "related" ? "3 3" : null);

        linkSelection.selectAll("title")
            .data(d => [d])
            .join("title")
            .text(d => [d.viaLabel ?? names(d)[0], d.description].filter(Boolean).join(" — "));

        // Relationships between the same two nodes share a midpoint.
        const pairs = d3.group(links, d => JSON.stringify([d.source, d.target].sort()));
        for (const pair of pairs.values())
            pair.forEach((edge, index) => edge.labelOffset = index === 0 ? "-4" : `${index * 1.4 - 0.3}em`);

        edgeLabels = labelLayer.selectAll("text").data(links, edgeKey).join("text")
            .attr("class", "graph-edge-label").attr("text-anchor", "middle")
            .attr("dy", d => d.labelOffset).text(d => d.viaLabel ?? names(d)[0]);

        nodeSelection = nodeLayer
            .selectAll("g.graph-node")
            .data(nodes, d => d.id)
            .join(enter => {
                const group = enter.append("g")
                    .attr("class", "graph-node").attr("tabindex", 0).attr("role", "button");

                group.append("circle");
                group.append("text");


                return group;
            });

        nodeSelection.attr("aria-label", d => `${experienceLabel(d)}, ${nodeKind(d)}`);
        nodeSelection.select("circle")
            .attr("r", radius)
            .attr("fill", d => colors[d.type])
            .attr("stroke", "var(--bs-body-bg, white)")
            .attr("stroke-width", 1.5);

        nodeSelection.select("text")
            .attr("x", d => radius(d) + 5)
            .attr("font-size", 10)
            .attr("fill", "currentColor");

        // Layout ticks can move nodes across a stationary pointer during keyboard navigation.
        nodeSelection.on("pointerenter.preview", function (event, d) {
            if (previewAnchor === document.activeElement) return;
            if (event.pointerType !== "touch" && !event.buttons) queuePreview(this, d);
        }).on("pointerleave.preview", () => {
            if (previewAnchor !== document.activeElement) hidePreview();
        })
            .on("focus.preview", function (_, d) { showPreview(this, d); })
            .on("blur.preview", hidePreview);

        // Preserve the mental map when filters change. Only newly introduced nodes need layout.
        const pinned = preservePositions ? nodes.filter(n => Number.isFinite(n.x)) : [];
        for (const n of pinned) {
            n.fx = n.x;
            n.fy = n.y;
        }
        let ticks = 0;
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
            .on("tick", draw)
            .on("end", () => { pendingCenter = false; placeOverviewLabels(); });

        if (preservePositions) {
            simulation.stop();
            if (pinned.length < nodes.length) simulation.tick(40);
            for (const n of pinned) n.fx = n.fy = null;
            simulation.alpha(0);
            draw();
        }

        function draw() {
            linkSelection
                .attr("x1", d => edgePoint(d, false).x)
                .attr("y1", d => edgePoint(d, false).y)
                .attr("x2", d => edgePoint(d, true).x)
                .attr("y2", d => edgePoint(d, true).y);
            edgeLabels.attr("x", d => (d.source.x + d.target.x) / 2)
                .attr("y", d => (d.source.y + d.target.y) / 2);
            nodeSelection.attr("transform", d =>
                `translate(${d.x},${d.y})`);
            if (++ticks % 15 === 0 || (highlightedNodes.length && highlightedNodes.length <= 40)) placeOverviewLabels();
            if (pendingCenter) centerSelected();
            if (previewAnchor) positionPreview();
        }

        nodeSelection.call(d3.drag().touchable(false)
            .on("start", (event, d) => {
                pendingCenter = false;
                hidePreview();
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

        // A mouse double-click sends two clicks first. Keep the node selected
        // throughout so Back returns to the same graph without a deselection.
        let mouse = false;
        nodeSelection.on("pointerdown", event => { mouse = event.pointerType === "mouse"; })
            .on("click", (event, d) => {
                event.stopPropagation();
                if (mouse && selectedId === d.id) return;
                selectNode(selectedId === d.id ? null : d.id);
            })
            .on("dblclick", (event, d) => {
                if (!mouse) return;
                event.preventDefault();
                event.stopPropagation(); // Leave D3 double-click zoom on the background.
                openArticle(d.id);
            });

        nodeSelection.on("keydown", (event, d) => {
            if (event.key === "Escape") hidePreview();
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                selectNode(selectedId === d.id ? null : d.id);
            }
        });
        highlight();
    }

    function highlight() {
        if (!nodeSelection || !linkSelection)
            return;

        hidePreview();
        if (!selectedId) readingArticle = false;
        syncUrl();
        shareStatus.text("");
        shareLink.style("display", "none");
        const terms = search.property("value").toLowerCase().split(/[,;|]/).map(term => term.trim());
        const fragment = terms.pop();
        const focused = new Set();
        const partial = fragment ? [fragment] : [];
        for (const term of terms.filter(Boolean)) {
            const node = completions.get(term);
            if (node) focused.add(node.id);
            else partial.push(term);
        }
        if (partial.length) {
            for (const node of matchingNodes(partial)) focused.add(node.id);
        }
        // A separate canvas selection takes precedence over the search.
        if (selectedId && !focused.has(selectedId)) {
            focused.clear();
            focused.add(selectedId);
        }

        const active = selectedId !== null || terms.some(Boolean) || !!fragment;
        const neighbors = new Set(focused);
        const selectedNeighbors = new Set();

        for (const edge of links) {
            if (edge.source.id === selectedId) selectedNeighbors.add(edge.target.id);
            if (edge.target.id === selectedId) selectedNeighbors.add(edge.source.id);
            if (focused.has(edge.source.id))
                neighbors.add(edge.target.id);

            if (focused.has(edge.target.id))
                neighbors.add(edge.source.id);
        }

        // SVG text must be visible to measure it when returning from an article.
        frame.property("hidden", readingArticle);
        nodeSelection.attr("aria-pressed", d => String(d.id === selectedId));
        updateNodeLabels(focused, neighbors, active);

        nodeSelection.attr("opacity", d =>
            !active || neighbors.has(d.id) ? 1 : 0.08);

        linkSelection.attr("stroke-opacity", d =>
            !active ? 0.18 :
                focused.has(d.source.id) ||
                    focused.has(d.target.id) ? 0.85 : 0.025);

        const showDirection = d => displayMode === "all" || (displayMode === "selected" && selectedId !== null && (d.source.id === selectedId || d.target.id === selectedId));
        const smallSelection = highlightedNodes.length <= 5;
        edgeLabels.attr("display", d => displayMode === "all" || (smallSelection && showDirection(d)) ? null : "none")
            .attr("opacity", d => !active || focused.has(d.source.id) || focused.has(d.target.id) ? 1 : .15);
        linkSelection.attr("marker-end", d => showDirection(d) && directional(d) ? `url(#${markerId})` : null);
        nodeSelection.select("circle")
            .attr("stroke-width", d =>
                focused.has(d.id) ? 3 : 1.5);

        const indirect = links.filter(e => e.via && (e.source.id === selectedId || e.target.id === selectedId));
        renderSelection(nodesById.get(selectedId), selectedNeighbors.size, indirect);
    }

    function currentTerm() {
        const input = search.node();
        const terms = input.value.split(/[,;|]/).map(term => term.trim());
        const index = input.value.slice(0, input.selectionStart).split(/[,;|]/).length - 1;
        return {
            before: terms.slice(0, index).filter(Boolean),
            fragment: terms[index].toLowerCase(),
            after: terms.slice(index + 1).filter(Boolean)
        };
    }

    function matchingNodes(terms) {
        return allNodes.filter(node => {
            // Search can reveal a hidden category when a completion is selected.
            const fields = [completionLabel(node), node.projectCompany, ...metadata(node), ...node.aliases.map(alias => alias.name)];
            return fields.some(value => value && terms.some(term => value.toLowerCase().includes(term)));
        });
    }

    function closeSuggestions() {
        activeIndex = -1;
        matches.property("hidden", true);
        search.attr("aria-expanded", "false").attr("aria-activedescendant", null);
    }

    function suggest() {
        const { before, fragment, after } = currentTerm();
        closeSuggestions();
        if (!fragment) return;
        const existing = new Set([...before, ...after].map(term => term.toLowerCase()));
        const rank = node => {
            // Assignments inherit aliases for discovery, but only the company owns the name.
            const names = [node.label.toLowerCase()];
            if (["company", "skill", "role"].includes(node.type)) names.push(...node.aliases.map(alias => alias.name.toLowerCase()));
            if (names.includes(fragment)) return 0;
            if (names.some(name => name.startsWith(fragment))) return 1;
            return 2;
        };
        const items = matchingNodes([fragment])
            .filter(node => !existing.has(completionLabel(node).toLowerCase()) &&
                !node.article?.skillAliases?.some(alias => existing.has(alias.toLowerCase())))
            .map(node => ({ node, rank: rank(node) }))
            .sort((a, b) => a.rank - b.rank).map(item => item.node);
        matchCount.text(items.length ? `${items.length} ${items.length === 1 ? "match" : "matches"}` : "No matches");
        results.selectAll("button").data(items, d => d.id).join(enter =>
            enter.append("button").attr("type", "button").attr("class", "graph-result")
                .attr("role", "option").attr("tabindex", -1)
                .attr("data-node-type", d => d.type)
                .each(function (node) {
                    if (node.logo) appendLogo(this, node.logo);
                    else append(this, "span").className = "graph-legend-dot";
                    this.style.setProperty("--node-color", colors[node.type]);
                    const text = append(this, "span");
                    append(text, "strong", experienceLabel(node));
                    const detail = node.type === "project" ? node.company : null;
                    const meta = append(text, "small", [nodeKind(node), detail].filter(Boolean).join(" · "));
                    
                    if (node.type === "skill") {
                        const indicator = renderSkillLevel(
                            meta, node.level, node.proficiencyLabel);

                        if (indicator)
                            indicator.before(" · ");
                    }

                    if (node.period) append(meta, "span", node.period).className = "result-period";
                })
                .on("mousedown", event => event.preventDefault())
                .on("click", (_, d) => selectMatch(d))
        ).attr("id", (_, i) => `${listId}-${i}`).attr("aria-selected", "false");
        matches.property("hidden", false).property("scrollTop", 0);
        search.attr("aria-expanded", "true");
    }

    function suggestionKey(event) {
        if (event.isComposing) return;
        const { key } = event;
        if (key === "Escape" && !matches.property("hidden")) {
            event.preventDefault();
            closeSuggestions();
            return;
        }
        const arrow = key === "ArrowDown" || key === "ArrowUp";
        if (!arrow && key !== "Enter") return;
        if (matches.property("hidden")) {
            if (!arrow) return;
            suggest();
        }
        const options = results.selectAll("button");
        const count = options.size();
        if (!count || matches.property("hidden")) return;
        event.preventDefault();
        if (key === "Enter") {
            selectMatch(options.data()[Math.max(0, activeIndex)]);
            return;
        }
        if (key === "ArrowDown") activeIndex = (activeIndex + 1) % count;
        else activeIndex = activeIndex <= 0 ? count - 1 : activeIndex - 1;
        options.attr("aria-selected", (_, i) => String(i === activeIndex));
        const active = options.nodes()[activeIndex];
        search.attr("aria-activedescendant", active.id);
        active.scrollIntoView({ block: "nearest", behavior: "instant" });
    }

    let mediaObserver;
    function renderDetails(selected) {
        mediaObserver?.disconnect();
        article.selectAll("*").remove();
        article.property("hidden", !selected);
        if (!selected) return;

        const header = article.append("header");
        const top = header.append("div").attr("class", "graph-info-top");
        appendKind(top, selected);
        backToGraph(top);
        appendArticleTitle(header.node(), selected).id = markerId + "-title";
        const employment = selected.type === "experience" && articleEdges.find(edge =>
            edge.type === "clientAssignment" && edge.target.id === selected.id)?.source;
        appendMetadata(header.node(), selected, {
            nodes: nodesById, open: openArticle, includeProjectType: selected.type !== "independent-project"
        });
        const articleData = selected.article;
        if (selected.type === "role") {
            if (selected.roleAliases?.length)
                header.append("p").attr("class", "graph-meta").text("Also known as " + selected.roleAliases.join(", "));
            const links = header.append("div").attr("class", "d-flex flex-wrap gap-3");
            links.append("a").attr("href", "/cv/roles").text("All professional roles");
            if (articleEdges.some(e => e.type === "roleAssignment" && e.target.id === selected.id && e.assignment?.performed))
                links.append("a").attr("href", "/cv/match?role=" + encodeURIComponent(selected.label))
                    .text("Find matches for this role");
            if (!articleEdges.some(e => e.type === "roleAssignment" && e.target.id === selected.id))
                header.append("p").attr("class", "graph-meta").text("No experience or project assignments documented yet.");
        }
        if (articleData?.specializationPaths?.length) {
            const nav = header.append("nav").attr("class", "graph-skill-paths").attr("aria-label", "Broader skills");
            nav.append("span").text("Specialization of");
            const paths = nav.append("div");
            for (const path of articleData.specializationPaths) {
                const row = paths.append("div");
                for (const [index, id] of path.entries()) {
                    if (index) row.append("span").attr("aria-hidden", "true").text(" › ");
                    const parent = nodesById.get(id);
                    nodeLink(row, parent).text(parent.label);
                }
            }
        }
        if (selected.type === "skill")
            renderSkillLevel(header.node(), selected.level, selected.proficiencyLabel, { expanded: true });
        if (articleData?.languageSummary) header.append("div").attr("class", "graph-meta").text(articleData.languageSummary);
        if (articleData?.experienceSummary) header.append("div").attr("class", "graph-summary").text(articleData.experienceSummary);
        function roleNavigation(parent) {
            if (selected.type !== "experience" || roles.length < 2) return;
            const index = roles.findIndex(role => role.id === selected.id);
            const nav = parent.append("nav").attr("aria-label", "Browse positions")
                .attr("class", "d-flex gap-3 my-3 small d-print-none");
            function addLink(role, previous) {
                if (!role) return;
                const link = nodeLink(nav, role).attr("rel", previous ? "prev" : "next")
                    .attr("class", previous ? "w-50" : "w-50 ms-auto text-end");
                link.append("strong").text(previous ? "← Previous position" : "Next position →");
                link.append("span").attr("class", "d-block").text(experienceLabel(role));
                link.append("span").attr("class", "d-block text-body-secondary").text(role.period);
            }
            addLink(roles[index - 1], true);
            addLink(roles[index + 1], false);
        }
        appendNarrative(header.node(), selected, nodesById, openArticle);

        const connections = articleEdges.filter(e => e.source.id === selectedId ||
            (e.target.id === selectedId && e.type !== "applied"));
        const roleWorkEdges = selected.type === "role"
            ? d3.group(articleEdges.filter(edge => edge.type === "context" || edge.type === "roleAssignment"), edge => edge.source.id)
            : null;
        function skillExample(sources) {
            const direct = sources.find(e => e.target.id === selectedId);
            return {
                type: "applied", source: sources[0].source, target: selected,
                keySkill: direct?.keySkill, description: direct?.description, sources
            };
        }
        if (selected.type === "skill") {
            const skills = new Set([selected.id, ...(articleData?.specializations ?? [])]);
            const applied = articleEdges.filter(e => e.type === "applied" && skills.has(e.target.id));
            for (const sources of d3.group(applied, e => e.source.id).values())
                connections.push(skillExample(sources));
        }
        // Skills with examples show the work first, followed by its supporting samples.
        if (selected.type !== "skill" || !connections.some(edge => edge.type === "applied"))
            mediaObserver = appendEvidence(article.node(), selected, nodesById, openArticle);
        const body = article.append("div").attr("class", "graph-groups");
        const otherNode = e => e.source.id === selectedId ? e.target : e.source;
        // Keep both graph relationships, but link each case once in the article.
        // Show client cases on the platform and the integration on the client site.
        const cases = new Set(connections.filter(e => e.type === "clientCaseFor" && e.target.id === selectedId)
            .map(e => e.source.id));
        const integrations = new Set(connections.filter(e => e.type === "integratesWith")
            .map(e => otherNode(e).id));
        const articleLinks = connections.filter(e => {
            if (employment && e.type === "clientAssignment" && e.target.id === selected.id) return false;
            if (e.type === "integratesWith") return !cases.has(otherNode(e).id);
            if (e.type === "clientCaseFor" && e.source.id === selectedId) return !integrations.has(e.target.id);
            return true;
        });
        const summary = ["company", "experience", "industry", "context"].includes(selected.type)
            ? workSummary(selected, articleEdges) : null;
        if (selected.type === "context") {
            // Keep the skill filter and evidence view on the same set of work.
            for (const { source, target } of summary.projects)
                articleLinks.push({ type: "context", source: target, target: selected, viaWork: source });
        }
        if (selected.type === "experience") {
            const projects = new Set(connections.filter(e => e.type === "contains" && e.source.id === selectedId)
                .map(e => e.target.id));
            for (const edge of articleEdges) {
                if (edge.type === "roleAssignment" && projects.has(edge.source.id))
                    articleLinks.push({ ...edge, type: "projectRole", source: selected, viaWork: edge.source });
            }
        }
        const groups = d3.group(articleLinks, edge => {
            if (edge.type === "projectRole") return "Roles on projects";
            if (edge.type === "contains" && edge.source.type === "independent-project")
                return edge.source.id === selectedId ? "Sub-projects" : "Parent project";
            if (edge.type === "context" && edge.target.category === "Software domain")
                return edge.source.id === selectedId ? "Software domain" : "Work in this domain";
            return names(edge)[edge.source.id === selectedId ? 0 : 1];
        });
        if (selected.type === "company" && summary.projects.length)
            groups.set("Projects", summary.projects.map(({ source, target }) =>
                ({ type: "companyProject", source: selected, target, role: source })));
        if (summary?.skills.length && (selected.type !== "experience" || selected.employerOnly || summary.projects.length))
            groups.set("Demonstrated skill", summary.skills);
        // Parent links already appear in the article header.
        if (articleData?.specializationPaths?.length) groups.delete(relationLabels.SpecializationOf[0]);
        // A shared role or project is evidence of overlap, not a direct skill-context edge.
        // Contexts are hidden on the canvas by default but remain available in skill articles.
        const examples = articleLinks.filter(edge => selected.type === "skill"
            ? edge.type === "applied" : selected.type === "context" && edge.type === "context");
        const work = new Set(examples.map(edge => edge.source.id));
        const facets = new Map();
        if (work.size) {
            const bySkill = selected.type === "context";
            const candidates = bySkill ? articleEdges : allEdges;
            for (const edge of candidates) {
                if (edge.type !== (bySkill ? "applied" : "context")) continue;
                const source = endpoint(edge.source);
                if (!work.has(source)) continue;
                const target = endpoint(edge.target);
                if (!facets.has(target)) facets.set(target, new Map());
                facets.get(target).set(source, edge);
            }
        }
        if (selected.type === "context") {
            const roles = connections.filter(edge => otherNode(edge).type === "experience").length;
            const projects = work.size - roles;
            header.append("div").attr("class", "graph-summary")
                .text(`${roles} ${roles === 1 ? "position" : "positions"} · ${projects} ${projects === 1 ? "project" : "projects"}`);
        }
        const titles = {
            "Demonstrated skill": "Skills used",
            "Demonstrated in": "Where I used this skill",
            "Contains project": "Projects",
            "Part of experience": "Position",
            "Employment experience": "Positions",
            "Client assignment": "Client assignments",
            "Assignment during employment": "Client assignments",
            "Consulting assignment": "Consulting assignments",
            "Industry experience": "Industries",
            "Experience in industry": "Positions in this industry"
        };
        const projectLinks = [
            "influenced", "forkedFrom", "mergedBackInto", "partiallyMergedBackInto", "integratedInto",
            "rewriteOf", "assessment", "ledToRole", "clientCaseFor", "integratesWith", "origin"
        ];
        if (selected.type !== "education") projectLinks.push("coursework");
        // An explicit highlight list also sets the reading order within the section.
        const highlights = articleData?.highlightedRelationships;
        function highlightRank(edge) {
            if (!highlights) return edge.type === "influenced" ? 0 : -1;
            const reverse = edge.target.id === selectedId && edge.type !== "integratesWith";
            return highlights.indexOf(reverse ? `${edge.type}:reverse` : edge.type);
        }
        function priority([, group]) {
            if (selected.type === "role" && group[0].type === "roleAssignment") return 0;
            if (group[0].type === "clientAssignment") return 0;
            if (group[0].type === "contains" && group[0].source.id === selectedId) return 0;
            if (group[0].type === "applied" || (selected.type === "experience" && group[0].type === "workSkill")) return 1;
            if (group[0].type === "activity") return 2;
            const rank = highlightRank(group[0]);
            if (highlights && rank >= 0) return 3 + rank;
            return (highlights?.length ?? 0) + (wideGroup(group) ? 3 : 4);
        }
        function nodeLink(parent, node) {
            return parent.append("a").attr("href", stateUrl(canonicalPath, true, node.id))
                .attr("data-node-type", node.type)
                .on("click", event => {
                    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
                    event.preventDefault();
                    openArticle(node.id);
                });
        }

        function reference(parent, edge) {
            const other = otherNode(edge);
            const link = nodeLink(parent, other).attr("class", "graph-reference");
            const sameCompany = selected.type === "company" && other.companyId === selected.id;
            if (other.type === "company") appendLogo(link.node(), other.logo);
            const label = edge.type === "influenced" && other.company ? `${other.label} · ${other.company}`
                : sameCompany ? other.label : experienceLabel(other);
            link.append("span").text(label);
        }

        function keySkillMarker(parent) {
            parent.append("span").attr("class", "key-skill-marker")
                .attr("role", "img").attr("aria-label", "Key skill").attr("title", "Key skill")
                .append("i").attr("class", "oi oi-star").attr("aria-hidden", "true");
        }

        function entryHeading(item, edge) {
            const row = item.append("div").attr("class", "graph-connection-header");
            reference(row.append(item.node().closest(".graph-relationships") ? "h4" : "h3"), edge);
            if (edge.keySkill) keySkillMarker(row);
        }

        function evidenceKind(source) {
            if (source.type !== "experience") return "Project";
            if (source.employerOnly) return "Employment";
            return source.employer ? "Client assignment" : "Position";
        }

        function evidenceLabel(source) {
            const kind = evidenceKind(source);
            if (source.id === selectedId)
                return source.employerOnly ? "Employment-wide" : source.employer ? "Assignment-wide" : "Position-wide";
            const name = source.type === "project" && source.company
                ? source.label + " · " + source.company : experienceLabel(source);
            return kind + " · " + name;
        }

        function evidenceSummary(skills) {
            const sources = new Set(skills.flatMap(skill => skill.sources.map(edge => edge.source)));
            // An assignment may document all its skills on its projects.
            // Count it in the scope without inventing role-wide skill evidence.
            if (selected.employerOnly || selected.type === "company") {
                for (const source of sources) {
                    const role = nodesById.get(source.experienceId);
                    if (role) sources.add(role);
                }
            }
            const parts = [];
            if (sources.delete(selected)) parts.push("this " + evidenceKind(selected).toLowerCase());
            const counts = d3.rollup(sources, items => items.length, evidenceKind);
            for (const kind of ["Employment", "Position", "Client assignment", "Project"]) {
                const count = counts.get(kind);
                if (count) parts.push(count + " " + kind.toLowerCase() + (count === 1 ? "" : "s"));
            }
            return "Skills used across " + new Intl.ListFormat("en-GB").format(parts) + ".";
        }

        function tag(parent, edge) {
            const other = otherNode(edge);
            if (other.type !== "skill" && other.type !== "context") {
                reference(parent, edge);
                return;
            }

            // Match BadgeLink.razor so the shared preview handler works for dynamic articles.
            const kind = other.type === "context" ? "context" : edge.description || edge.sources?.some(e => e.description) ? "skill-note" : "skill";
            const hint = other.article?.specializationHint;
            const lines = edge.type === "workSkill"
                ? [...edge.sources.map(({ source, description }) => [evidenceLabel(source), description].filter(Boolean).join(" — ")), hint]
                : edge.description ? [edge.description, hint] : [
                other.category,
                hint, other.article?.experienceSummary, other.description,
                other.type === "skill" && (other.article?.summary ?? other.summary), applicationSummary(other.id)
            ];
            const preview = lines.filter(Boolean).join("\n\n");

            const badge = parent.append("span").attr("class", `cv-badge ${kind}`);
            nodeLink(badge, other).text(other.label);

            if (other.type === "skill") badge.attr("data-preview-level", other.level);

            if (!preview) return;

            badge.attr("data-preview", preview).attr("data-preview-title", other.label);
            badge.append("button").attr("type", "button").attr("aria-expanded", "false")
                .attr("aria-label", `Show details for ${other.label}`).text("ⓘ");
        }
        // A project may demonstrate several specializations. Count it once in the
        // overview and once per applicable branch, including deeper descendants.
        const branchesById = new Map();
        if (selected.type === "skill" && articleData?.specializations?.length && examples.length) {
            const branches = articleData.specializations.map(id => {
                const node = nodesById.get(id);
                const ids = new Set([id, ...node.article.specializations]);
                const matches = examples.filter(edge => edge.sources.some(e => ids.has(e.target.id)));
                return { node, matches, ids };
            }).filter(branch => branch.matches.length)
                .sort((a, b) => b.matches.length - a.matches.length || a.node.label.localeCompare(b.node.label));

            if (branches.length) {
                const overview = body.append("section").attr("class", "graph-wide");
                sectionHeading(overview.append("div").attr("class", "graph-group-heading").node(), "Specializations");
                overview.append("p").attr("class", "graph-work-summary").text(workBreakdown(examples));
                const list = overview.append("ul").attr("class", "graph-specializations");
                for (const { node, matches, ids } of branches) {
                    branchesById.set(node.id, { matches, ids });
                    const item = list.append("li");
                    const heading = item.append("div").attr("class", "graph-specialization-heading");
                    nodeLink(heading, node).attr("class", "graph-specialization-name").text(node.label);
                    renderSkillLevel(heading.node(), node.level, node.proficiencyLabel);
                    item.append("div").attr("class", "graph-meta graph-specialization-count").text(workBreakdown(matches));
                }
                overview.append("small").attr("class", "text-body-secondary")
                    .text("Each position or project counts once in the overview and can appear under several specializations.");

                // Keep links to related skills without examples available below.
                const heading = relationLabels.SpecializationOf[1];
                const remaining = (groups.get(heading) ?? []).filter(edge => !branchesById.has(otherNode(edge).id));
                if (remaining.length) groups.set(heading, remaining);
                else groups.delete(heading);
            }
        }
        // Course skills are shown alongside each course, separate from applied work.
        const courseSkills = new Map((groups.get("Course skills") ?? []).map(edge => [edge.target.label, edge]));
        groups.delete("Course skills");
        const activitySkills = new Map((groups.get("Activity skills") ?? []).map(edge => [edge.target.label, edge]));
        groups.delete("Activity skills");
        // Keep primary content in the article TOC. Group secondary links only
        // when there are multiple kinds of relationships to browse.
        const sections = [...groups].sort((a, b) => priority(a) - priority(b));
        const relationships = sections.filter(([, [edge]]) =>
            projectLinks.includes(edge.type) || edge.type === "related" || edge.type === "continued");
        function wideGroup(group) {
            return projectLinks.includes(group[0].type) && group.length > 1;
        }
        const featured = new Set(relationships.filter(([, [edge]]) => highlightRank(edge) >= 0));
        function relationshipLists() {
            let parent = body;
            let visible;
            if (featured.size) {
                parent = body.append("section").attr("class", "graph-wide graph-relationships");
                sectionHeading(parent.append("div").attr("class", "graph-group-heading").node(), "Relationships");
                visible = parent.append("div").attr("class", "graph-groups graph-highlighted-relationships");
            }

            const remaining = relationships.filter(entry => !featured.has(entry));
            if (!remaining.length) return { visible };
            const details = parent.append("details").attr("class", "graph-wide graph-relationships")
                .attr("data-group", "Relationships")
                .property("open", history.state?.graphView?.groups?.includes("Relationships") === true)
                .on("toggle", () => {
                    if (details.node().isConnected) saveView();
                });
            const count = d3.sum(remaining, ([, links]) => links.length);
            const summary = details.append("summary").attr("class", "graph-group-heading");
            if (visible) summary.append("span").text(`Other relationships (${count})`);
            else {
                sectionHeading(summary.node(), "Relationships");
                summary.select("h2").attr("data-count", count);
            }
            return { visible, expandable: details.append("div").attr("class", "graph-groups") };
        }

        function renderSkillExample(item, edge) {
            const work = edge.source;
            const where = item.append("div").attr("class", "graph-example-where");
            appendKind(where, work).classed("graph-example-kind", true);
            entryHeading(where, edge);
            const role = nodesById.get(work.experienceId);
            if (role) nodeLink(where, role).attr("class", "graph-example-role").text(experienceLabel(role));
            else if (work.parentProject) where.append("div").attr("class", "graph-meta").text(work.parentProject);
            if (work.period) where.append("div").attr("class", "graph-meta graph-period").text(work.period);

            const how = item.append("div").attr("class", "graph-example-how");
            const skills = new Set(edge.sources.map(s => s.target.label));
            const samples = work.samples.filter(sample => sample.skills?.some(skill => skills.has(skill)));
            const stories = work.stories?.filter(({ story }) => story.skills?.some(skill => skills.has(skill))) ?? [];
            const specialties = [];
            const notes = [];
            for (const source of edge.sources) {
                const skill = source.target;
                const direct = skill.id === selectedId;
                const note = source.description?.trim();
                const excerpt = !note && direct && (skillExcerpt(work.description, skill.label)
                    || skillExcerpt(work.article?.longDescription, skill.label));
                if (!note && !excerpt) {
                    if (!direct) specialties.push(source);
                    continue;
                }
                notes.push({ skill, direct, keySkill: source.keySkill, excerpt, text: note || excerpt });
            }
            for (const { skill, direct, keySkill, excerpt, text } of notes) {
                const block = how.append("div").attr("class", "graph-example-note");
                if (!direct) {
                    nodeLink(block, skill).text(skill.label);
                    if (keySkill) keySkillMarker(block);
                } else if (excerpt) {
                    block.append("small").text(work.type === "experience" ? "Position excerpt" : "Project excerpt");
                }
                block.append("p").text(text);
            }
            if (!notes.length && !stories.length && !samples.length && !specialties.length && work.description) {
                const overview = how.append("div").attr("class", "graph-example-note");
                overview.append("small").text(work.type === "experience" ? "Position overview" : "Project overview");
                overview.append("p").text(work.description);
            }
            if (specialties.length) {
                const links = how.append("div").attr("class", "graph-example-specialties");
                for (const { target, keySkill } of specialties) {
                    const link = nodeLink(links, target).text(target.label);
                    if (keySkill) keySkillMarker(link);
                }
            }
            for (const { story } of stories) {
                const row = how.append("div").attr("class", "graph-example-story");
                row.append("span").attr("class", "oi oi-book").attr("aria-hidden", "true");
                articleLink(row.node(), work, story.perspectives?.[work.id]?.title ?? story.title, openArticle, story.id);
            }
            const repository = work.repositorySkills?.some(skill => skills.has(skill)) && work.repository;
            if (samples.length || repository) appendExampleSamples(how, repository, samples);
            return how;
        }

        let projectSection;
        let lists;
        for (const entry of sections) {
            const [heading, group] = entry;
            const nested = (relationships.length > 1 || highlights != null) && relationships.includes(entry);
            let parent = body;
            if (nested) {
                lists ??= relationshipLists();
                parent = featured.has(entry) ? lists.visible : lists.expandable;
            }
            const section = parent.append("section").attr("class", "graph-connection-group");
            if (nested && wideGroup(group) && parent !== lists.visible)
                section.classed("graph-relationship-list", true);
            if (selected.type === "role" && group[0].type === "roleAssignment") section.classed("graph-wide", true);
            const title = titles[heading] ?? heading;
            const groupHeader = section.append("div").attr("class", "graph-group-heading");
            sectionHeading(groupHeader.node(), title, nested ? "h3" : "h2");
            const expanded = history.state?.graphView?.groups?.includes(heading) === true;
            const childProjects = group[0].type === "contains" && group[0].source.id === selectedId;
            if (childProjects) projectSection = section.node();
            const applications = selected.type === "skill" && group[0].type === "applied";
            const hasSkillNote = edge => edge.sources.some(source => source.description?.trim());
            const hasNotes = applications && group.some(hasSkillNote);

            const activeFacets = new Set();
            function renderEntries(parent, entries) {
                const grid = parent.append("div").attr("class", applications ? "graph-example-list" : "graph-role-list");
                for (const edge of entries) {
                    const other = otherNode(edge);
                    const item = grid.append("div").attr("class", "graph-connection");
                    const details = applications ? renderSkillExample(item, edge) : item;
                    if (!applications) renderConnection(item, edge, other);
                    for (const id of activeFacets) {
                        const shared = facets.get(id).get(other.id);
                        if (!shared?.description) continue;
                        const note = details.append("div").attr("class", "graph-application-note");
                        note.append("strong").text(nodesById.get(id).label);
                        note.append("p").text(shared.description);
                    }
                    if (!applications) appendLinks(item.node(), other);
                }
            }
            function renderConnection(item, edge, other) {
                entryHeading(item, edge);
                if (edge.type === "companyProject") {
                    const role = edge.role;
                    const label = role.companyId === selected.id ? role.label : experienceLabel(role);
                    const meta = item.append("div").attr("class", "graph-meta");
                    nodeLink(meta, role).text(label);
                    if (role.companyId === selected.id && role.category)
                        meta.append("span").text(role.employer ? `Via ${role.employer}` : role.category);
                    if (other.period) meta.append("span").attr("class", "graph-period").text(other.period);
                } else {
                    // Experience links already include the company name.
                    let context = other;
                    if (other.type === "experience") context = { ...other, company: null };
                    if (edge.type === "clientAssignment") context.employer = null;
                    if (edge.type === "continued" && other.role) {
                        context = { ...other, company: other.role };
                    }
                    if (childProjects) {
                        // Only repeat the role's dates when comparing explicitly dated projects.
                        const period = other.period !== selected.period ? other.period
                            : group.length > 1 ? other.ownPeriod : null;
                        context = { ...other, parentProject: null, company: null, employer: null,
                            projectTypeLabel: null, period };
                    }
                    appendMetadata(item.node(), context);
                }
                if (edge.viaWork) {
                    const via = item.append("div").attr("class", "graph-meta");
                    nodeLink(via, edge.viaWork).text("Via " + experienceLabel(edge.viaWork));
                }
                if (selected.type === "context" && edge.description) {
                    item.append("p").attr("class", "graph-application-note").text(edge.description);
                } else if (other.description) {
                    item.append("p").attr("class", "graph-connection-description").text(other.description);
                }
            }
            if (employment && group[0].type === "consultancy") {
                reference(section, group[0]);
                const role = section.append("div").attr("class", "graph-meta");
                nodeLink(role, employment).attr("class", "graph-reference").append("span").text(employment.label);
                if (employment.period) role.append("span").text(" · " + employment.period);
                continue;
            }
            if (group[0].assignment) {
                const list = selected.type === "role"
                    ? section.append("div").attr("class", "graph-role-list")
                    : section;
                for (const edge of group) {
                    const item = list.append("div").attr("class", "graph-connection");
                    entryHeading(item, edge);
                    let overview;
                    if (edge.viaWork)
                        nodeLink(item.append("div").attr("class", "graph-meta"), edge.viaWork).text("Via " + edge.viaWork.label);
                    else if (selected.type === "role") {
                        const work = edge.source;
                        appendMetadata(item.node(), work.type === "experience" ? { ...work, company: null } : work);
                        const edges = roleWorkEdges.get(work.id);
                        overview = {
                            work,
                            contexts: edges.filter(e => e.type === "context").map(e => e.target),
                            otherRoles: edges.filter(e => e.type === "roleAssignment" && e.target.id !== selectedId && e.assignment?.performed)
                                .map(e => e.target)
                        };
                    }
                    appendRoleAssignment(item, edge.assignment, name => nodesById.get("skill:" + name), nodeLink, overview);
                }
                continue;
            }
            if (group[0].type === "activity") {
                for (const edge of group) {
                    const item = section.append("div").attr("class", "graph-connection");
                    entryHeading(item, edge);
                    const { activities = [], relatedActivities = [] } = edge.source.article;
                    for (const activity of [...activities, ...(relatedActivities ?? []).flatMap(g => g.activities)]) {
                        if (activity.skills?.includes(selected.label))
                            item.append("div").attr("class", "graph-meta")
                                .text([activity.title, activity.role, activity.period].filter(Boolean).join(" · "));
                    }
                }
                continue;
            }
            if (group[0].type === "studied") {
                for (const edge of group) {
                    const school = otherNode(edge);
                    const item = section.append("div").attr("class", "graph-connection");
                    entryHeading(item, edge);
                    const courses = school.article.courses.filter(course => course.skills?.includes(selected.label));
                    const details = item.append("div").attr("class", "graph-meta").text(courses.map(c => c.title).join(" · "));
                    details.append("span").attr("class", "graph-period").text(school.period);
                }
                continue;
            }
            if (projectLinks.includes(group[0].type)) {
                for (const edge of group) {
                    const item = section.append("div").attr("class", "graph-connection");
                    entryHeading(item, edge);
                    const linked = otherNode(edge);
                    const event = edge.year && eventLabels[edge.type] ? `${eventLabels[edge.type]} ${edge.year}` : null;
                    const rolePeriod = linked.experienceId && !linked.ownPeriod;
                    const period = rolePeriod ? `Position · ${linked.period}`
                        : event ? `Project · ${linked.period}` : linked.period;
                    if (event || linked.period) {
                        const meta = item.append("div").attr("class", "graph-meta");
                        if (event) meta.append("span").text(event);
                        if (linked.period) meta.append("span").attr("class", "graph-period").text(period);
                    }
                    if (edge.description) item.append("p").attr("class", "graph-connection-description").text(edge.description);
                }
                continue;
            }
            if (childProjects || selected.type === "education" || group[0].type === "continued") {
                section.classed("graph-wide", true);
                renderEntries(section, group);
                continue;
            }
            const workSkills = group[0].type === "workSkill";
            if (group[0].type === "clientAssignment" || (!workSkills && ["company", "industry", "context"].includes(selected.type)) || applications) {
                section.classed("graph-wide", true);
                const recent = [...group].sort((a, b) => {
                    const left = otherNode(a);
                    const right = otherNode(b);
                    const byPeriod = (right.period ?? "").localeCompare(left.period ?? "");
                    if (!applications) return byPeriod;
                    return Number(right.current) - Number(left.current)
                        || (right.lastDate ?? "").localeCompare(left.lastDate ?? "")
                        || byPeriod;
                });

                const filters = [];
                const filterBar = section.append("div").attr("class", "graph-example-controls");
                if (facets.size && (applications || selected.type === "context")) {
                    const choices = [...facets].map(([id, matches]) => ({
                        id, label: nodesById.get(id).label, count: matches.size
                    })).sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
                    const view = history.state?.graphView;
                    for (const id of view?.exampleFacets ?? view?.exampleContexts ?? [view?.exampleFacet])
                        if (facets.has(id)) activeFacets.add(id);
                    exampleFilter(filterBar, applications ? "work context" : "skill", choices, activeFacets, () => {
                        renderExamples();
                        saveView();
                    });
                    filters.push(edge => [...activeFacets].every(id => facets.get(id).has(edge.source.id)));
                }
                const sourceFilters = [];
                if (applications) {
                    const sources = group.flatMap(edge => edge.sources);
                    if (branchesById.size) {
                        const choices = [...branchesById].map(([id, branch]) => ({
                            id, label: nodesById.get(id).label, count: branch.matches.length
                        }));
                        const direct = sources.filter(e => e.target.id === selectedId).length;
                        if (direct) choices.unshift({ id: selectedId, label: "Direct examples", count: direct });
                        const view = history.state?.graphView;
                        const previous = view?.specializations ?? [view?.specialization];
                        const active = new Set(choices.filter(c => previous.includes(c.id)).map(c => c.id));
                        exampleFilter(filterBar, "specialization", choices, active, () => {
                            renderExamples();
                            saveView();
                        });
                        sourceFilters.push(e => !active.size || [...active].some(id =>
                            e.target.id === id || branchesById.get(id)?.ids.has(e.target.id)));
                    }
                    const choices = [
                        ["notes", "With notes only", e => e.description?.trim()],
                        ["key", "Key skills only", e => e.keySkill]
                    ].filter(([, , test]) => sources.some(test) && !sources.every(test));
                    if (sources.every(e => e.keySkill)) {
                        const legend = groupHeader.append("small").attr("class", "text-body-secondary");
                        legend.append("i").attr("class", "oi oi-star key-skill-marker").attr("aria-hidden", "true");
                        legend.append("span").text(" Key skill");
                    }
                    if (choices.length) {
                        const controls = filterBar.append("div").attr("class", "graph-filters graph-example-filters")
                            .attr("role", "group").attr("aria-label", "Filter skill examples");
                        for (const [name, label, test] of choices) {
                            const field = controls.append("label");
                            const input = field.append("input").attr("type", "checkbox").attr("class", "form-check-input m-0")
                                .attr("data-example-filter", name)
                                .property("checked", history.state?.graphView?.exampleFilters?.includes(name) === true)
                                .on("change", () => {
                                    renderExamples();
                                    saveView();
                                });
                            if (name === "key")
                                field.append("i").attr("class", "oi oi-star key-skill-marker").attr("aria-hidden", "true");
                            field.append("span").text(`${label} (${group.filter(edge => edge.sources.some(test)).length})`);
                            sourceFilters.push(edge => !input.property("checked") || test(edge));
                        }
                    }
                }

                const status = filters.length || sourceFilters.length ? section.append("small").attr("role", "status")
                    .attr("class", "graph-example-status") : null;
                if (applications) {
                    const columns = section.append("div").attr("class", "graph-example-columns");
                    columns.append("span").text("Position or project");
                    columns.append("span").text("How I used this skill");
                }
                const first = section.append("div");
                const more = group.length > 6 ? section.append("details")
                    .attr("class", "graph-application-details")
                    .attr("data-group", heading)
                    .property("open", expanded)
                    .on("toggle", () => {
                        if (more.node().isConnected && more.property("open") !==
                            Boolean(history.state?.graphView?.groups?.includes(heading))) saveView();
                    }) : null;

                function renderExamples() {
                    let entries = recent.filter(edge => filters.every(matches => matches(edge)));
                    if (sourceFilters.length) {
                        entries = entries.flatMap(edge => {
                            const sources = edge.sources.filter(e => sourceFilters.every(matches => matches(e)));
                            return sources.length ? [skillExample(sources)] : [];
                        });
                    }
                    const overlap = activeFacets.size
                        ? ". Dates cover the position or project. Skills and contexts may apply to different phases."
                        : "";
                    status?.text(entries.length
                        ? `${entries.length} of ${recent.length} examples · Most recent first${overlap}`
                        : "No examples match these filters. Clear a filter to see more.");
                    if (applications) section.select(".graph-example-columns").property("hidden", !entries.length);
                    first.selectAll("*").remove();
                    if (entries.length) renderEntries(first, entries.slice(0, 6));
                    if (!more) return;
                    more.selectAll("*").remove();
                    const remaining = entries.slice(6);
                    more.property("hidden", !remaining.length);
                    if (!remaining.length) return;
                    const notes = hasNotes ? remaining.filter(hasSkillNote).length : 0;
                    const count = notes ? ` · ${notes} more skill ${notes === 1 ? "note" : "notes"}` : "";
                    const label = group[0].type === "companyProject" ? "More projects" : "More examples";
                    more.append("summary").text(`${label} (${remaining.length})${count}`);
                    renderEntries(more, remaining);
                }
                renderExamples();
                if (applications) appendWorkSamples(body.node(), selected, nodesById, openArticle);
                continue;
            }
            if (heading === "Demonstrated skill") section.classed("graph-wide", true);
            if (workSkills) section.append("div").attr("class", "graph-meta mb-2").text(evidenceSummary(group));
            if (selected.type === "context") section.classed("graph-wide", true);
            const buckets = [];
            if (heading === "Demonstrated skill" && group.some(edge => edge.keySkill)) {
                const label = section.append("div").attr("class", "graph-subheading");
                label.append("i").attr("class", "oi oi-star key-skill-marker").attr("aria-hidden", "true");
                label.append("span").text(" Key skills");
                buckets.push([section.append("div"), group.filter(edge => edge.keySkill)]);

                const additional = group.filter(edge => !edge.keySkill);
                if (additional.length) {
                    const key = "Additional skills";
                    const details = section.append("details").attr("class", "graph-application-details")
                        .attr("data-group", key)
                        .property("open", history.state?.graphView?.groups?.includes(key) === true)
                        .on("toggle", () => {
                            if (details.node().isConnected) saveView();
                        });
                    details.append("summary").text(`${key} (${additional.length})`);
                    buckets.push([details.append("div"), additional]);
                }
            } else {
                buckets.push([section.append("div"), group]);
            }

            function renderSkills(notes) {
                for (const [content, entries] of buckets) {
                    content.selectAll("*").remove();
                    if (workSkills && notes) {
                        const grid = content.append("div").attr("class", "graph-evidence-grid");
                        for (const edge of entries) {
                            const item = grid.append("div").attr("class", "graph-connection");
                            reference(item.append("h3").attr("class", "graph-evidence-title"), edge);
                            for (const { source, description } of edge.sources) {
                                const block = item.append("div").attr("class", "graph-skill-source");
                                const here = source.id === selectedId;
                                const kind = appendKind(block, source, here ? evidenceLabel(source) : evidenceKind(source))
                                    .classed("graph-example-kind", true);
                                if (!here) {
                                    if (source.period) kind.append("span").attr("class", "graph-period").text(source.period);
                                    nodeLink(block, source).text(experienceLabel(source));
                                    const role = nodesById.get(source.experienceId);
                                    if (role && role.id !== selectedId)
                                        nodeLink(block, role).attr("class", "graph-example-role").text(experienceLabel(role));
                                }
                                if (description) block.append("p").attr("class", "graph-connection-description").text(description);
                            }
                        }
                        continue;
                    }
                    const compact = notes ? entries.filter(edge => !edge.description) : entries;
                    if (compact.length) {
                        const tags = content.append("div").attr("class", "graph-tags");
                        for (const edge of compact) tag(tags, edge);
                    }

                    if (!notes) continue;
                    const described = entries.filter(edge => edge.description);
                    if (!described.length) continue;
                    const grid = content.append("div").attr("class", "graph-evidence-grid graph-notes");
                    for (const edge of described) {
                        const other = otherNode(edge);
                        const card = nodeLink(grid, other).attr("class", "graph-note");
                        card.append("strong").text(experienceLabel(other));
                        card.append("span").text(edge.description);
                    }
                }
            }

            if (workSkills || group.some(edge => edge.description)) {
                const modes = groupHeader.append("div").attr("class", "cv-modes")
                    .attr("role", "group").attr("aria-label", title + " view");
                const badges = modes.append("button").attr("type", "button").text("Badges")
                    .on("click", () => setMode(false, true));
                const notes = modes.append("button").attr("type", "button").text(workSkills ? "Evidence" : "Notes")
                    .attr("data-group", heading).on("click", () => setMode(true, true));
                function setMode(showNotes, remember = false) {
                    badges.attr("aria-pressed", String(!showNotes));
                    notes.attr("aria-pressed", String(showNotes));
                    renderSkills(showNotes);
                    if (remember) saveView();
                }
                setMode(expanded);
            } else {
                renderSkills(false);
            }
        }
        if (selected.type === "role") {
            const performedOn = new Set(connections
                .filter(edge => edge.type === "roleAssignment" && edge.assignment?.performed)
                .map(edge => edge.source.id));
            const counts = d3.rollups(
                articleEdges.filter(edge => edge.type === "context" && performedOn.has(edge.source.id)),
                edges => new Set(edges.map(edge => edge.source.id)).size,
                edge => edge.target.label
            ).sort(([a, aCount], [b, bCount]) => bCount - aCount || a.localeCompare(b));
            if (counts.length) {
                const section = body.append("section").attr("class", "graph-wide");
                sectionHeading(section.append("div").attr("class", "graph-group-heading").node(), "Work contexts in this role");
                section.append("p").attr("class", "graph-meta")
                    .text("Choose a context to explore its positions and projects in Match.");
                const links = section.append("div").attr("class", "graph-tags");
                for (const [context, count] of counts) {
                    const query = new URLSearchParams({ role: selected.label, context });
                    links.append("a").attr("class", "graph-reference").attr("href", "/cv/match?" + query)
                        .text(`${context} (${count})`);
                }
            }
        }
        // Keep role and project activities after project lists, before skills.
        // On education pages they follow courses and awards.
        const activityBefore = selected.type === "experience" || selected.type.endsWith("project")
            ? (projectSection ? projectSection.nextSibling : body.node().firstChild) : null;
        for (const [title, entries, skillsByName] of [
            ["Honors & awards", articleData?.awards],
            ["Courses", articleData?.courses, courseSkills],
            ["Activities", articleData?.activities, activitySkills],
            ...(articleData?.relatedActivities ?? []).map(group =>
                [`${group.title} · Independent`, group.activities, activitySkills])
        ]) {
            if (!entries?.length) continue;
            const section = body.append("section").attr("class", "graph-wide");
            if (activityBefore && skillsByName === activitySkills) activityBefore.before(section.node());
            sectionHeading(section.append("div").attr("class", "graph-group-heading").node(), title);
            const list = section.append("ul").attr("class", "list-unstyled graph-role-list");
            for (const entry of entries) {
                const item = list.append("li");
                item.append("strong").text(entry.title);
                if (entry.role) item.append("span").attr("class", "graph-meta").text(` · ${entry.role}`);
                if (entry.period) item.append("span").attr("class", "graph-meta").text(` · ${entry.period}`);
                if (entry.currentProficiency)
                    item.append("span").attr("class", "graph-meta").text(` · ${entry.currentProficiency} today`);
                if (entry.note) item.append("p").attr("class", "graph-connection-description").text(entry.note);
                for (const id of entry.nodes ?? []) {
                    const related = nodesById.get(id);
                    if (related && id !== selectedId)
                        nodeLink(item.append("div"), related).attr("class", "graph-reference").append("span").text(related.label);
                }
                const skills = (entry.skills ?? []).map(name => skillsByName.get(name)).filter(Boolean);
                if (skills.length) {
                    const tags = item.append("div").attr("class", "graph-tags mt-1");
                    for (const edge of skills) tag(tags, edge);
                }
            }
        }
        roleNavigation(article);
        const footer = article.append("div").attr("class", "graph-article-nav");
        backToGraph(footer);
        footer.append("button").attr("class", "graph-return").attr("type", "button")
            .text("Back to top").on("click", () => reveal(article, article.select("h1")));
    }

    // Pause on focus so the layout is already still when the user starts typing.
    toolbar.on("focusin", event => {
        if (event.target === search.node() || event.target.closest(".graph-dropdown")) stopMovement();
    });
    search.on("input", () => {
        stopMovement();
        selectedId = null;
        highlight();
        suggest();
    }).on("focus", suggest).on("click", suggest).on("blur", closeSuggestions)
        .on("keydown", suggestionKey);

    svg.on("click", () => {
        selectedId = null;
        highlight();
    });

    function applyControls(params) {
        closeSuggestions();
        search.property("value", readState(params));
        mode.property("value", displayMode);
        keyInput.property("checked", keySkillsOnly);
        relationInputs.select("input").property("checked", d => enabledRelations.has(d));
    }

    function layoutFilters() {
        return JSON.stringify([keySkillsOnly, typeKeys.filter(k => enabledTypes.has(k)),
            relationKeys.filter(k => enabledRelations.has(k))]);
    }

    function restore() {
        cancelAnimationFrame(scrollFrame);
        if (!routes.includesPage()) return;

        restoring = true;
        const previousFilters = layoutFilters();
        applyControls();
        const transform = history.state?.graphView?.transform;
        manualZoom = history.state?.graphView?.manualZoom ?? null;
        pendingCenter = !!selectedId && !transform;
        // A change of selection or reading mode should not rearrange the network.
        if (previousFilters === layoutFilters()) highlight();
        else render();
        if (transform) {
            svg.interrupt().call(zoom.transform, d3.zoomIdentity.translate(transform.x, transform.y).scale(transform.k));
        } else if (selectedId) centerSelected();
        else svg.interrupt().call(zoom.transform, d3.zoomIdentity);
        restoring = false;

        // Apply the saved position after the browser restores its own scroll state.
        const view = history.state?.graphView;
        if (readingArticle && restoreReading(article.node())) return;
        if (view?.scrollY != null) {
            scrollFrame = requestAnimationFrame(() =>
                window.scrollTo({ top: view.scrollY, behavior: "instant" }));
        } else {
            revealLinkedArticle();
        }
    }
    // Article navigation uses pushState, so Blazor can still consider the Graph tab current.
    const graphTab = container.closest(".resume-container")?.querySelector(`.cv-header nav a[href="${canonicalPath}"]`);
    function openOverview(event) {
        if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        svg.style("margin-top", null);
        if (location.href !== graphTab.href) {
            saveView(window.scrollY);
            history.pushState({ ...history.state, cvReading: null, cvReturn: null, graphView: null }, "", graphTab.href);
        } else {
            history.replaceState({ ...history.state, graphView: null }, "");
        }
        restore();
        window.scrollTo({ top: 0, behavior: "instant" });
    }
    graphTab?.addEventListener("click", openOverview);
    window.addEventListener("popstate", restore);
    pendingCenter = !!selectedId;
    render();
    centerSelected();
    restoring = false;
    revealLinkedArticle();

    return {
        syncRoute() {
            const route = routes.current();
            const id = route?.id ?? new URL(location.href).searchParams.get("node");
            const articleView = !!route || (id && location.hash === "#article");
            const hash = route && location.hash.startsWith("#story-") ? location.hash : "";
            if (id !== selectedId || !!articleView !== readingArticle || hash !== storyHash) restore();
        },
        dispose() {
            mediaObserver?.disconnect();
            cancelAnimationFrame(scrollFrame);
            hidePreview();
            window.removeEventListener("scroll", onPreviewScroll, true);
            window.removeEventListener("resize", hidePreview);
            graphTab?.removeEventListener("click", openOverview);
            window.removeEventListener("popstate", restore);
            simulation?.stop();
            svg.interrupt();
            svg.on(".zoom", null);
            root.selectAll("*").remove();
        }
    };
}
