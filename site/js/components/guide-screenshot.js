import { escapeHtml as h } from "../domain/html.js";

const shots = {
  api: ["st-chat-completion.png", "API Connections with Chat Completion selected", "Open API Connections (the plug icon) and choose Chat Completion. Then choose your own provider under Chat Completion Source."],
  preset: ["st-preset-import.png", "Chat Completion Presets with egregore selected and import controls visible", "Open AI Response Configuration. Use Import preset beside Chat Completion Presets, then select egregore from the list."],
  board: ["st-board-choices.png", "The Board prompt list showing three enabled personalities", "The Patient, The Adversary and The Absurdist are enabled in this example. Use the toggles to keep exactly three Board personalities enabled, then choose one disposition further down."],
  regex: ["st-regex-import.png", "Regex import dialog with Preset Scripts selected", "Under Extensions, open Regex and choose Import. Select the display file, choose Preset Scripts, and confirm with OK to attach it to the current preset."],
  enabled: ["st-regex-enabled.png", "Preset Scripts enabled with imported Egregore display rules", "Make sure the switch beside Preset Scripts is on. This allows the current preset's display rules to run; the individual enabled rules should also remain on."],
};

export function guideScreenshot(id) {
  const [file, alt, caption] = shots[id];
  const url = `assets/guide/${file}`;
  return `<figure class="guide-screenshot"><a href="${url}" target="_blank" rel="noopener" aria-label="Open full-size: ${h(alt)}"><img src="${url}" alt="${h(alt)}" loading="lazy" decoding="async"></a><figcaption>${h(caption)} <span class="fine">SillyTavern 1.19.1. Select the image to enlarge it.</span></figcaption></figure>`;
}
