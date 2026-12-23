// Run after the destination article has rendered, not when routing begins.
export async function revealStory(uri) {
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    if (location.href !== uri || !location.hash.startsWith("#story-")) return;
    let id;
    try { id = decodeURIComponent(location.hash.slice(1)); } catch { return; }
    const target = document.getElementById(id);
    if (!target?.matches(".graph-stories details.story-list")) return;
    target.open = true;
    target.scrollIntoView({ block: "start", behavior: "instant" });
}
