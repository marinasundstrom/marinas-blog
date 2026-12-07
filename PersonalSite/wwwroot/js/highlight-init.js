import hljs from './highlight.js/highlight-core.js';

import csharp from './highlight.js/csharp.js';
import razor from './highlight.js/cshtml-razor.js';
import java from './highlight.js/java.js';
import javascript from './highlight.js/javascript.js';
import json from './highlight.js/json.js';
import raven from './highlight.js/raven.js';
import xml from './highlight.js/xml.js';
import yaml from './highlight.js/yaml.js';
import cshtmlRazor from './highlight.js/cshtml-razor.js';

hljs.registerLanguage('csharp', csharp);
hljs.registerLanguage('cshtml-razor', cshtmlRazor);
hljs.registerLanguage('java', java);
hljs.registerLanguage('javascript', javascript);
hljs.registerLanguage('json', json);
hljs.registerLanguage('raven', raven);
hljs.registerLanguage('xml', xml);
hljs.registerLanguage('yaml', yaml);

// Aliases
hljs.registerAliases(['cs', 'c#'], { languageName: 'csharp' });
hljs.registerAliases(['cshtml', 'razor'], { languageName: 'cshtml-razor' });
hljs.registerAliases('js', { languageName: 'javascript' });
hljs.registerAliases('rvn', { languageName: 'raven' });
hljs.registerAliases(['html', 'xhtml', 'svg'], { languageName: 'xml' });
hljs.registerAliases('yml', { languageName: 'yaml' });

export function initHighlight() {
    for (const code of document.querySelectorAll('pre code')) {
        if (!code.dataset.highlighted) {
            hljs.highlightElement(code);
        }
    }
}