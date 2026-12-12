
let cleanup = null;

export function init() {
    dispose();

    const toc = document.getElementById("TableOfContents");
    const content = document.querySelector(".main > .page-content");

    if (!toc || !content) return;

    const items = createTable(toc, content);

    if (items.length === 0) return;

    let activeItem = null;
    let frame = null;

    function update() {
        const offset =
            parseFloat(
                getComputedStyle(document.documentElement)
                    .scrollPaddingTop
            ) || 0;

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

    cleanup = () => {
        window.removeEventListener("scroll", scheduleUpdate);
        window.removeEventListener("resize", scheduleUpdate);
        window.removeEventListener("hashchange", scheduleUpdate);

        if (frame !== null) {
            cancelAnimationFrame(frame);
        }
    };

    update();
}

export function dispose() {
    cleanup?.();
    cleanup = null;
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
