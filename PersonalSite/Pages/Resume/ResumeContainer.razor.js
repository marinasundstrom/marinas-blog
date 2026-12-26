import { renderSkillLevel } from "./Skills/SkillLevel.razor.js";

// One reading position per view, scoped to this tab's running app.
const positions = new Map();
// A history return can include an old section fragment even after the reader
// scrolled beyond it. Fresh links to a section should still jump there.
let historyDestination;
globalThis.window?.addEventListener("popstate", () => { historyDestination = location.href; });

// Keep return information in this tab's history, outside shareable article URLs.
let pendingArticle;
function recordArticleLink(event, container) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest("a[href]");
    if (!link || link.classList.contains("graph-return") || link.target || link.origin !== location.origin ||
        !/^\/cv\/graph\/(experience|project|independent|role)\//.test(link.pathname)) return;
    const path = location.pathname;
    let label;
    if (path === "/cv/match") label = new URLSearchParams(location.search).get("tab") === "tailor" ? "tailored CV" : "Match results";
    else if (path === "/cv/timeline") label = "Timeline";
    else if (path === "/cv/roles") label = "Roles";
    else if (path.startsWith("/cv/graph/role/")) label = container.querySelector("article.graph-info h1")?.textContent;
    if (!label || path === link.pathname) return;

    const scope = container.querySelector("article.graph-info:not([hidden])") ?? container;
    const reading = {
        url: location.href, top: window.scrollY,
        details: Array.from(scope.querySelectorAll("details"), item => item.open)
    };
    history.replaceState({ ...history.state, cvReading: reading }, "");
    pendingArticle = { url: location.href, key: window.navigation?.currentEntry?.key, label, destination: link.pathname };
}

export function articleReturn(path) {
    if (pendingArticle?.destination === path) {
        history.replaceState({ ...history.state, cvReturn: pendingArticle }, "");
        pendingArticle = null;
    }
    const source = history.state?.cvReturn;
    return source?.destination === path ? source : null;
}

export function restoreArticleNavigation(article) {
    if (!article.isConnected) return;
    const source = articleReturn(location.pathname);
    if (source) bindArticleReturn(article.querySelector("[data-article-return]"), source);
    restoreReading(article);
}

export function bindArticleReturn(link, source) {
    link.textContent = "← Back to " + source.label.trim();
    link.href = source.url;
    link.addEventListener("click", event => {
        if (event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        event.stopPropagation();
        if (source.key && window.navigation?.entries().some(entry => entry.key === source.key))
            window.navigation.traverseTo(source.key);
        else history.back();
    });
}

export function restoreReading(scope) {
    const saved = history.state?.cvReading;
    if (!saved || saved.url !== location.href) return false;
    scope.querySelectorAll("details").forEach((item, index) => {
        if (index < saved.details.length) item.open = saved.details[index];
    });
    requestAnimationFrame(() => {
        if (scope.isConnected && location.href === saved.url)
            window.scrollTo({ top: saved.top, behavior: "instant" });
    });
    return true;
}

export function attach(container, path) {
    const controller = new AbortController();
    container.addEventListener("click", event => recordArticleLink(event, container),
        { capture: true, signal: controller.signal });
    const badgeNotes = path === "/cv/timeline" || path === "/cv/match" ? null : attachBadgeNotes(container);
    const notes = { dispose() { controller.abort(); badgeNotes?.dispose(); } };
    if (path === "/cv/match" || path === "/cv/roles") restoreReading(container);
    if (path !== "/cv" && path !== "/cv/timeline") return notes;

    const saved = positions.get(path);
    const returning = historyDestination === location.href;
    historyDestination = undefined;
    if (saved?.details.length) {
        container.querySelectorAll("details").forEach((item, index) => {
            if (index < saved.details.length) item.open = saved.details[index];
        });
    }

    // Blazor resets the document when changing routes. Record the last scroll
    // while the list is mounted, before the next page changes its height.
    let top = window.scrollY;
    let search = location.search;
    function remember() {
        if (!container.isConnected) return;
        top = window.scrollY;
        search = location.search;
    }
    window.addEventListener("scroll", remember, { passive: true });

    if (restoreReading(container)) {
        remember();
    } else if (saved && saved.search === search && (!location.hash || returning)) {
        window.scrollTo({ top: saved.top, behavior: "instant" });
        remember();
    } else if (location.hash) {
        // The browser may have looked for the fragment before its section rendered.
        const target = document.getElementById(location.hash.slice(1));
        if (target && container.contains(target)) {
            target.scrollIntoView({ block: "start", behavior: "instant" });
            remember();
        }
    }

    return {
        dispose() {
            window.removeEventListener("scroll", remember);
            positions.set(path, {
                top, search,
                details: Array.from(container.querySelectorAll("details"), item => item.open)
            });
            notes?.dispose();
        }
    };
}

// Both Razor and the interactive article replace badges while the reader navigates.
function attachBadgeNotes(container) {
    const controller = new AbortController();
    const options = { signal: controller.signal, capture: true };
    const trigger = "[data-preview] > a, [data-preview] > button";
    let active;
    let popover;
    let pinned = false;
    let timer;

    function hide() {
        clearTimeout(timer);
        if (!active) return;
        popover.dispose();
        active.removeAttribute("aria-describedby");
        if (pinned) active.setAttribute("aria-expanded", "false");
        pinned = false;
        popover = active = null;
    }

    function show(tag, pin = false) {
        clearTimeout(timer);
        if (active !== tag) {
            hide();
            const data = tag.parentElement.dataset;
            active = tag;
            popover = new bootstrap.Popover(tag, {
                title: data.previewTitle,
                content: data.preview,
                container,
                customClass: "skill-preview",
                trigger: "manual",
                placement: "top",
                fallbackPlacements: ["bottom", "right", "left"],
                animation: false
            });
            const level = Number(data.previewLevel);
            if (Number.isInteger(level) && level >= 1 && level <= 5) {
                tag.addEventListener("inserted.bs.popover", () => {
                    const body = document.getElementById(tag.getAttribute("aria-describedby"))?.querySelector(".popover-body");
                    if (body) body.prepend(renderSkillLevel(body, level, null, { expanded: true }));
                }, { once: true });
            }
            popover.show();
        }
        if (pin) {
            pinned = true;
            tag.setAttribute("aria-expanded", "true");
        }
    }

    container.addEventListener("pointerover", event => {
        if (event.pointerType === "touch" || pinned || active?.matches(":focus-visible")) return;
        if (event.target.closest(".skill-preview")) {
            clearTimeout(timer);
            return;
        }
        const tag = event.target.closest(trigger);
        if (!tag) return;
        clearTimeout(timer);
        timer = setTimeout(() => {
            if (tag.matches(":hover")) show(tag);
        }, 180);
    }, options);

    container.addEventListener("pointerout", event => {
        if (pinned || active?.matches(":focus-visible")) return;
        if (!event.target.closest(trigger + ", .skill-preview")) return;
        clearTimeout(timer);
        timer = setTimeout(hide, 120);
    }, options);

    container.addEventListener("focusin", event => {
        const tag = event.target.closest(trigger);
        if (tag?.matches(":focus-visible") && !tag.matches("[data-preview] > button")) show(tag);
    }, options);
    container.addEventListener("focusout", event => {
        if (event.target === active) hide();
    }, options);

    container.addEventListener("click", event => {
        const button = event.target.closest("[data-preview] > button");
        if (button && !(pinned && active === button)) show(button, true);
        else if (!event.target.closest(".skill-preview")) hide();
    }, options);
    document.addEventListener("pointerdown", event => {
        if (!active?.contains(event.target) && !event.target.closest(".skill-preview")) hide();
    }, options);
    document.addEventListener("keydown", event => {
        if (event.key === "Escape") hide();
    }, options);
    window.addEventListener("popstate", hide, options);

    return {
        dispose() {
            controller.abort();
            hide();
        }
    };
}

// Called after Blazor has rendered the expanded section and closed the TOC.
export async function scrollToSection(section) {
    await new Promise(resolve => requestAnimationFrame(resolve));
    if (location.hash !== `#${section}`) return;
    const target = document.getElementById(section);
    if (target?.closest(".resume-page")) {
        target.scrollIntoView({ block: "start", behavior: "instant" });
    }
}
