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

    open(index = 0) {
        const shots = this.querySelectorAll("a > img");
        if (shots[index]) viewScreenshot(this, shots, index);
    }
});

function append(parent, element, text) {
    const child = document.createElement(element);
    if (text) child.textContent = text;
    parent.append(child);
    return child;
}

function createViewer(parent, title, type) {
    const dialog = append(parent, "dialog");
    dialog.className = "media-viewer " + type;
    dialog.setAttribute("aria-label", title);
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

    dialog.addEventListener("click", event => {
        if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener("close", () => dialog.remove(), { once: true });
    return { dialog, toolbar, control };
}

function addCloseButton(dialog, control) {
    const close = control("×", "Close viewer", () => dialog.close());
    close.autofocus = true;
}

function viewScreenshot(gallery, shots, index) {
    const { dialog, toolbar, control } = createViewer(gallery, gallery.getAttribute("aria-label"), "screenshot-viewer");
    const multiple = shots.length > 1;
    if (multiple) control("←", "Previous image", () => show(index - 1));
    const counter = append(toolbar, "span");
    if (multiple) control("→", "Next image", () => show(index + 1));
    const zoom = control("Zoom in", "Zoom in", toggleZoom);
    zoom.className = "viewer-zoom";
    addCloseButton(dialog, control);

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
    show(index);
    dialog.showModal();
}

// Keep the original URL available for modified clicks and unsupported providers.
document.addEventListener("click", event => {
    if (event.defaultPrevented || event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest('a[aria-haspopup="dialog"]');
    if (!link || link.closest("screenshot-gallery")) return;
    const url = new URL(link.href);
    const id = url.hostname === "youtu.be" ? url.pathname.slice(1)
        : ["www.youtube.com", "youtube.com"].includes(url.hostname) && url.pathname === "/watch"
            ? url.searchParams.get("v") : null;
    if (!id || !/^[\w-]{11}$/.test(id)) return;
    event.preventDefault();
    viewVideo(link, id);
}, true);

function viewVideo(link, id) {
    const title = link.title || link.getAttribute("aria-label") || link.textContent.trim();
    const { dialog, toolbar, control } = createViewer(document.body, title, "video-viewer");
    append(toolbar, "strong", title);
    addCloseButton(dialog, control);

    const player = append(dialog, "iframe");
    player.title = title;
    player.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    player.allowFullscreen = true;
    player.referrerPolicy = "strict-origin-when-cross-origin";
    player.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1`;

    const external = append(dialog, "a", "Watch on YouTube ↗");
    external.href = link.href;
    external.target = "_blank";
    external.rel = "noopener noreferrer";

    const close = () => dialog.close();
    window.addEventListener("popstate", close);
    dialog.addEventListener("close", () => window.removeEventListener("popstate", close), { once: true });
    dialog.showModal();
}
