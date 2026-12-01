import { escapeHtml as h } from "../domain/html.js";
import { boardCards } from "../domain/calling-cards.js";

export function optionCard(option, group, model) {
  const selected = model.selected(option.id);
  const identity = Object.hasOwn(boardCards, option.id)
    ? boardCards[option.id]
    : null;
  const summary = identity
    ? option.explanation.match(/^.*?[.!?](?:\s|$)/s)?.[0].trim() ||
      option.explanation
    : option.explanation;
  const input = `<input type="${group.mode === "single" ? "radio" : "checkbox"}" name="${group.id}" data-custom-option="${h(option.id)}" ${selected ? "checked" : ""}>`;
  const face = identity
    ? `<label class="option-choice business-choice"><span class="visually-hidden">${h(option.name)}: ${h(identity.role)}</span><img class="business-art" loading="lazy" decoding="async" width="2200" height="1000" src="${h(identity.art)}" alt="">${input}</label><p class="option-explanation business-explanation">${h(summary)}</p>`
    : `<label class="option-choice"><span class="option-copy"><span class="option-heading"><strong>${h(option.name)}</strong></span><span class="option-explanation">${h(summary)}</span></span>${input}</label>`;
  const example = option.displayExample;
  const reply = example ? `<button type="button" class="reply-example-button" data-open-reply="${h(option.id)}">Preview raw & formatted reply</button>` : "";
  return `<article class="option-card calling-card ${identity ? `business-card calling-${identity.slug}` : "calling-standard"}">${face}<details class="customizer-source"><summary>Resolved prompt</summary>${identity ? `<p class="preview-note">${h(option.explanation)}</p><p class="preview-note"><a href="${h(identity.art)}" target="_blank" rel="noopener">View full card</a></p>` : ""}<p class="preview-note">Prompt text this option contributes when enabled. Preset variables are expanded; chat names and random choices are marked in brackets. This preview does not turn the option on.</p><pre>${h(model.preview(option.id))}</pre>${example ? "" : '<p class="preview-note">This option changes the writing itself. It does not add a separate display panel.</p>'}</details>${reply}</article>`;
}
