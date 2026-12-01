import { escapeHtml as h } from "../domain/html.js";

const hints = {
  "Core Controls": "Choose the optional control and examiner switches.",
  "The Board":
    "Choose exactly three personalities and one collective disposition.",
  "PSD Writing Competencies":
    "Choose writing competencies. The groups below are the preset’s own categories.",
  "Stackable Genres":
    "Combine genres, or leave them off for the supplied unspecialized default.",
  "Narrative Modifiers": "Optional narrative modes can be combined.",
  "Writing Parameters":
    "Choose a writing preference, or keep each group at its supplied default.",
  "Content Settings":
    "Choose an optional content-clearance level. The supplied default is off.",
};
export function customizerIntro() {
  return `<aside class="personality-panel panel" data-customizer><h2>Customize your packet</h2><p>Walk through the preset’s categories, choose your options, then download your customized preset.</p><p>The supplied defaults are your starting point.</p><button class="pixel-button" data-start-customizer>Customize your packet</button><p class="fine">You can also download the original preset without changing anything.</p></aside>`;
}
export function customizerView(state) {
  if (!state.model)
    return `<h2>Preparing your packet</h2><p>${h(state.error || "Loading the original preset and its categories…")}</p>${state.error ? '<button class="pixel-button" data-start-customizer>Try again</button>' : ""}`;
  const model = state.model,
    review = state.index === model.steps.length,
    step = model.steps[state.index];
  const body = review
    ? `<h3>Review your packet</h3><p>Only your selected prompt switches change. Character, world-info, transcript and assembly sections keep their supplied defaults.</p><ul class="customizer-review">${model.steps.map((item) => `<li><strong>${h(item.title)}</strong><span>${h(item.groups.flatMap((group) => group.options.filter((option) => model.selected(option.id)).map((option) => option.name)).join(", ") || "Supplied default / no optional switches")}</span></li>`).join("")}</ul><button class="pixel-button" data-download-custom>Download customized preset</button>`
    : `<h3 tabindex="-1" id="customizer-step-title">${h(step.title)}</h3><p>${h(hints[step.title] || "")}</p><div class="customizer-options">${step.groups.map((group) => `<fieldset><legend>${h(group.label)}${group.mode === "three" ? ` (${group.options.filter((option) => model.selected(option.id)).length}/3)` : ""}</legend>${group.mode === "single" && !group.required ? `<label class="customizer-option"><input type="radio" name="${group.id}" data-default-group="${group.id}" ${group.options.every((option) => !model.selected(option.id)) ? "checked" : ""}><span>Keep supplied default</span></label>` : ""}${group.options.map((option) => `<div><label class="customizer-option"><input type="${group.mode === "single" ? "radio" : "checkbox"}" name="${group.id}" data-custom-option="${h(option.id)}" ${model.selected(option.id) ? "checked" : ""}><span>${h(option.name)}</span></label><details class="customizer-source"><summary>Read this option</summary><pre>${h(option.content)}</pre></details></div>`).join("")}</fieldset>`).join("")}</div>`;
  return `<div class="panel-heading"><h2>Preset setup</h2><span class="badge">${state.index + 1} / ${model.steps.length + 1}</span></div>${body}<p class="${state.error ? "customizer-error" : "customizer-notice"}" role="status">${h(state.error || state.notice || "")}</p><div class="customizer-actions"><button class="text-button" data-custom-back ${state.index === 0 ? "disabled" : ""}>Back</button>${review ? "" : '<button class="pixel-button" data-custom-next>Next section</button>'}</div><button class="text-button" data-custom-reset>Restore supplied defaults</button>`;
}
