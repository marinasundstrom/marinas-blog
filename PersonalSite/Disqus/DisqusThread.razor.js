const site = "sundstrom-dev";
const thread = document.createElement("div");
thread.id = "disqus_thread";

function loadScript(name) {
    const id = name === "count" ? "dsq-count-scr" : "dsq-thread";
    if (document.getElementById(id)) return;

    const script = document.createElement("script");
    script.id = id;
    script.src = `https://${site}.disqus.com/${name}.js`;
    script.onerror = () => script.remove();
    document.body.appendChild(script);
}

class ArticleComments extends HTMLElement {
    connectedCallback() {
        // Blazor can insert this element before it finishes rendering the header.
        queueMicrotask(() => {
            if (this.isConnected) this.showThread();
        });
    }

    showThread() {
        const url = this.dataset.url;
        const config = function () {
            this.page.url = url;
            this.page.identifier = url;
        };

        this.appendChild(thread);
        thread.hidden = false;
        window.disqus_config = config;
        if (window.DISQUS?.reset) {
            window.DISQUS.reset({ reload: true, config });
        } else {
            loadScript("embed");
        }

        if (window.DISQUSWIDGETS?.getCount) {
            window.DISQUSWIDGETS.getCount({ reset: true });
        } else {
            loadScript("count");
        }
    }

    disconnectedCallback() {
        if (thread.parentElement !== this) return;

        // A pending embed script still looks up this ID after Blazor removes the page.
        thread.hidden = true;
        document.body.appendChild(thread);
    }
}

customElements.define("article-comments", ArticleComments);
