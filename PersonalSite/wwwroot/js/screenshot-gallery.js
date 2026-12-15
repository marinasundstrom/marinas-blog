customElements.define("screenshot-gallery", class extends HTMLElement {
    constructor() {
        super();
        this.addEventListener("click", event => {
            if (event.defaultPrevented || event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
            const link = event.target.closest("a");
            if (!link) return;
            const shots = [...this.querySelectorAll("a > img")];
            const index = shots.findIndex(image => image.parentElement === link);
            if (index < 0) return;
            event.preventDefault();
            viewScreenshot(this, shots, index);
        });
    }
});

function append(parent, element, text) {
    const child = document.createElement(element);
    if (text) child.textContent = text;
    parent.append(child);
    return child;
}

function viewScreenshot(gallery, shots, index) {
    const dialog = append(gallery, "dialog");
    dialog.className = "screenshot-viewer";
    dialog.setAttribute("aria-label", gallery.getAttribute("aria-label"));
    const toolbar = append(dialog, "div");
    toolbar.className = "viewer-toolbar";

    function control(text, label, action) {
        const button = append(toolbar, "button", text);
        button.type = "button";
        button.setAttribute("aria-label", label);
        button.title = label;
        button.addEventListener("click", action);
        return button;
    }

    const multiple = shots.length > 1;
    if (multiple) control("←", "Previous image", () => show(index - 1));
    const counter = append(toolbar, "span");
    if (multiple) control("→", "Next image", () => show(index + 1));
    const zoom = control("Zoom in", "Zoom in", toggleZoom);
    zoom.className = "viewer-zoom";
    const close = control("×", "Close viewer", () => dialog.close());
    close.autofocus = true;

    const viewport = append(dialog, "div");
    viewport.className = "viewer-viewport";
    const image = append(viewport, "img");
    const caption = append(dialog, "div");
    caption.className = "viewer-caption";
    caption.setAttribute("aria-live", "polite");

    function setZoom(expanded) {
        viewport.classList.toggle("expanded", expanded);
        const label = expanded ? "Fit image" : "Zoom in";
        zoom.textContent = zoom.title = label;
        zoom.setAttribute("aria-label", label);
    }

    function toggleZoom() {
        setZoom(!viewport.classList.contains("expanded"));
    }

    function show(position) {
        index = (position + shots.length) % shots.length;
        const shot = shots[index];
        setZoom(false);
        viewport.scrollTo(0, 0);
        image.src = shot.src;
        image.alt = shot.alt;
        counter.textContent = multiple ? `${index + 1} of ${shots.length}` : "";
        caption.textContent = shot.alt;
    }

    image.addEventListener("click", toggleZoom);
    dialog.addEventListener("keydown", event => {
        if (!multiple || event.altKey || event.metaKey || event.ctrlKey) return;
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
            event.preventDefault();
            show(index + (event.key === "ArrowLeft" ? -1 : 1));
        }
    });
    dialog.addEventListener("click", event => {
        if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener("close", () => dialog.remove(), { once: true });
    show(index);
    dialog.showModal();
}
