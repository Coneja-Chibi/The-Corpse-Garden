import { escapeHtml as h } from "../domain/html.js";

function paragraphs(text) {
  return text.split(/\n\s*\n|\n(?=PSD[+−-]*:)/)
    .filter(part => part.trim())
    .map(part => `<p>${h(part).replaceAll("\n", "<br>")}</p>`).join("");
}

function board(text) {
  const body = text.replace(/^<board>\s*|\s*<\/board>$/g, "");
  const columns = /Profile columns: ([^.]+)\./.exec(body);
  if (!columns) return paragraphs(body);
  const labels = columns[1].split("|").map(label => label.trim());
  return body.split("\n").filter(line => line.trim()).map(line => {
    const cells = line.split("|").map(cell => cell.trim());
    if (cells.length !== labels.length || line.includes(columns[0]))
      return paragraphs(line.replace(columns[0], ""));
    return `<article class="board-profile"><h5>${h(cells[0])}</h5><dl>${cells.slice(1).map((cell, i) => `<div><dt>${h(labels[i + 1])}</dt><dd>${h(cell)}</dd></div>`).join("")}</dl></article>`;
  }).join("");
}

export function resolvedPreview(blocks) {
  let section;
  return blocks.map(block => {
    const heading = section !== block.section
      ? `<h4>${h(block.section)}</h4>` : "";
    section = block.section;
    return `${heading}<section class="resolved-block"><h5>${h(block.name)}</h5>${block.id === "mq_board_resolver" ? board(block.text) : paragraphs(block.text)}</section>`;
  }).join("");
}
