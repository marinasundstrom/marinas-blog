export function init() {
    const toc = document.getElementById("TableOfContents");
    const content = document.querySelector(".main > .page-content");

    if (!toc || !content) return;

    const items = createTable(toc, content);

    if (items.length === 0) return;

    const panel = toc.parentElement;
    const toggle = panel.querySelector('button[aria-controls="TableOfContents"]');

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
        const padding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
        const offset = padding + toggle.offsetHeight;

        let current = items[0];

        for (const item of items) {
            if (item.heading.getBoundingClientRect().top <= offset + 2) {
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

    window.addEventListener("resize", scheduleUpdate);
    window.addEventListener("hashchange", scheduleUpdate);

    function dispose() {
        toggle.removeEventListener("click", toggleContents);
        toc.removeEventListener("click", closeContents);
        panel.removeEventListener("keydown", onKeyDown);
        document.removeEventListener("pointerdown", dismissOutside);
        document.removeEventListener("focusin", dismissOutside);
        window.removeEventListener("scroll", scheduleUpdate);
        window.removeEventListener("resize", scheduleUpdate);
        window.removeEventListener("hashchange", scheduleUpdate);

        if (frame !== null) {
            cancelAnimationFrame(frame);
        }
    }

    update();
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

function createTable(toc, content) {
    toc.replaceChildren();

    const headings = content.querySelectorAll(
        "section[id] > h2, section[id] > h3"
    );

    if (headings.length === 0) return [];

    const name = document.createElement("meta");
    name.setAttribute("itemprop", "name");
    name.content =
        document.getElementById("TableOfContentsTitle")
            ?.textContent.trim() || "Table of contents";

    toc.appendChild(name);

    const rootList = document.createElement("ul");
    const lists = [rootList];
    const items = [];

    for (const heading of headings) {
        const section = heading.parentElement;
        const level = Number(heading.tagName.substring(1)) - 2;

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
        const link = document.createElement("a");

        link.href =
            window.location.pathname +
            window.location.search +
            "#" + encodeURIComponent(section.id);

        link.textContent = heading.textContent.trim();
        link.setAttribute("itemprop", "url");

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
