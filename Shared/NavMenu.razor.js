export function init() {
    const menu = document.getElementById("site-menu");
    const toggle = document.querySelector(".menu-toggle");
    const nav = menu.closest("nav");

    const desktop = window.matchMedia("(min-width: 992px)");
    let dismissal;

    function closeOutside(event) {
        if (!nav.contains(event.target)) setOpen(false);
    }

    function setOpen(open) {
        dismissal?.abort();
        if (open) {
            dismissal = new AbortController();
            const { signal } = dismissal;
            document.addEventListener("pointerdown", closeOutside, { signal });
            document.addEventListener("focusin", closeOutside, { signal });
            desktop.addEventListener("change", () => setOpen(false), { signal });
            window.addEventListener("popstate", () => setOpen(false), { signal });
        }
        menu.classList.toggle("open", open);
        toggle.setAttribute("aria-expanded", String(open));
        toggle.firstElementChild.className = open ? "fas fa-xmark" : "fas fa-bars";
    }

    toggle.onclick = () => setOpen(!menu.classList.contains("open"));
    nav.onclick = event => {
        if (event.target.closest("a")) setOpen(false);
    };
    nav.onkeydown = event => {
        if (event.key === "Escape" && menu.classList.contains("open") && !menu.querySelector(".dropdown-menu.show")) {
            setOpen(false);
            toggle.focus();
        }
    };
}

export function initCM() {
    initColorModes();
}
