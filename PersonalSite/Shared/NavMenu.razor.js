export function init() {
    const offCanvasCollapse = document.querySelector('.offcanvas-collapse');

    // Toggle off canvas when clicking the menu toggle
    document.querySelector('#navbarSideCollapse').addEventListener('click', () => {
        offCanvasCollapse.classList.toggle('open');
    });

    // Bootstrap handles the theme dropdown. Close the mobile menu after a choice.
    offCanvasCollapse.querySelectorAll('a.nav-link:not(.dropdown-toggle), .dropdown-item')
        .forEach(item => item.addEventListener('click', () => {
            offCanvasCollapse.classList.remove('open');
        }));
}

export function initCM() {
    initColorModes();
}

export function scrollableNavbar() {
    const navbar = document.querySelector(".navbar");
    const navbarCollapse = document.querySelector(".navbar-collapse");

    const updateNavbarBackground = () => {
        if (window.scrollY > 1) {
            navbar.classList.add("shadow-sm");
            navbar.classList.add("bg-brand");
            navbarCollapse.classList.add("bg-brand");
            navbarCollapse.classList.remove("navbar-transparent");
        } else {
            navbar.classList.remove("shadow-sm");
            navbar.classList.remove("bg-brand");
            navbarCollapse.classList.remove("bg-brand");
            navbarCollapse.classList.add("navbar-transparent");
        }
    };

    window.addEventListener("scroll", updateNavbarBackground);
    window.addEventListener("DOMContentLoaded", updateNavbarBackground);

    updateNavbarBackground();
}
