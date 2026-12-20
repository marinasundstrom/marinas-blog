import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { chromium } from "playwright";

let browser;
before(async () => { browser = await chromium.launch(); });
after(async () => { await browser?.close(); });

async function open(t, route) {
    const page = await browser.newPage({
        baseURL: process.env.CV_BASE_URL ?? "https://localhost:7284",
        ignoreHTTPSErrors: true
    });
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    t.after(async () => {
        await page.close();
        assert.deepEqual(errors, []);
    });
    await page.goto(route, { waitUntil: "domcontentloaded" });
    return page;
}

async function match(t, terms) {
    const page = await open(t, "/cv/match");
    await page.getByRole("button", { name: "Check requirements" }).click();
    await page.locator("#interests").fill(terms);
    await page.getByRole("search").getByRole("button", { name: "Check requirements" }).click();
    await page.locator(".work-example").first().waitFor();
    return page;
}

// Contextual role headings are not selected CV entries. Each entry has
// separate screen and print links, so only inspect the active media variant.
function cvEntries(page) {
    return page.locator(".cv-document .cv-entry > .result a:visible");
}

test("a missing requirement can exclude partial matches and the filter is reversible", async t => {
    const page = await match(t, "Blazor, MissingSkillForTest");
    const together = page.getByLabel("Show only positions or projects that meet all requirements");
    const status = page.locator(".report .status");
    assert.match(await status.innerText(), /1 of 2/);
    await together.check();
    assert.match(await status.innerText(), /No single position or project/);
    assert.equal(await page.locator(".work-example").count(), 0);
    await together.uncheck();
    await page.locator(".work-example").first().waitFor();
});

test("professional scope narrows evidence and preserves manual CV choices through printing", async t => {
    const page = await match(t, "Blazor, ASP.NET Core");
    await page.getByLabel("Show only positions or projects that meet all requirements").check();
    await page.getByText("Browse skills and work contexts", { exact: true }).click();
    const scope = page.getByLabel(/Professional experience only/);
    const independent = page.locator('.report a[href*="/independent/"]');
    assert.ok(await independent.count() > 0);
    await scope.check();
    assert.equal(await independent.count(), 0);
    await page.locator(".coverage > summary").click();
    const evidence = page.locator(".requirement-examples").first();
    await evidence.locator("summary").click();
    await evidence.locator(".work-example").first().waitFor();
    await page.setViewportSize({ width: 375, height: 820 });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));

    await page.getByRole("button", { name: "Create tailored CV" }).click();
    await page.getByText("Choose positions and projects", { exact: true }).click();
    await page.getByRole("button", { name: "Clear selection" }).click();
    const status = page.locator(".report .status");
    assert.match(await status.innerText(), /covers 0 of 2/);
    const choice = page.locator(".picker input").first();
    await choice.check();
    const title = await cvEntries(page).innerText();
    await page.getByRole("button", { name: "Edit criteria" }).click();
    await scope.uncheck();
    await scope.check();
    assert.equal(await cvEntries(page).innerText(), title);
    assert.match(await status.innerText(), /covers 2 of 2/);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));

    await page.emulateMedia({ media: "print" });
    assert.ok(await page.locator('.contact [href^="mailto:"]').isVisible());
    assert.equal(await cvEntries(page).innerText(), title);
    assert.ok(await page.locator(".picker:visible").count() === 0);
    assert.ok(await scope.isHidden());
    const pdf = await page.pdf({ format: "A4", preferCSSPageSize: true });
    assert.equal(pdf.toString("ascii", 0, 5), "%PDF-");
});

test("graph categories toggle work projects and stories independently", async t => {
    const page = await open(t, "/cv/graph");
    await page.locator(".graph-node").first().waitFor({ state: "attached" });
    await page.getByLabel("Categories", { exact: true }).filter({ visible: true }).first().click();
    const categories = page.getByRole("group", { name: "Categories" });
    const projects = categories.getByLabel("Work projects");
    const stories = categories.getByLabel("Stories");
    const nodes = kind => page.locator('.graph-node[aria-label$=", ' + kind + '"]');
    assert.ok(await nodes("Skill").count() > 0);
    assert.ok(await nodes("Professional experience").count() > 0);
    assert.equal(await nodes("Work project").count(), 0);
    assert.equal(await nodes("Story").count(), 0);
    await projects.check();
    assert.ok(await nodes("Work project").count() > 0);
    await stories.check();
    assert.ok(await nodes("Story").count() > 0);
    await projects.uncheck();
    assert.equal(await nodes("Work project").count(), 0);
    assert.ok(await nodes("Story").count() > 0);
});

test("a skill link in Match opens its graph article and returns to the graph", async t => {
    const page = await match(t, "Blazor");
    await page.locator(".coverage > summary").click();
    await page.locator(".outcomes").getByRole("link", { name: "Blazor", exact: true }).click();
    await page.waitForURL("**/cv/graph/skill/blazor");
    await page.locator(".graph-info h1").getByText("Blazor", { exact: true }).waitFor();
    await page.locator(".graph-info-top").getByText("Back to graph").click();
    await page.locator("svg.graph-svg").waitFor();
});

test("Tailor CV can add missing evidence without replacing chosen entries", async t => {
    const page = await match(t, "Blazor, ASP.NET Core, MissingSkillForTest");
    await page.getByRole("button", { name: "Create tailored CV" }).click();
    const status = page.locator(".report .status");
    assert.match(await status.innerText(), /No documented example — MissingSkillForTest/);
    await page.getByText("Choose positions and projects", { exact: true }).click();
    await page.getByRole("button", { name: "Clear selection" }).click();
    const partial = page.locator(".picker:not(.sample-picker) label").filter({ hasText: "ASP.NET Core" }).filter({ hasNotText: "Blazor" }).first();
    await partial.getByRole("checkbox").check();
    const selected = await cvEntries(page).innerText();
    assert.match(await status.innerText(), /Available but not selected — Blazor/);
    const suggestion = page.locator(".suggestion");
    assert.equal(await suggestion.locator("small").innerText(), "Adds Blazor");
    await suggestion.getByRole("button").click();
    assert.ok(await suggestion.isHidden());
    assert.match(await status.innerText(), /covers 2 of 3/);
    assert.ok((await cvEntries(page).allInnerTexts()).includes(selected));
    await page.emulateMedia({ media: "print" });
    assert.ok(await status.isHidden());
    assert.doesNotMatch(await page.locator("body").innerText(), /MissingSkillForTest/);
});

test("choosing evidence in Match updates every copy and carries over to the CV", async t => {
    const page = await match(t, "Blazor");
    await page.setViewportSize({ width: 375, height: 820 });
    const summary = page.locator(".report-heading .selection-summary");
    assert.match(await summary.getByRole("status").innerText(), /^\d+ of \d+ selected$/);
    await summary.getByRole("button", { name: "Edit selection" }).click();
    await page.getByRole("button", { name: "Clear selection" }).click();
    assert.match(await summary.innerText(), /^0 of /);
    const example = page.locator(".work-example").first();
    const title = await example.locator(".result a:visible").innerText();
    await page.locator(".coverage > summary").click();
    const details = page.locator(".requirement-examples");
    await details.locator("summary").click();
    const copy = details.getByRole("checkbox", { name: "Include in tailored CV — " + title, exact: true });
    await copy.check();
    assert.ok(await example.getByRole("checkbox").isChecked());
    assert.match(await summary.innerText(), /^1 of /);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));

    await page.getByRole("button", { name: "Create tailored CV" }).click();
    assert.equal(await cvEntries(page).innerText(), title);
    await page.getByText("Choose positions and projects", { exact: true }).click();
    await page.locator(".picker input:checked").uncheck();
    await page.getByRole("button", { name: "Check requirements" }).click();
    assert.ok(!await example.getByRole("checkbox").isChecked());
    await page.getByRole("button", { name: "Use suggested selection" }).click();
    assert.ok(await example.getByRole("checkbox").isChecked());
});

test("selected work samples follow the filters and print independently of role coverage", async t => {
    const page = await match(t, "Service Discovery");
    await page.getByRole("button", { name: "Edit selection", exact: true }).click();
    const videos = page.locator(".matched-samples .sample").filter({ has: page.locator('a[aria-haspopup="dialog"]') });
    const first = videos.first();
    const url = await first.locator("a").first().getAttribute("href");
    assert.equal(await page.locator(".matched-samples input:checked").count(), 0);
    await first.getByRole("checkbox").check();
    assert.match(await page.locator(".report-heading [role=status]").innerText(), /· 1 work sample$/);
    await page.getByRole("button", { name: "Create tailored CV" }).click();
    const picker = page.locator(".sample-picker");
    const preview = page.locator(".cv-samples");
    assert.equal(await preview.locator(".sample > a").getAttribute("href"), url);
    await picker.locator("summary").click();
    await picker.locator("input:checked").uncheck();
    assert.ok(await preview.isHidden());
    const second = picker.locator("input").nth(1);
    await second.check();
    const secondUrl = await preview.locator(".sample > a").getAttribute("href");
    assert.notEqual(secondUrl, url);
    await page.getByRole("button", { name: "Edit criteria" }).click();
    await page.getByText("Browse skills and work contexts", { exact: true }).click();
    const scope = page.getByLabel(/Professional experience only/);
    await scope.check();
    assert.ok(await preview.isHidden());
    await scope.uncheck();
    assert.equal(await preview.locator(".sample > a").getAttribute("href"), secondUrl);
    await page.getByText("Choose positions and projects", { exact: true }).click();
    await page.getByRole("button", { name: "Clear selection" }).click();
    assert.match(await page.locator(".report .status").innerText(), /covers 0 of 1/);
    assert.ok(await page.getByRole("button", { name: "Print / Save PDF" }).isVisible());
    await page.emulateMedia({ media: "print" });
    assert.ok(await picker.isHidden());
    assert.ok(await preview.isVisible());
    const printed = await page.locator("body").innerText();
    assert.ok(printed.includes(secondUrl));
    assert.ok(!printed.includes(url));
});

test("the active Graph tab resets the overview from an article or a filtered graph", async t => {
    const page = await open(t, "/cv/graph?node=skill%3ABlazor&q=Blazor&types=skill");
    const graph = page.locator("svg.graph-svg");
    await graph.waitFor({ timeout: 15000 });
    await page.getByRole("link", { name: "Read article", exact: true }).click({ timeout: 5000 });
    await page.locator(".graph-info h1").waitFor();
    const tab = page.getByRole("navigation", { name: "CV navigation" }).getByRole("link", { name: "Graph" });
    await tab.click();
    async function checkOverview() {
        await graph.waitFor({ timeout: 3000 });
        assert.equal(page.url(), new URL("/cv/graph", page.url()).href);
        assert.equal(await page.locator(".graph-search input").inputValue(), "");
        assert.ok(await page.locator(".graph-selection").isHidden());
        assert.ok(await page.locator('.graph-node[aria-label$=", Professional experience"]').count() > 0);
        assert.equal(await graph.locator(":scope > g").getAttribute("transform"), "translate(0,0) scale(1)");
    }
    await checkOverview();
    await page.goBack();
    await page.locator(".graph-info h1").waitFor({ timeout: 3000 });
    await page.locator(".graph-info-top").getByText("Back to graph").click();
    assert.equal(await page.locator(".graph-search input").inputValue(), "Blazor");
    await tab.press("Enter");
    await checkOverview();
});

test("role articles link both ways across the timeline even with roles hidden on the graph", async t => {
    const route = "/cv/graph/experience/hsb-2022-04-20-software-developer?types=skill";
    const page = await open(t, route);
    await page.setViewportSize({ width: 375, height: 820 });
    const nav = page.getByRole("navigation", { name: "Browse positions" });
    await nav.waitFor({ timeout: 15000 });
    assert.equal(await nav.count(), 1);
    assert.equal(await page.locator(".graph-info > header").getByRole("navigation", { name: "Browse positions" }).count(), 0);
    const previous = nav.getByRole("link", { name: /Previous position/ });
    assert.match(await previous.innerText(), /\d{4}-\d{2}/);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await previous.click();
    assert.notEqual(new URL(page.url()).pathname, route.split("?")[0]);
    assert.equal(new URL(page.url()).searchParams.get("types"), "skill");
    await nav.getByRole("link", { name: /Next position.*HSB/ }).click();
    assert.equal(page.url(), new URL(route, page.url()).href);
});

test("position navigation follows the Timeline in both directions", async t => {
    const page = await open(t, "/cv/timeline?activity=Employment,Assignments");
    const rows = page.locator(".year li.Employment a, .year li.Assignments a");
    await rows.first().waitFor();
    const newestFirst = await rows.evaluateAll(links => links.map(link => new URL(link.href).pathname));
    for (const [assignment, employment] of [["hsb", "nexer-group"], ["bra-braathens-regional-airlines", "tedsys-ab"]]) {
        const index = newestFirst.findIndex(path => path.includes("/experience/" + assignment + "-"));
        assert.ok(index >= 0);
        assert.ok(newestFirst[index + 1].includes("/experience/" + employment + "-"));
    }
    await rows.first().click();
    const nav = page.getByRole("navigation", { name: "Browse positions" });
    await nav.waitFor();
    assert.equal(await nav.locator('[rel="next"]').count(), 0);
    for (const older of newestFirst.slice(1)) {
        await nav.locator('[rel="prev"]').click();
        assert.equal(new URL(page.url()).pathname, older);
    }
    assert.equal(await nav.locator('[rel="prev"]').count(), 0);
    for (const newer of newestFirst.slice(0, -1).reverse()) {
        await nav.locator('[rel="next"]').click();
        assert.equal(new URL(page.url()).pathname, newer);
    }
});

for (const width of [1280, 375]) test(`Back to graph keeps the selected node centered at ${width}px`, async t => {
    const page = await open(t, "/cv/graph");
    await page.setViewportSize({ width, height: 800 });
    const node = page.locator('.graph-node[aria-label="Blazor, Skill"]');
    await node.press("Enter", { timeout: 15000 });
    await page.getByRole("link", { name: "Read article", exact: true }).click();
    await page.locator(".graph-info-top").getByText("Back to graph").click();
    const offset = await node.locator("circle").evaluate(async circle => {
        for (let i = 0; i < 10; i++) await new Promise(requestAnimationFrame);
        const graph = circle.ownerSVGElement.getBoundingClientRect();
        const point = circle.getBoundingClientRect();
        return Math.hypot(point.left + point.width / 2 - graph.left - graph.width / 2,
            point.top + point.height / 2 - graph.top - graph.height / 2);
    });
    const graph = page.locator("svg.graph-svg");
    const scale = await graph.locator(":scope > g").evaluate(g => g.transform.baseVal.consolidate().matrix.a);
    assert.equal(scale, 1.5);
    assert.ok(offset < 1, `Selected node drifted ${offset}px from the center`);
});

test("returning from Tedsys centers the role without fitting the entire group", async t => {
    const page = await open(t, "/cv/graph/experience/tedsys-ab-2016-05-01-software-developer");
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.locator(".graph-info-top").getByText("Back to graph").click();
    const graph = page.locator("svg.graph-svg");
    await graph.evaluate(async () => {
        for (let i = 0; i < 60; i++) await new Promise(requestAnimationFrame);
    });
    const bounds = await graph.boundingBox();
    assert.equal(await graph.locator(".graph-edge-label:visible").count(), 0);
    assert.equal(await graph.locator(":scope > g").evaluate(g => g.transform.baseVal.consolidate().matrix.a), 1.5);
    const selected = await graph.locator('[aria-pressed="true"] circle').boundingBox();
    assert.ok(Math.abs(selected.x + selected.width / 2 - bounds.x - bounds.width / 2) < 1);
    assert.ok(Math.abs(selected.y + selected.height / 2 - bounds.y - bounds.height / 2) < 1);
});

/*
// Disabled: Must be updated
test("small selections show relationship labels and committing Java zooms in once", async t => {
    const page = await open(t, "/cv/graph");
    const graph = page.locator("svg.graph-svg");
    const search = page.locator(".graph-search input");
    await graph.waitFor();
    const scale = () => graph.locator(":scope > g").evaluate(g => g.transform.baseVal.consolidate().matrix.a);
    for (let i = 0; i < 2; i++) {
        await search.fill("Java");
        await search.press("Enter");
        assert.ok(Math.abs(await scale() - 1.3) < 0.001);
    }
    const labels = graph.locator(".graph-edge-label:visible");
    assert.equal(await labels.count(), 4);
    await page.getByLabel("Relationships", { exact: true }).filter({ visible: true }).first().click();
    await page.locator(".graph-mode").selectOption("simple");
    assert.equal(await labels.count(), 0);
    await page.locator(".graph-mode").selectOption("all");
    assert.ok(await labels.count() > 4);
});
*/

test("typing and filters stay still while committing Java centers the highlighted group once", async t => {
    const page = await open(t, "/cv/graph");
    const graph = page.locator("svg.graph-svg");
    const search = page.locator(".graph-search input");
    await graph.waitFor();
    const snapshot = () => graph.evaluate(svg => [
        svg.getBoundingClientRect().top,
        svg.querySelector("g").getAttribute("transform"),
        ...[...svg.querySelectorAll('.graph-node[aria-label$=", Skill"]')].map(n => n.getAttribute("transform"))
    ]);
    await graph.hover();
    await page.mouse.wheel(0, -180);
    await search.focus();
    const before = await snapshot();
    const zoom = () => graph.evaluate(svg => svg.querySelector("g").getCTM().a);
    const scale = await zoom();
    await search.pressSequentially("Java");
    assert.deepEqual(await snapshot(), before);
    await search.press("Enter");
    await page.locator(".graph-selection").getByText("Java", { exact: true }).waitFor();
    const initial = await snapshot();
    assert.equal(await zoom(), scale);
    assert.equal(initial[0], before[0]);
    assert.deepEqual(initial.slice(2), before.slice(2));
    const offset = await graph.evaluate(svg => {
        const bounds = svg.getBoundingClientRect();
        const points = [...svg.querySelectorAll('.graph-node[opacity="1"] circle')].map(n => n.getBoundingClientRect());
        const x = points.map(p => p.x + p.width / 2);
        const y = points.map(p => p.y + p.height / 2);
        return Math.hypot((Math.min(...x) + Math.max(...x) - bounds.left - bounds.right) / 2,
            (Math.min(...y) + Math.max(...y) - bounds.top - bounds.bottom) / 2);
    });
    assert.ok(offset < 1, `Search group is ${offset}px from center`);
    await page.getByLabel("Categories", { exact: true }).filter({ visible: true }).first().click();
    const projects = page.getByRole("group", { name: "Categories" }).getByLabel("Work projects");
    await projects.check();
    assert.deepEqual(await snapshot(), initial);
    await projects.uncheck();
    assert.deepEqual(await snapshot(), initial);
    await page.keyboard.press("Escape");
    await page.getByLabel("Relationships", { exact: true }).filter({ visible: true }).first().click();
    await page.locator(".graph-advanced").getByLabel("Key skills only").check({ timeout: 5000 });
    assert.deepEqual(await snapshot(), initial);
});

test("dense selections use a fixed zoom and show relationships in previews", async t => {
    const page = await open(t, "/cv/graph/skill/asp-net-core");
    await page.locator(".graph-info-top").getByText("Back to graph").click();
    const graph = page.locator("svg.graph-svg");
    assert.ok(await graph.locator('.graph-node[opacity="1"]').count() > 10);
    assert.equal(await graph.locator(":scope > g").evaluate(g => g.transform.baseVal.consolidate().matrix.a), 1.5);
    assert.equal(await graph.locator('.graph-node[opacity="0.08"] text:visible').count(), 0);
    assert.equal(await graph.locator(".graph-edge-label:visible").count(), 0);
    const neighbor = graph.locator('.graph-label-link[aria-pressed="false"]').first();
    await neighbor.focus();
    const fact = page.locator(".graph-node-preview .graph-preview-fact").filter({ hasText: /ASP.NET Core/ }).first();
    await fact.waitFor({ timeout: 3000 });

    // The settling layout can move nodes under a stationary mouse after keyboard focus.
    const selected = graph.locator('[aria-pressed="true"]');
    await selected.dispatchEvent("pointerenter", { pointerType: "mouse" });
    await selected.dispatchEvent("pointerleave", { pointerType: "mouse" });
    assert.ok(await fact.isVisible(), "Pointer transitions should preserve the focused preview");
    await neighbor.press("Escape");
    assert.ok(await fact.isHidden());
});


test("CV structures preserve selected entries and coverage, with contextual roles only in role-based layout", async t => {
    const page = await match(t, "Blazor, ASP.NET Core");
    await page.getByRole("button", { name: "Create tailored CV" }).click();
    const presentation = page.locator(".cv-presentation");
    await presentation.waitFor();
    await presentation.locator("summary").click();
    const structure = page.getByLabel("CV structure", { exact: true });
    assert.equal(await structure.inputValue(), "RoleBased");
    await page.getByText("Choose positions and projects", { exact: true }).click();
    await page.getByRole("button", { name: "Clear selection" }).click();
    const project = page.locator(".picker:not(.sample-picker) label").filter({ hasText: "Work project" }).first();
    await project.getByRole("checkbox").check();
    const entries = cvEntries(page);
    const selected = await entries.allInnerTexts();
    assert.equal(selected.length, 1);
    const document = page.locator(".cv-document");
    assert.equal(await document.locator(".cv-role-context").count(), 1);
    assert.equal(await document.locator(".cv-role-group .cv-nested-project .cv-entry").count(), 1);
    const status = page.locator(".report .status");
    const coverage = await status.innerText();
    assert.ok(await presentation.evaluate(el => !!(el.compareDocumentPosition(window.document.querySelector(".cv-document")) & Node.DOCUMENT_POSITION_FOLLOWING)));
    for (const [value, heading] of [["ProjectBased", "Selected projects"], ["SeparateSections", "Work projects"], ["Chronological", "Experience and projects"], ["RoleBased", "Professional experience"]]) {
        await structure.selectOption(value);
        await document.getByRole("heading", { name: heading, exact: true }).waitFor();
        assert.deepEqual(await entries.allInnerTexts(), selected);
        assert.equal(await status.innerText(), coverage);
        assert.equal(await document.locator(".cv-role-context").count(), value === "RoleBased" ? 1 : 0);
        assert.equal(await page.locator(".picker:not(.sample-picker) input:checked").count(), 1);
    }
    await page.setViewportSize({ width: 375, height: 820 });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.emulateMedia({ media: "print" });
    assert.ok(await presentation.isHidden());
    assert.deepEqual(await entries.allInnerTexts(), selected);
    assert.equal(await document.locator(".cv-role-context").count(), 1);
});

test("CV presentation toggles skill levels and languages in preview and print", async t => {
    const page = await match(t, "Blazor");
    await page.getByRole("button", { name: "Create tailored CV" }).click();
    const presentation = page.locator(".cv-presentation");
    await presentation.locator("summary").click();
    const levels = presentation.getByLabel("Include skill levels in CV");
    const languages = presentation.getByLabel("Include languages in CV");
    const dots = page.locator(".cv-document .cv-focus-skills .skill-level");
    const languageSection = page.locator(".cv-document .cv-languages");
    assert.ok(await levels.isChecked());
    assert.ok(await dots.count() > 0);
    const selected = await cvEntries(page).allInnerTexts();
    await levels.uncheck();
    assert.equal(await dots.count(), 0);
    await languages.check();
    assert.ok(await languageSection.isVisible());
    await page.emulateMedia({ media: "print" });
    assert.ok(await presentation.isHidden());
    assert.equal(await dots.count(), 0);
    assert.ok(await languageSection.isVisible());
    assert.deepEqual(await cvEntries(page).allInnerTexts(), selected);
    await page.emulateMedia({ media: "screen" });
    await levels.check();
    await languages.uncheck();
    assert.ok(await dots.count() > 0);
    assert.equal(await languageSection.count(), 0);
    await page.emulateMedia({ media: "print" });
    assert.ok(await dots.first().isVisible());
    assert.equal(await languageSection.count(), 0);
    assert.deepEqual(await cvEntries(page).allInnerTexts(), selected);
});

test("role pages distinguish direct assignments, project evidence and preferences", async t => {
    const page = await open(t, "/");
    await page.route("**/pages/resume.json", route => route.fulfill({ json: {
        profile: { location: "", email: "", jobSearch: { active: true, preferences: "" }, preferredRoleIds: ["consultant"] },
        experience: [{
            title: "Test position", company: "Example", contexts: { "Small team": {} }, startDate: "2020-01-01", endDate: "2020-12-31",
            roleAssignments: { consultant: { performed: true }, "technical-lead": { formallyAssigned: true } },
            projects: [{
                id: "example", title: "Example project", contexts: { "Business systems": {} }, skills: { "C#": {}, Blazor: {} },
                roleAssignments: { consultant: { performed: true }, "backend-developer": {
                    description: "I maintained the service API.", performed: true, emergedInformally: true, skills: ["C#"],
                    responsibilities: [{ description: "Maintain the test endpoint.", actuallyHeld: true }]
                } }
            }]
        }], education: [], projects: []
    } }));
    await page.goto("/cv");
    const held = page.getByRole("region", { name: "Roles I’ve held" });
    await held.getByRole("link", { name: /Backend Developer/ }).waitFor();
    assert.equal(await held.getByRole("link").count(), 2);
    assert.equal(await held.getByRole("link", { name: /Technical Lead/ }).count(), 0);
    const tabs = page.getByRole("navigation", { name: "CV navigation" });
    assert.deepEqual(await tabs.getByRole("link").allTextContents(), ["CV", "Timeline", "Graph", "Match"]);
    await page.getByRole("navigation", { name: "Explore my background" }).getByRole("link", { name: /Explore work by role/ }).click();
    await page.getByRole("heading", { name: "Roles of interest" }).waitFor();
    const consultant = page.locator(".role-list li").filter({ has: page.getByRole("link", { name: /Consultant/ }) });
    assert.equal(await consultant.count(), 1);
    assert.match(await consultant.innerText(), /1 position\s*· 1 project/);
    const backend = page.locator(".role-list li").filter({ has: page.getByRole("link", { name: /Backend Developer/ }) });
    assert.match(await backend.locator("small").innerText(), /^\s*· 1 project\s*$/);
    await page.getByRole("link", { name: /Backend Developer/ }).click();
    const article = page.locator("article.graph-info");
    await article.getByRole("heading", { name: "Positions and projects" }).waitFor();
    const assignment = article.locator(".graph-connection").filter({ has: page.getByRole("link", { name: "Example project", exact: true }) });
    assert.ok(await assignment.getByText("I maintained the service API.").isVisible());
    assert.ok(await assignment.getByRole("link", { name: "Business systems", exact: true }).isVisible());
    assert.equal(await assignment.getByRole("link", { name: "Small team", exact: true }).count(), 0);
    await article.locator("summary").filter({ hasText: "Assignment details" }).click();
    assert.ok(await assignment.getByRole("link", { name: "Consultant", exact: true }).isVisible());
    assert.match(await article.innerText(), /Maintain the test endpoint/);
    assert.match(await article.innerText(), /Held in practice/);
    assert.doesNotMatch(await article.innerText(), /Not formally assigned|Blazor/);
    const contexts = article.locator("section").filter({ has: page.getByRole("heading", { name: "Work contexts in this role" }) });
    const contextLink = contexts.getByRole("link", { name: "Business systems (1)", exact: true });
    assert.equal(await contexts.getByRole("link").count(), 1);
    await contextLink.click();
    assert.equal(await page.getByLabel("Explore by role").inputValue(), "Backend Developer");
    await page.getByRole("button", { name: "Remove Business systems" }).waitFor();
    assert.equal(await page.locator(".report .status").innerText(), "1 matching entry");
    const filteredUrl = page.url();
    await page.getByRole("link", { name: "View role overview for Backend Developer" }).click();
    await article.getByRole("heading", { name: "Backend Developer", exact: true }).waitFor();
    await article.getByRole("link", { name: /Back to Match results/ }).first().click();
    await page.waitForURL(filteredUrl);
    await page.getByRole("button", { name: "Remove Business systems" }).waitFor();
    await page.goBack();
    const matchUrl = await article.getByRole("link", { name: "Find matches for this role" }).getAttribute("href");
    await page.goto(matchUrl);
    await page.locator(".work-example").first().waitFor();
    assert.equal(await page.getByLabel("Explore by role").inputValue(), "Backend Developer");
    await page.goBack();
    await article.getByRole("link", { name: "Example project" }).click();
    await article.getByRole("heading", { name: "Professional roles" }).waitFor();
    await page.goto("/cv/graph/experience/example-2020-01-01-test-position");
    await article.getByRole("heading", { name: "Roles on projects" }).waitFor();
    assert.equal(await article.getByRole("link", { name: "Via Example project" }).count(), 2);
    const directRoles = article.locator("section").filter({ has: page.getByRole("heading", { name: "Professional roles", exact: true }) });
    assert.equal(await directRoles.getByRole("link", { name: "Consultant", exact: true }).count(), 1);
});

test("a recruiter can explore a role, narrow by context and print its skills", async t => {
    const page = await open(t, "/cv/match");
    await page.getByLabel("Explore by role").selectOption("System Integrator");
    await page.getByLabel("Narrow by work context").selectOption("Business process automation");
    const chip = page.getByRole("button", { name: "Remove Business process automation" });
    assert.ok(await chip.isVisible());
    assert.equal(await page.locator("#interests").inputValue(), "");
    await page.getByText(/^Skills used in the matching roles/).click();
    const skill = page.locator(".role-skill-examples").filter({ has: page.locator("summary", { hasText: /^MassTransit$/ }) });
    await skill.locator("summary").click();
    assert.ok(await skill.getByRole("link", { name: /Apartment ownership transfer/ }).isVisible());
    assert.match(await skill.innerText(), /existing MassTransit setup/);
    await chip.click();
    assert.equal(await chip.count(), 0);
    await page.getByLabel("Narrow by work context").selectOption("Business process automation");
    await page.locator("#interests").fill("MassTransit");
    await page.getByRole("button", { name: "Find examples" }).click();
    const example = page.locator(".work-example:visible").filter({ hasText: "Apartment ownership transfer" }).first();
    await example.waitFor();
    assert.match(await example.innerText(), /System Integrator skills.*MassTransit/);
    await page.getByRole("button", { name: "Create tailored CV" }).click();
    await page.emulateMedia({ media: "print" });
    const preview = page.locator(".cv-document");
    assert.match(await preview.innerText(), /Apartment ownership transfer/);
    assert.match(await preview.innerText(), /Roles performed.*System Integrator/);
    assert.match(await preview.locator(".cv-focus-skills").innerText(), /MassTransit/);
    const shared = await open(t, page.url());
    await shared.locator(".cv-document").waitFor();
    assert.ok(await shared.getByLabel("Explore by role").isHidden());
    assert.match(await shared.locator(".cv-focus-summary").innerText(), /System Integrator/);
    assert.match(await shared.locator(".cv-focus-summary").innerText(), /Business process automation/);
    await shared.getByRole("button", { name: "Edit criteria" }).click();
    assert.equal(await shared.getByLabel("Explore by role").inputValue(), "System Integrator");
    assert.ok(await shared.getByRole("button", { name: "Remove Business process automation" }).isVisible());
    assert.match(await shared.locator(".cv-document").innerText(), /Apartment ownership transfer/);
    assert.doesNotMatch(await preview.locator(".cv-focus-skills").innerText(), /System Integrator/);
});

test("discovery is the default and carries partial matches into a CV without assessing requirements", async t => {
    const page = await open(t, "/cv/match");
    assert.equal(await page.getByRole("button", { name: "Search the CV" }).getAttribute("aria-pressed"), "true");
    await page.locator("#interests").fill("Blazor, MissingSkillForTest");
    await page.getByRole("button", { name: "Find examples" }).click();
    await page.locator(".work-example:visible").first().waitFor();
    assert.match(await page.locator(".report .status").innerText(), /matching entr/);
    await page.getByRole("button", { name: "Create tailored CV" }).click();
    assert.ok(await cvEntries(page).count() > 0);
    assert.doesNotMatch(await page.locator(".report .status").innerText(), /requirement/i);
    await page.getByRole("button", { name: "Check requirements" }).click();
    assert.match(await page.locator(".report .status").innerText(), /1 of 2/);
});

test("shared Match tabs survive reload and browser history", async t => {
    const page = await open(t, "/cv/match?tab=tailor");
    const active = name => page.getByRole("group", { name: "Choose a view" }).getByRole("button", { name, exact: true }).getAttribute("aria-pressed");
    assert.equal(await active("Tailor CV"), "true");
    await page.getByRole("button", { name: "Check requirements" }).click();
    await page.waitForURL("**/cv/match?tab=requirements");
    await page.getByRole("button", { name: "Tailor CV", exact: true }).click();
    await page.waitForURL("**/cv/match?tab=tailor&from=requirements");
    await page.reload();
    assert.equal(await active("Tailor CV"), "true");
    await page.goBack();
    assert.equal(await active("Check requirements"), "true");
    await page.goForward();
    assert.equal(await active("Tailor CV"), "true");
});

test("a tailored CV link restores its criteria, exact selection, samples and print layout in a fresh session", async t => {
    const page = await match(t, "Service Discovery");
    await page.getByRole("button", { name: "Create tailored CV" }).click();
    await page.getByText("Choose positions and projects", { exact: true }).click();
    await page.getByRole("button", { name: "Clear selection" }).click();
    const empty = await open(t, page.url());
    await empty.getByText(/0 of .* matching entries selected/).waitFor();
    assert.equal(await cvEntries(empty).count(), 0);
    assert.ok(await empty.getByText("Choose a position, project or work sample to preview your CV.").isVisible());

    await page.locator(".picker input").first().check();
    await page.locator(".sample-picker summary").click();
    await page.locator(".sample-picker input").first().check();
    await page.locator(".cv-presentation summary").click();
    await page.getByLabel("CV structure", { exact: true }).selectOption("Chronological");
    await page.getByLabel("Include languages in CV").check();
    await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
    const copy = page.getByRole("button", { name: "Copy link" });
    await copy.click();
    await page.getByText("Link copied.", { exact: true }).waitFor();
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    assert.equal(copied, page.url());
    const shared = await open(t, copied);
    await shared.locator(".cv-document").waitFor();
    assert.equal(await shared.locator("#interests").inputValue(), "Service Discovery");
    assert.equal(await shared.locator(".cv-document").innerText(), await page.locator(".cv-document").innerText());
});

test("return from work articles to Match, role pages and Timeline restores the reading position", async t => {
    const page = await open(t, "/cv/match?role=Backend%20Developer&context=Business%20systems");
    async function roundTrip(link, label, browserBack = false) {
        const url = page.url();
        await link.evaluate(el => el.scrollIntoView({ block: "center", behavior: "instant" }));
        const top = await page.evaluate(() => scrollY);
        await link.click();
        const back = page.locator(".graph-info-top").getByRole("link", { name: "Back to " + label });
        await back.waitFor();
        assert.equal(await back.evaluate(el => el.href), url);
        if (browserBack) await page.goBack();
        else await back.click();
        await page.waitForURL(url);
        await link.waitFor();
        await page.waitForFunction(y => Math.abs(scrollY - y) < 4, top, { timeout: 5000 });
    }
    await page.getByRole("button", { name: "Edit selection" }).click();
    await page.getByRole("button", { name: "Clear selection", exact: true }).click();
    const example = page.locator(".work-example").nth(2);
    await example.getByRole("checkbox").check();
    await roundTrip(example.locator(".result a:visible"), "Match results");
    assert.ok(await example.getByRole("checkbox").isChecked());
    assert.match(await page.locator(".selection-summary [role=status]").innerText(), /^1 of /);

    await page.goto("/cv/roles");
    await roundTrip(page.getByRole("link", { name: /Backend Developer/ }).last(), "Roles");
    await page.getByRole("link", { name: /Backend Developer/ }).last().click();
    const roleArticle = page.locator("article.graph-info");
    const work = roleArticle.getByRole("link", { name: "Apartment ownership transfer", exact: true });
    const details = work.locator("xpath=ancestor::div[contains(@class,'graph-connection')][not(contains(@class,'header'))][1]").locator("details").first();
    await details.locator("summary").click();
    await roundTrip(work, "Backend Developer");
    await details.locator("xpath=self::details[@open]").waitFor();

    await page.goto("/cv/timeline?year=2023");
    const preset = page.getByLabel("Timeline view");
    await preset.selectOption("Personal projects");
    assert.equal(new URL(page.url()).searchParams.get("activity"), "Projects,OpenSource");
    await preset.selectOption("Career");
    await roundTrip(page.locator("section.year a[href*='/cv/graph/experience/']").last(), "Timeline", true);
    assert.equal(await page.getByRole("combobox", { name: /^Year/ }).inputValue(), "2023");
    assert.equal(await preset.inputValue(), "Career");
    await page.getByRole("button", { name: "Work projects", exact: true }).click();
    assert.equal(await preset.inputValue(), "Custom");
});

test("the Solid assignment leads into Mina sidor with distinct featured stories on mobile", async t => {
    const page = await open(t, "/cv/graph/experience/solid-försäkring-2025-01-20-software-developer");
    await page.setViewportSize({ width: 390, height: 844 });
    const article = page.locator("article.graph-info:visible");
    const teamStory = article.getByRole("heading", { name: "Getting started with Blazor together" });
    await teamStory.waitFor();
    const highlights = article.locator(".reading-highlights a");
    assert.deepEqual(await highlights.allTextContents(), ["Small team", "Knowledge sharing"]);
    assert.equal(await article.locator(".story-title").count(), 1);
    await article.locator(".narrative-intro").getByRole("link", { name: "Mina sidor", exact: true }).click();
    await article.getByRole("heading", { name: "Testing BankID sign-in for My Pages" }).waitFor();
    assert.equal(await article.locator(".story-title").first().textContent(), "Testing BankID sign-in for My Pages");
    assert.deepEqual(await highlights.allTextContents(), ["Full-Stack Developer", "Integration with existing systems"]);
    const secondary = article.locator(".secondary-story");
    assert.equal(await secondary.evaluate(el => el.open), false);
    await secondary.locator("summary").click();
    assert.ok(await secondary.locator("p").first().isVisible());
    await page.goBack();
    await teamStory.waitFor();
    const projectUrl = await article.locator(".narrative-intro a").getAttribute("href");
    await page.goto(projectUrl + "#story-blazor-application-structure");
    await secondary.locator("p").first().waitFor();
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
});

test("Consultant search groups assignment projects and shares independent CV choices", async t => {
    const page = await open(t, "/cv/match?role=Consultant");
    await page.getByText("10 matching assignments", { exact: true }).waitFor();
    await page.goto("/cv/match?role=Consultant&q=MFC&edit=1");
    await page.getByText("1 matching assignment", { exact: true }).waitFor();
    const group = page.locator(".consultant-assignment");
    assert.equal(await group.count(), 1);
    await group.getByRole("link", { name: "Tedsys AB", exact: true }).waitFor();
    const position = group.getByRole("checkbox", { name: /Include in tailored CV — Software Engineer · CellaVision/ });
    const project = group.getByRole("checkbox", { name: /Automated blood-cell analysis/ });
    await position.check();
    await project.uncheck();
    assert.ok(await position.isChecked());
    await project.check();
    await position.uncheck();
    assert.ok(await project.isChecked());
    await group.getByText(/Matched · MFC/).first().waitFor();
    await page.getByRole("button", { name: "Create tailored CV" }).click();
    await page.reload();
    const entries = page.locator(".cv-document .cv-entry");
    await entries.first().waitFor();
    assert.equal(await entries.count(), 1);
    assert.match(await entries.innerText(), /Automated blood-cell analysis/);
    assert.doesNotMatch(await entries.innerText(), /Roles performed · Consultant/);
});

test("Consultant skill shortcuts narrow assignments and restore the broader results", async t => {
    const page = await open(t, "/cv/match?role=Consultant&scope=professional");
    await page.getByText("10 matching assignments", { exact: true }).waitFor();
    await page.getByText(/^More skills \(\d+\)$/).click();
    await page.getByRole("button", { name: "MFC, 1 assignment", exact: true }).click();
    await page.getByText("1 matching assignment", { exact: true }).waitFor();
    assert.equal(new URL(page.url()).searchParams.get("skill"), "MFC");
    await page.reload();
    await page.locator(".consultant-assignment").getByRole("link", { name: /Automated blood-cell analysis/ }).waitFor();
    await page.getByRole("button", { name: "Remove MFC skill filter" }).click();
    await page.getByText("10 matching assignments", { exact: true }).waitFor();
    const params = new URL(page.url()).searchParams;
    assert.equal(params.has("skill"), false);
    assert.equal(params.get("scope"), "professional");
    assert.equal(params.get("role"), "Consultant");
});

test("skill-filtered results lead with the skill note and fall back to the project summary", async t => {
    const page = await open(t, "/cv/match?role=Consultant&skill=MassTransit");
    const result = title => page.locator(".assignment-projects .work-example").filter({ hasText: title });
    const hsb = result("Apartment ownership transfer");
    await hsb.waitFor();
    assert.match(await hsb.locator(":scope > p").first().innerText(), /I used MassTransit in the application code/);
    await page.goto("/cv/match?role=Consultant&skill=MFC");
    const cellavision = result("Automated blood-cell analysis");
    await cellavision.waitFor();
    assert.match(await cellavision.locator(":scope > p").first().innerText(), /I developed features in the C\+\+ desktop application/);
});

test("Consultant skill survives all three views and can be removed while editing a shared CV", async t => {
    const page = await open(t, "/cv/match?role=Consultant&scope=professional");
    await page.setViewportSize({ width: 390, height: 844 });
    const modes = page.getByRole("group", { name: "Choose a view" });
    const criteria = page.locator("#match-criteria");
    const chip = criteria.getByRole("button", { name: "Remove MFC skill filter" });
    await page.locator(".assignment-skills summary").click();
    await page.getByRole("button", { name: "MFC, 1 assignment" }).click();
    await chip.waitFor();
    await modes.getByRole("button", { name: "Check requirements" }).click();
    await chip.waitFor();
    await page.getByRole("search").getByRole("button", { name: "Check requirements" }).click();
    await page.getByText("2 of 2 requirements documented.").waitFor();
    await page.getByRole("button", { name: "Create tailored CV" }).click();
    const shared = await open(t, page.url());
    await shared.getByRole("button", { name: "Edit criteria" }).click();
    const sharedChip = shared.locator("#match-criteria").getByRole("button", { name: "Remove MFC skill filter" });
    await sharedChip.waitFor();
    assert.match(await shared.locator(".cv-focus-summary").innerText(), /MFC/);
    await sharedChip.click();
    assert.equal(new URL(shared.url()).searchParams.has("skill"), false);
    assert.doesNotMatch(await shared.locator(".cv-focus-summary").innerText(), /MFC/);
    await shared.getByRole("button", { name: "Search the CV" }).click();
    await shared.getByText("10 matching assignments", { exact: true }).waitFor();
    await page.goto("/cv/match?tab=tailor&q=MFC");
    await page.getByText("1 of 1 matching entry selected", { exact: true }).waitFor();
});

test("editing skills keeps the Match header stable across all three views", async t => {
    const page = await open(t, "/cv/match?q=Blazor");
    await page.setViewportSize({ width: 390, height: 844 });
    const modes = page.getByRole("group", { name: "Choose a view" });
    const tabsTop = () => modes.evaluate(el => Math.round(el.getBoundingClientRect().top + scrollY));
    for (const view of ["Search the CV", "Check requirements", "Tailor CV"]) {
        await modes.getByRole("button", { name: view }).click();
        await page.locator(".report").waitFor();
        if (view === "Tailor CV") await page.getByRole("button", { name: "Edit criteria" }).click();
        const top = await tabsTop();
        const input = page.locator("#interests");
        await input.fill("Blazor, Az");
        await page.getByRole("listbox").getByRole("option").first().click();
        assert.equal(await tabsTop(), top);
        assert.equal(await page.locator(".match-intro").count(), 0);
        if (view === "Tailor CV") assert.ok(await page.locator(".cv-focus-summary").isVisible());
        await input.press("Enter");
        await page.locator(".report").waitFor();
        assert.equal(await tabsTop(), top);
    }
    await page.getByRole("button", { name: "Clear", exact: true }).click();
    await page.locator(".match-intro").waitFor();
});
