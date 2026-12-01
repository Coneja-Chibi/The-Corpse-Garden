import { escapeHtml as h } from "../domain/html.js";

export function replyPreview(option) {
  const example = option.displayExample;
  return `<p class="preview-note">A fictional sample focused on this option, formatted with the original display regexes. Your chat theme can change fonts and colors.</p><div class="reply-preview" data-reply-preview><div class="reply-preview-modes" role="group" aria-label="Reply example view"><button type="button" data-example-view="raw" aria-pressed="false">Raw reply</button><button type="button" data-example-view="formatted" aria-pressed="true">Formatted reply</button></div><div data-example-panel="raw" hidden><pre>${h(example.raw)}</pre></div><div data-example-panel="formatted"><iframe sandbox title="Formatted reply example for ${h(option.name)}" src="${h(example.url)}"></iframe></div></div>`;
}
