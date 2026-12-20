function append(parent, element, text) {
    const child = document.createElement(element);
    if (text) child.textContent = text;
    parent.append(child);
    return child;
}

export function renderSkillLevel(parent, level, label, { expanded = false } = {}) {
    if (!Number.isInteger(level) || level < 1 || level > 5)
        return;

    label = label || ["Familiarity", "Working Knowledge", "Applied Experience", "Advanced Experience", "Core Expertise"][level - 1];
    const wrapper = expanded ? append(parent, "div") : parent;
    if (expanded) wrapper.className = "skill-level-expanded";
    const row = expanded ? append(wrapper, "div") : parent;
    if (expanded) row.className = "skill-level-expanded-row";
    const indicator = append(row, "span");
    indicator.className = "skill-level";
    indicator.setAttribute("role", "img");
    indicator.setAttribute("aria-label", `${label}, level ${level} of 5`);
    if (expanded) indicator.setAttribute("aria-hidden", "true");
    else indicator.tabIndex = 0;

    for (let i = 1; i <= 5; i++) {
        const dot = append(indicator, "span");
        dot.className = i <= level
            ? "skill-level-dot filled"
            : "skill-level-dot";

        dot.setAttribute("aria-hidden", "true");
    }

    if (expanded) {
        append(row, "strong", label);
        append(wrapper, "div", `Self-assessed proficiency · ${level} of 5`).className = "skill-level-caption";
        return wrapper;
    }

    const flyout = append(indicator, "span");
    flyout.className = "skill-level-flyout";
    flyout.setAttribute("aria-hidden", "true");

    append(flyout, "strong", label);
    append(flyout, "span", `Proficiency level ${level} of 5`);

    return indicator;
}
