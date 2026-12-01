import { escapeHtml as h } from "../domain/html.js";

export function optionCard(option, group, model) {
  const selected = model.selected(option.id);
  return `<article class="option-card"><label class="option-choice"><input type="${group.mode === "single" ? "radio" : "checkbox"}" name="${group.id}" data-custom-option="${h(option.id)}" ${selected ? "checked" : ""}><span class="option-copy"><span class="option-heading"><strong>${h(option.name)}</strong><span class="option-state">${selected ? "Selected" : "Not selected"}</span></span><span class="option-explanation">${h(option.explanation)}</span></span></label><details class="customizer-source"><summary>Resolved prompt</summary><p class="preview-note">Prompt text this option contributes when enabled. Preset variables are expanded; chat names and random choices are marked in brackets. This preview does not turn the option on.</p><pre>${h(model.preview(option.id))}</pre></details></article>`;
}
