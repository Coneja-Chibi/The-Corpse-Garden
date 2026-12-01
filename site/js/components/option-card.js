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
  return `<article class="option-card calling-card ${identity ? `calling-${identity.seal}` : "calling-standard"}"><label class="option-choice">${identity ? `<span class="calling-seal seal-${identity.seal}" aria-hidden="true"></span>` : '<span class="calling-initial" aria-hidden="true">EC</span>'}<span class="option-copy"><span class="option-heading"><strong>${h(option.name)}</strong></span>${identity ? `<span class="calling-role">${h(identity.role)}</span>` : ""}<span class="option-explanation">${h(summary)}</span></span><input type="${group.mode === "single" ? "radio" : "checkbox"}" name="${group.id}" data-custom-option="${h(option.id)}" ${selected ? "checked" : ""}></label><details class="customizer-source"><summary>Resolved prompt</summary>${identity ? `<p class="preview-note">${h(option.explanation)}</p>` : ""}<p class="preview-note">Prompt text this option contributes when enabled. Preset variables are expanded; chat names and random choices are marked in brackets. This preview does not turn the option on.</p><pre>${h(model.preview(option.id))}</pre></details></article>`;
}
