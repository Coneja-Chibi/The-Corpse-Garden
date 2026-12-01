import { sprite, escapeHtml as h, bytes } from "../domain/html.js";
import { packetAsset } from "../domain/packet-parts.js";
export function packet(
  preset,
  {
    paper = "cream",
    backdrop = "night",
    frame = "floral",
    caption = "a collective little consciousness",
    illustration = preset.seedArt || null,
  } = {},
) {
  return `<div class="seed-packet" data-paper="${h(paper)}"><img class="packet-body" src="${packetAsset("paper", paper)}" alt=""><img class="packet-seam" src="assets/packet-kit/flap-rose.png" alt=""><span class="packet-kicker">EXQUISITE CORPSE / ${h(preset.plot)}</span><span class="packet-title">${h(preset.name.toUpperCase())}</span><div class="packet-art" data-frame="${h(frame)}"><img class="packet-backdrop" src="${packetAsset("backdrop", backdrop)}" alt="">${illustration ? `<img class="packet-illustration" src="${h(illustration)}" alt="${h(preset.name)} seeds">` : sprite(preset.sprite)}<img class="packet-frame" src="${packetAsset("frame", frame)}" alt=""></div><span class="packet-caption">${h(caption)}</span><span class="packet-bottom">EXPERIMENTAL PRESET SEEDS</span></div>`;
}
export function downloads(preset, { compact = false, customize = false } = {}) {
  return `<div class="download-actions ${compact ? "compact" : ""}">${customize ? '<button class="pixel-button" data-start-customizer>Customize your packet</button>' : `<a class="pixel-button" href="${h(preset.downloads.preset.url)}" download>Download original preset ↓</a>`}${customize ? `<a class="secondary-link" href="${h(preset.downloads.preset.url)}" download>Download original preset ↓</a>` : ""}<a class="secondary-link" href="${h(preset.downloads.regex.url)}" download>Display regex ↓</a></div><p class="download-meta">Preset ${bytes(preset.downloads.preset.bytes)} · Regex ${bytes(preset.downloads.regex.bytes)}</p>`;
}
export function ingredientList(preset, active) {
  return preset.ingredients
    .map(
      (i) =>
        `<button class="ingredient ${active === i.id ? "selected" : ""}" data-ingredient="${h(i.id)}" aria-pressed="${active === i.id}">${sprite(i.icon)}<span>${h(i.name)}<small>${h(i.short)}</small></span><span class="ingredient-arrow" aria-hidden="true">›</span></button>`,
    )
    .join("");
}
export function ingredientDetail(ingredient) {
  return `<div class="detail-art">${sprite(ingredient.icon)}</div><p class="eyebrow">INSIDE THE PACKET</p><h3>${h(ingredient.name)}</h3><p>${h(ingredient.description)}</p>`;
}
