import hljs from './highlight-core.js';
import csharp from './csharp.js';
import raven from './raven.js';

export function initHighlight() {
    hljs.registerLanguage('csharp', csharp);
    hljs.registerAliases('c#', { languageName: 'csharp' });
    hljs.registerLanguage('raven', raven);
    for (const code of document.querySelectorAll(
        'pre code.language-raven, pre code.language-rvn, pre code.lang-raven, '
        + 'pre code.language-csharp')) {
        hljs.highlightElement(code);
    }
}