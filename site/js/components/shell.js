import { sprite, escapeHtml as h } from '../domain/html.js';
export function header(active) {
  return `<header class="site-nav"><a class="garden-brand" href="#/garden">${sprite('sprout')}<span>the corpse<br>garden<small>peculiar presets by coneja-chibi</small></span></a><nav aria-label="Main navigation">${[
    ['garden', 'The garden'],
    ['guide', 'Growing guide'],
    ['about', 'Field notes'],
  ]
    .map(
      ([id, label]) =>
        `<a href="#/${id}" ${active === id ? 'aria-current="page"' : ''}>${label}</a>`,
    )
    .join(
      '',
    )}<a href="https://github.com/Coneja-Chibi/The-Corpse-Garden" target="_blank" rel="noopener">GitHub ↗</a></nav></header>`;
}
export const footer = () =>
  `<footer class="site-footer"><span>Grown by <a href="https://github.com/Coneja-Chibi" target="_blank" rel="noopener">Coneja-Chibi</a></span><span>Some will thrive. Some return to the grave.</span><a href="#/guide">How to plant ↗</a></footer>`;
export const noticeMarkup = (text) =>
  `<div class="empty-state">${sprite('grave')}<h1>${h(text)}</h1><p>There is always another path through the garden.</p><a class="pixel-button" href="#/garden">Back to the garden</a></div>`;
