import { escapeHtml as h } from "../domain/html.js";

function readme(marker) {
  return typeof marker?.introduction === "string" && marker.introduction.trim()
    ? `<div class="source-readme"><strong>README</strong><p>${h(marker.introduction)}</p></div>` : "";
}

export function originalBlocks(prompts, query) {
  query = query.trim();
  const matches = prompts.filter(prompt =>
    `${prompt.name} ${prompt.section} ${prompt.content} ${prompt.introduction || ""}`
      .toLowerCase().includes(query.toLowerCase()));
  const sections = new Map();
  for (const prompt of matches) {
    if (!sections.has(prompt.section)) sections.set(prompt.section, []);
    sections.get(prompt.section).push(prompt);
  }
  const html = [...sections].map(([section, items]) => {
    const marker = prompts.find(p => p.kind === "section" && p.section === section);
    let group;
    const blocks = items.map(prompt => {
      let header = "";
      if (prompt.group && group !== prompt.group) {
        group = prompt.group;
        const category = prompts.find(p => p.kind === "group" && p.section === section && p.group === group);
        if (category) header = `<header class="source-heading"><h5>${h(group)}</h5>${readme(category)}</header>`;
      }
      if (prompt.kind !== "option") return header;
      return `${header}<details class="prompt-block"><summary>${h(prompt.name)} · ${prompt.enabled ? "Enabled" : "Disabled"}</summary><pre>${h(prompt.content || "(Empty template slot)")}</pre></details>`;
    }).join("");
    const badges = (marker?.badges || []).map(label => `<span class="badge">${h(label)}</span>`).join("");
    return `<details class="source-section"${query ? " open" : ""}><summary><span class="source-section-title"><h4>${h(section)}</h4><span class="source-badges" data-tone="${h(marker?.badgeTone || "notes")}">${badges}</span></span></summary><div class="source-section-body">${readme(marker)}${blocks}</div></details>`;
  }).join("");
  return { html, count: matches.length };
}
