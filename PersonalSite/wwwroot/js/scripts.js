// Blazor replaces head metadata during navigation without reloading the document.
function syncDocumentLanguage() {
    const language = document.head.querySelector('meta[property="og:title"][lang]')?.lang || "en";
    if (document.documentElement.lang !== language) document.documentElement.lang = language;
}
new MutationObserver(syncDocumentLanguage).observe(document.head, {
    childList: true, subtree: true, attributeFilter: ["lang"]
});
syncDocumentLanguage();

window.blazorHelpers = {
    // Let the browser paint the page shell before building a large cached view.
    nextPaint: () => document.hidden ? Promise.resolve() :
        new Promise(resolve => requestAnimationFrame(() => setTimeout(resolve, 0))),
    scrollToFragment: function (elementId) {
        var element = document.getElementById(elementId);
        if (element) {
            element.scrollIntoView({
                behavior: 'smooth',
                block: 'center'
            });
        }
    }
};
window.setDocumentTitle = function (value) {
    document.title = value;
};
/*
// When the user scrolls down 20px from the top of the document, show the button
window.onscroll = function () { scrollFunction(); };
function scrollFunction() {
    if (document.body.scrollTop > 20 || document.documentElement.scrollTop > 20) {
        document.getElementById("scrollTopButton").style.display = "block";
    }
    else {
        document.getElementById("scrollTopButton").style.display = "none";
    }
}
*/

// When the user clicks on the button, scroll to the top of the document
window.topFunction = function () {
    window.scrollTo({
        top: 0,
        left: 0,
        behavior: 'smooth'
    });
};
window.initHighlight = function () {
    for (var _i = 0, _a = Array.from(document.getElementsByTagName("code")); _i < _a.length; _i++) {
        var element = _a[_i];
        hljs.highlightBlock(element);
        //hljs.lineNumbersBlock(element);
    }
};
window.openInNewTab = function (href) {
    Object.assign(document.createElement('a'), {
        target: '_blank',
        href: href,
    }).click();
};

/*
const sections = document.querySelectorAll(".sections section");
const navLi = document.querySelectorAll(".sidenav ul li a");

window.addEventListener('scroll', () => {
    let current = "";
    Array.from(sections).reverse().forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.clientHeight;

        var sectionA = Array.from(navLi).find(x => x.href && x.href.endsWith(`#${section.firstElementChild.id}`));

        if(pageYOffset > section.offsetTop && pageYOffset < section.offsetTop + section.clientHeight)
        {
            sectionA.classList.add("mystyle");
        }
        else 
        {
            sectionA.classList.remove("mystyle");
        }
    });
});
*/

window.isDarkMode = () => {
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
        return true;
    }
    return false;
};

window.setColorScheme= (colorScheme) => {
    //<link rel="stylesheet" href="//cdnjs.cloudflare.com/ajax/libs/highlight.js/11.5.0/styles/vs.min.css">

    var linkElem = document.head.querySelector('link[href^="https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.5.0/styles"]');

    if(linkElem == null) return;

    if(colorScheme === "dark")
    {
        document.body.classList.add("dark", "text-white", "bg-dark");
        linkElem.href = linkElem.href.replace("vs.min.css", "vs2015.min.css");
    }
    else 
    {
        document.body.classList.remove("dark", "text-white", "bg-dark");
        linkElem.href = linkElem.href.replace("vs2015.min.css", "vs.min.css");
    }
};

function splashscreen() {
    let preferredColorScheme = JSON.parse(window.localStorage["preferredColorScheme"] ?? "null");
    let colorScheme = preferredColorScheme ?? (window.isDarkMode() ? 1 : 0);

    if (colorScheme == 1) {
        const elem = document.body;
        elem.classList.toggle("dark");
    }
}

document.addEventListener("DOMContentLoaded", () => {
    splashscreen();
});

function getScrollParent(element, includeHidden) {
    var style = getComputedStyle(element);
    var excludeStaticParent = style.position === "absolute";
    var overflowRegex = includeHidden ? /(auto|scroll|hidden)/ : /(auto|scroll)/;

    if (style.position === "fixed") return document.body;
    for (var parent = element; (parent = parent.parentElement);) {
        style = getComputedStyle(parent);
        if (excludeStaticParent && style.position === "static") {
            continue;
        }
        if (overflowRegex.test(style.overflow + style.overflowY + style.overflowX)) return parent;
    }

    return document.body;
}

window.navbarInit = function() {
    const navbar = document.getElementsByClassName("navbar").item(0);
    const app = document.getElementsByTagName("h1").item(0);

    let p = getScrollParent(app);

    p.addEventListener("scroll", (ev2) => {
        if (document.body.scrollTop > 20) {
            navbar.classList.add("bg-brand");
        }else{
            navbar.classList.remove("bg-brand");
        }
    });

    const el = document.querySelector(".bgimg-1");

    el.addEventListener("mousemove", (e) => {
        let source = e.target;

        if(source.classList.contains("rounded-circle") || source.classList.contains("btn")) {
            e.stopPropagation();
            return;
        }

        el.style.backgroundPositionX = (-e.offsetX * 0.2) + "px";
        //el.style.backgroundPositionY = (-e.offsetY * 0.2) + "px";
    });

    var observer = new IntersectionObserver(function(entries) {
        if(entries[0].isIntersecting === true)
            console.log('Element is fully visible in screen');
    }, { threshold: [0.8] });
    
    observer.observe(document.querySelector(".context"));
};
