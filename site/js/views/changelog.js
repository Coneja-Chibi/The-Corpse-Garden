import { escapeHtml as h } from '../domain/html.js';
export default preset=>`<section class="quest-board" aria-label="${h(preset.name)} changelog"><h1 id="page-title" tabindex="-1">${h(preset.name)} change journal</h1><p role="status">Opening the quest board...</p></section>`;
