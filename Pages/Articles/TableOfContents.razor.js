export function init(panel, dynamicSelector, minimumSections) {
    const toc = panel.querySelector("nav");
    const toggle = panel.querySelector("button");
    const layout = panel.parentElement;
    let items = [];

    function refresh() {
        closeContents();
        activeItem = null;
        const content = layout.querySelector(dynamicSelector || ".page-content");
        items = createTable(toc, content, !!dynamicSelector, minimumSections);
        panel.scrollTop = toc.scrollTop = 0;
        update();
    }

    function toggleContents() {
        const opening = toggle.getAttribute("aria-expanded") !== "true";
        toggle.setAttribute("aria-expanded", String(opening));
        if (opening && activeItem) revealLink(toc, activeItem.link);
    }

    function closeContents() {
        toggle.setAttribute("aria-expanded", "false");
    }

    function dismissOutside(event) {
        if (!panel.contains(event.target)) closeContents();
    }

    function onKeyDown(event) {
        if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
            closeContents();
            toggle.focus({ preventScroll: true });
        }
    }

    toggle.addEventListener("click", toggleContents);
    toc.addEventListener("click", closeContents);
    panel.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", dismissOutside);
    document.addEventListener("focusin", dismissOutside);

    let activeItem = null;
    let frame = null;

    function update() {
        if (!items.length) return;
        const padding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
        const offset = padding + toggle.offsetHeight;

        let current = items[0];

        for (const item of items) {
            const top = item.heading.getBoundingClientRect().top;
            // Adjacent CV sections can share a row or be too near the end to reach the top.
            if (dynamicSelector && item.heading === document.activeElement && top >= offset - 2 && top < innerHeight) {
                current = item;
                break;
            }
            if (top <= offset + 2) {
                current = item;
            } else {
                break;
            }
        }

        if (current === activeItem) return;

        if (activeItem) {
            activeItem.link.classList.remove("active");
            activeItem.link.removeAttribute("aria-current");
        }

        activeItem = current;

        activeItem.link.classList.add("active");
        activeItem.link.setAttribute("aria-current", "location");

        revealLink(toggle.offsetHeight ? toc : panel, current.link);
    }

    function scheduleUpdate() {
        if (frame !== null) return;

        frame = requestAnimationFrame(() => {
            frame = null;
            update();
        });
    }

    window.addEventListener("scroll", scheduleUpdate, {
        passive: true
    });

    layout.addEventListener("focusin", scheduleUpdate);
    window.addEventListener("resize", scheduleUpdate);
    window.addEventListener("hashchange", scheduleUpdate);

    if (dynamicSelector) layout.addEventListener("toc-refresh", refresh);

    function dispose() {
        layout.removeEventListener("toc-refresh", refresh);
        toggle.removeEventListener("click", toggleContents);
        toc.removeEventListener("click", closeContents);
        panel.removeEventListener("keydown", onKeyDown);
        document.removeEventListener("pointerdown", dismissOutside);
        document.removeEventListener("focusin", dismissOutside);
        window.removeEventListener("scroll", scheduleUpdate);
        layout.removeEventListener("focusin", scheduleUpdate);
        window.removeEventListener("resize", scheduleUpdate);
        window.removeEventListener("hashchange", scheduleUpdate);

        if (frame !== null) {
            cancelAnimationFrame(frame);
        }
    }

    refresh();
    return { dispose };
}

// Only scroll the list, never the article behind it.
function revealLink(container, link) {
    if (container.scrollHeight <= container.clientHeight) return;
    const bounds = container.getBoundingClientRect();
    const item = link.getBoundingClientRect();
    if (item.top < bounds.top) container.scrollTop += item.top - bounds.top;
    if (item.bottom > bounds.bottom) container.scrollTop += item.bottom - bounds.bottom;
}

function createTable(toc, content, dynamic, minimumSections) {
    toc.replaceChildren();
    if (!content) return [];

    const headings = content.querySelectorAll(dynamic ? "h2" : "section[id] > h2, section[id] > h3");
    if (headings.length < minimumSections) return [];

    if (!dynamic) {
        const name = document.createElement("meta");
        name.setAttribute("itemprop", "name");
        name.content = toc.getAttribute("aria-label");
        toc.appendChild(name);
    }

    const rootList = document.createElement("ul");
    const lists = [rootList];
    const items = [];

    for (const heading of headings) {
        const section = heading.parentElement;
        const level = dynamic ? 0 : Number(heading.tagName.substring(1)) - 2;

        while (lists.length > level + 1) {
            lists.pop();
        }

        while (lists.length < level + 1) {
            const parentList = lists[lists.length - 1];
            const parentItem = parentList.lastElementChild;

            if (!parentItem) break;

            const nestedList = document.createElement("ul");

            parentItem.appendChild(nestedList);
            lists.push(nestedList);
        }

        const li = document.createElement("li");
        const link = document.createElement(dynamic ? "button" : "a");
        if (dynamic) {
            // Keep section jumps within the current article history entry.
            link.type = "button";
            link.addEventListener("click", () => {
                const disclosure = heading.closest("details");
                if (disclosure) disclosure.open = true;
                heading.tabIndex = -1;
                heading.focus({ preventScroll: true });
                heading.scrollIntoView({ block: "start" });
            });
        } else {
            link.href = window.location.pathname + window.location.search + "#" + encodeURIComponent(section.id);
            link.setAttribute("itemprop", "url");
        }
        link.textContent = heading.textContent.trim();

        li.appendChild(link);
        lists[lists.length - 1].appendChild(li);

        items.push({
            heading,
            section,
            link
        });
    }

    toc.appendChild(rootList);

    return items;
}
