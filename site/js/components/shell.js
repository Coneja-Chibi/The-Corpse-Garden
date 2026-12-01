import { sprite, escapeHtml as h } from '../domain/html.js';
import { navigation } from './navigation.js';
export function header(active) {
  return `<header class="site-nav ${active === 'garden' ? 'garden-header' : ''}"><a class="garden-brand" href="#/garden">${sprite('sprout')}<span>the corpse garden<small>peculiar presets by coneja-chibi</small></span></a>${navigation(active === 'plant' ? 'garden' : active)}</header>`;
}
export const footer = () =>
  `<footer class="site-footer"><span>Grown by <a href="https://github.com/Coneja-Chibi" target="_blank" rel="noopener">Coneja-Chibi</a></span><span>Some will thrive. Some return to the grave.</span><a href="#/guide">Setup guide ↗</a></footer>`;
export const noticeMarkup = (text) =>
  `<div class="empty-state">${sprite('grave')}<h1>${h(text)}</h1><p>There is always another path through the garden.</p><a class="pixel-button" href="#/garden">Back to the garden</a></div>`;
