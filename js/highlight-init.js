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
    for (const code of document.querySelectorAll('pre code')) {
        if (!code.dataset.highlighted) {
            hljs.highlightElement(code);
        }
    }
}