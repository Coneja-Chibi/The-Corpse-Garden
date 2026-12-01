import { sprite, escapeHtml as h } from '../domain/html.js';
export default (catalogue) => {
  const first = catalogue[0];
  const empty = Math.max(0, 4 - catalogue.length);
  const dormant = [
    ['golem-grave', 'STILL GROWING', 'Future experiment'],
    ['controller-grave', 'RESTING IN PIXELS', 'Future experiment'],
    ['grave', 'UNPLANTED', 'Room for another.'],
  ];
  return `<div class="garden-page"><section class="garden-world" aria-label="The night garden"><div class="world-title"><p class="eyebrow">EXQUISITE CORPSE / THE NIGHT GARDEN</p><h1>A few things<br>refuse to stay buried.</h1><p>Take a walk. Pick a plot. See what grows.</p></div><div class="world-hud"><span>MOONLIT</span><span>${catalogue.length} IN BLOOM</span><span>HOMEBREW PRESETS</span></div><div class="world-plots">${catalogue.map((p) => `<a class="world-plot available-plot" id="plot-${h(p.id)}" href="#/plant/${h(p.id)}"><span class="bloom-stage">${sprite(p.sprite)}</span><span class="plot-name">${h(p.name.toUpperCase())}<small>Visit greenhouse ↗</small></span></a>`).join('')}${dormant
    .slice(0, empty)
    .map(
      ([icon, title, subtitle]) =>
        `<button class="world-plot dormant-plot" data-empty><span>${sprite(icon)}</span><span class="plot-name">${title}<small>${subtitle}</small></span></button>`,
    )
    .join(
      '',
    )}</div><span class="world-lantern">${sprite('lantern')}</span></section>
  <section class="garden-dialogue"><div class="dialogue-portrait">${sprite(first.sprite)}<span>${h(first.name.toUpperCase())}</span></div><div><p class="eyebrow">A LITTLE PLOT IS IN BLOOM.</p><h2>A mind made of many minds.</h2><p>${h(first.description)}</p></div><a class="pixel-button" href="#/plant/${h(first.id)}">Meet ${h(first.name)} ↗</a></section>
  <section class="garden-trail" aria-label="How to explore"><div>${sprite('packet')}<h3>Pick a plant.</h3><p>Every bloom is a preset. Its own packet, its own peculiar ideas.</p></div><div>${sprite('lantern')}<h3>Step inside.</h3><p>Read the ingredients, peek at its output, and meet its minds.</p></div><div>${sprite('water')}<h3>Take something home.</h3><p>Download a preset and plant it in your next story.</p></div></section><p class="garden-footnote">The quiet graves and empty plots are room for future experiments. Only blooming plants are available.</p></div>`;
};
