export function init() {
    const menu = document.getElementById("site-menu");
    const toggle = document.querySelector(".menu-toggle");
    const nav = menu.closest("nav");

    function setOpen(open) {
        menu.classList.toggle("open", open);
        toggle.setAttribute("aria-expanded", String(open));
        toggle.firstElementChild.className = open ? "fas fa-xmark" : "fas fa-bars";
    }

    toggle.onclick = () => setOpen(!menu.classList.contains("open"));
    nav.onclick = event => {
        if (event.target.closest("a, .dropdown-item")) setOpen(false);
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
