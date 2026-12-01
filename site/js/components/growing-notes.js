import { escapeHtml as h } from "../domain/html.js";
import { frontendLinks } from "./frontend-links.js";

export function growingNotes(preset) {
  return `<article class="panel growing-notes"><h3>Your preset at a glance</h3><section class="token-estimate"><h4>Selected prompt size</h4><p class="token-estimate-value" data-token-estimate role="status">Calculating...</p><p class="fine">A rough estimate using about four characters per token. Your model's tokenizer will differ. This covers the selected preset instructions, before your character, lore and conversation are added.</p></section><p>${h(preset.notes)}</p><dl><div><dt>Temperature</dt><dd>${preset.settings.temperature}</dd></div><div><dt>Top P</dt><dd>${preset.settings.topP}</dd></div><div><dt>Maximum output setting</dt><dd>${preset.settings.maxOutput}</dd></div></dl>${frontendLinks()}<details><summary>Verify your downloads</summary><p>SHA-256 hashes of the source files:</p><label>Preset</label><code>${h(preset.downloads.preset.sha256)}</code><label>Display regex</label><code>${h(preset.downloads.regex.sha256)}</code></details><a href="#/guide">Open the growing guide and FAQ</a></article>`;
}
