import { sprite, escapeHtml as h, bytes } from '../domain/html.js';
export function packet(preset) {
  return `<div class="seed-packet"><div class="packet-seam"></div><span class="packet-kicker">EXQUISITE CORPSE / NO. ${h(preset.plot)}</span><span class="packet-title">${h(preset.name.toUpperCase())}</span><div class="packet-art">${sprite(preset.sprite)}</div><span class="packet-caption">a collective little consciousness</span><span class="packet-bottom">EXPERIMENTAL PRESET SEEDS</span></div>`;
}
export function downloads(preset, { compact = false } = {}) {
  return `<div class="download-actions ${compact ? 'compact' : ''}"><a class="pixel-button" href="${h(preset.downloads.preset.url)}" download>Take a seed packet ↓</a><a class="secondary-link" href="${h(preset.downloads.regex.url)}" download>Display regex ↓</a></div><p class="download-meta">Preset ${bytes(preset.downloads.preset.bytes)} · Regex ${bytes(preset.downloads.regex.bytes)}<br>Original files. No installer or account.</p>`;
}
export function ingredientList(preset, active) {
  return preset.ingredients
    .map(
      (i) =>
        `<button class="ingredient ${active === i.id ? 'selected' : ''}" data-ingredient="${h(i.id)}" aria-pressed="${active === i.id}">${sprite(i.icon)}<span>${h(i.name)}<small>${h(i.short)}</small></span><span class="ingredient-arrow" aria-hidden="true">›</span></button>`,
    )
    .join('');
}
export function ingredientDetail(ingredient) {
  return `<div class="detail-art">${sprite(ingredient.icon)}</div><p class="eyebrow">INSIDE THE PACKET</p><h3>${h(ingredient.name)}</h3><p>${h(ingredient.description)}</p>`;
}
