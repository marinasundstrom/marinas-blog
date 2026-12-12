export async function init() {
    const blocks = document.querySelectorAll(
        'pre > code.language-mermaid, pre.mermaid'
    );

    if (!blocks.length) return;

    const { default: mermaid } = await import('https://cdn.jsdelivr.net/npm/mermaid@12/dist/mermaid.esm.min.mjs');
    mermaid.initialize({
        startOnLoad: false,
        securityLevel: 'strict',
        theme: 'default'
    });

    const nodes = [];

    for (const block of blocks) {
        const pre = block.closest('pre');

        if (!pre || !pre.isConnected) continue;

        const container = document.createElement('div');

        container.className = 'mermaid';
        container.textContent = block.textContent;

        pre.replaceWith(container);

        nodes.push(container);
    }

    if (nodes.length > 0) {
        await mermaid.run({ nodes });
    }
}