import hljs from './highlight.js/highlight-core.js';

import bash from './highlight.js/bash.js';
import c from './highlight.js/c.js';
import cpp from './highlight.js/cpp.js';
import csharp from './highlight.js/csharp.js';
import java from './highlight.js/java.js';
import javascript from './highlight.js/javascript.js';
import json from './highlight.js/json.js';
import raven from './highlight.js/raven.js';
import xml from './highlight.js/xml.js';
import yaml from './highlight.js/yaml.js';
import cshtmlRazor from './highlight.js/cshtml-razor.js';

hljs.registerLanguage('bash', bash);
hljs.registerLanguage('c', c);
hljs.registerLanguage('cpp', cpp);
hljs.registerLanguage('csharp', csharp);
hljs.registerLanguage('java', java);
hljs.registerLanguage('javascript', javascript);
hljs.registerLanguage('json', json);
hljs.registerLanguage('raven', raven);
hljs.registerLanguage('xml', xml);
hljs.registerLanguage('yaml', yaml);
hljs.registerLanguage('cshtml-razor', cshtmlRazor);

// Aliases
hljs.registerAliases(['sh'], { languageName: 'bash' });
hljs.registerAliases(['h'], { languageName: 'c' });
hljs.registerAliases(['c++', 'cc', 'cxx', 'hpp', 'hxx'], { languageName: 'cpp' });
hljs.registerAliases(['cs', 'c#'], { languageName: 'csharp' });
hljs.registerAliases(['cshtml', 'razor'], { languageName: 'cshtml-razor' });
hljs.registerAliases('js', { languageName: 'javascript' });
hljs.registerAliases('rvn', { languageName: 'raven' });
hljs.registerAliases(['html', 'xhtml', 'svg'], { languageName: 'xml' });
hljs.registerAliases('yml', { languageName: 'yaml' });

export function initHighlight() {
    for (const code of document.querySelectorAll('pre:not(.code-sample, .mermaid) > code:not(.language-mermaid)')) {
        const pre = code.parentElement;
        if (!code.textContent.trim()) continue;
        if (!code.dataset.highlighted) hljs.highlightElement(code);
        pre.classList.add('code-sample');
        pre.prepend(createToolbar(code));
    }
}

function createToolbar(code) {
    const toolbar = document.createElement('span');
    toolbar.className = 'code-toolbar';
    const language = [...code.classList].find(name => name.startsWith('language-'))?.slice(9);
    const label = document.createElement('span');
    label.textContent = language ? hljs.getLanguage(language)?.name ?? language : '';

    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label', 'Copy code');
    const icon = document.createElement('i');
    icon.className = 'far fa-copy';
    icon.setAttribute('aria-hidden', 'true');
    const status = document.createElement('span');
    status.setAttribute('role', 'status');
    status.textContent = 'Copy';
    button.append(icon, status);
    toolbar.append(label, button);

    let reset;
    button.addEventListener('click', async () => {
        clearTimeout(reset);
        try {
            await navigator.clipboard.writeText(code.textContent);
            icon.className = 'fas fa-check';
            status.textContent = 'Copied';
        } catch {
            // Keep manual copying available if clipboard access is blocked.
            window.getSelection()?.selectAllChildren(code);
            icon.className = 'far fa-copy';
            status.textContent = 'Selected — copy manually';
        }
        reset = setTimeout(() => {
            icon.className = 'far fa-copy';
            status.textContent = 'Copy';
        }, 2400);
    });
    return toolbar;
}
