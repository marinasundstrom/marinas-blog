// Both Razor and the interactive article replace their badges as the reader navigates.
export function attachBadgeNotes(container) {
    const controller = new AbortController();
    const options = { signal: controller.signal, capture: true };
    let active;
    let popover;

    function hide() {
        popover?.dispose();
        active?.removeAttribute("aria-describedby");
        popover = active = null;
    }

    function show(event) {
        const tag = event.target.closest("[data-skill], [data-context-note], [data-skill-info]");
        if (!tag || tag === active) return;
        hide();
        active = tag;
        const data = (tag.hasAttribute("data-skill-info") ? tag.previousElementSibling : tag).dataset;
        popover = new bootstrap.Popover(tag, {
            title: data.context ?? data.skill,
            content: data.contextNote ?? data.skillNote ?? data.skillPreview,
            container,
            customClass: data.skillPreview ? "skill-preview" : "",
            trigger: "manual",
            placement: "auto",
            animation: false
        });
        popover.show();
    }

    container.addEventListener("pointerover", event => {
        if (event.pointerType !== "touch" && !active?.matches(":focus-visible")) show(event);
    }, options);
    container.addEventListener("focusin", show, options);
    for (const type of ["pointerleave", "focusout"]) {
        container.addEventListener(type, event => {
            if (event.target === active) hide();
        }, options);
    }
    container.addEventListener("keydown", event => {
        if (event.key === "Escape") hide();
    }, options);
    container.addEventListener("click", event => {
        if (event.target.closest("[data-skill-info], button[data-context-note]")) show(event);
        else hide();
    }, options);
    window.addEventListener("popstate", hide, options);

    return {
        dispose() {
            controller.abort();
            hide();
        }
    };
}
