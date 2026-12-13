// Both Razor and the interactive article replace badges while the reader navigates.
export function attachBadgeNotes(container) {
    const controller = new AbortController();
    const options = { signal: controller.signal, capture: true };
    const trigger = "[data-preview] > a, [data-preview] > button, [data-skill-note]";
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
            const data = tag.matches("[data-skill-note]") ? tag.dataset : tag.parentElement.dataset;
            active = tag;
            popover = new bootstrap.Popover(tag, {
                title: data.previewTitle ?? data.skill,
                content: data.preview ?? data.skillNote,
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
