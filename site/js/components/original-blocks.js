import { escapeHtml as h } from "../domain/html.js";

function heading(marker) {
  const level = marker.kind === "section" ? "h4" : "h5";
  const title = marker.kind === "section" ? marker.section : marker.group;
  return `<header class="source-heading source-heading-${marker.kind}"><${level}>${h(title)}</${level}><div class="source-readme"><strong>README</strong><p>${h(marker.introduction)}</p></div></header>`;
}

export function originalBlocks(prompts, query, limit) {
  const matches = prompts.filter(prompt =>
    `${prompt.name} ${prompt.section} ${prompt.content} ${prompt.introduction || ""}`
      .toLowerCase().includes(query.toLowerCase()));
  let section, group;
  const html = matches.slice(0, limit).map(prompt => {
    let headers = "";
    if (section !== prompt.section) {
      section = prompt.section;
      group = "";
      const marker = prompts.find(p => p.kind === "section" && p.section === section);
      if (marker) headers += heading(marker);
    }
    if (prompt.group && group !== prompt.group) {
      group = prompt.group;
      const marker = prompts.find(p => p.kind === "group" && p.section === section && p.group === group);
      if (marker) headers += heading(marker);
    }
    if (prompt.kind !== "option") return headers;
    return `${headers}<details class="prompt-block"><summary>${h(prompt.name)} · ${prompt.enabled ? "Enabled" : "Disabled"}</summary><pre>${h(prompt.content || "(Empty template slot)")}</pre></details>`;
  }).join("");
  return { html, count: matches.length };
}
