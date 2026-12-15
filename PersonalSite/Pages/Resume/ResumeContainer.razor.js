// One reading position per view, scoped to this tab's running app.
const positions = new Map();
// A history return can include an old section fragment even after the reader
// scrolled beyond it. Fresh links to a section should still jump there.
let historyDestination;
window.addEventListener("popstate", () => { historyDestination = location.href; });

export function attach(container, path) {
    const notes = path === "/cv/timeline" ? null : attachBadgeNotes(container);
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

    if (saved && saved.search === search && (!location.hash || returning)) {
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
