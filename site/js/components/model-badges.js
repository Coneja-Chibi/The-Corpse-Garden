import { escapeHtml as h } from "../domain/html.js";

export function modelBadges(models) {
  return `<span class="model-badges">${models.map((model) => `<span class="model-badge">${h(model)}</span>`).join("")}</span>`;
}
