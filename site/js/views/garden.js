import { sprite, escapeHtml as h } from '../domain/html.js';
import { navigation } from '../components/navigation.js';
export default (catalogue) => {
  const first = catalogue[0];
  const empty = Math.max(0, 3 - catalogue.length);
  const dormant = [
    ['golem-grave', 'STILL GROWING', 'Future experiment'],
    ['controller-grave', 'RESTING IN PIXELS', 'Future experiment'],
  ];
  return `<div class="garden-page"><section class="garden-world" aria-label="The night garden"><div class="world-title"><h1>The Corpse Garden</h1><small>experimental presets by Coneja-Chibi</small></div>${navigation('garden', 'hanging-navigation')}<div class="world-plots">${catalogue.map((p) => `<a class="world-plot available-plot" id="plot-${h(p.id)}" href="#/plant/${h(p.id)}"><span class="bloom-stage">${sprite(p.sprite)}</span><span class="plot-name"><span class="plaque-copy"><strong>${h(p.name.toUpperCase())}</strong><small>Open preset ↗</small></span></span></a>`).join('')}${dormant
    .slice(0, empty)
    .map(
      ([icon, title, subtitle]) =>
        `<button class="world-plot dormant-plot" data-empty><span>${sprite(icon)}</span><span class="plot-name"><span class="plaque-copy"><strong>${title}</strong><small>${subtitle}</small></span></span></button>`,
    )
    .join(
      '',
    )}</div><span class="world-lantern">${sprite('lantern')}</span></section>
  <section class="garden-dialogue"><div class="dialogue-portrait">${sprite(first.sprite)}<span>${h(first.name.toUpperCase())}</span></div><div><p class="eyebrow">A LITTLE PLOT IS IN BLOOM.</p><h2>A mind made of many minds.</h2><p>${h(first.description)}</p></div><a class="pixel-button" href="#/plant/${h(first.id)}">Meet ${h(first.name)} ↗</a></section>
  <section class="garden-trail" aria-label="How to explore"><div>${sprite('packet')}<h3>Pick a plant.</h3><p>Every bloom is a preset. Its own packet, its own peculiar ideas.</p></div><div>${sprite('lantern')}<h3>Step inside.</h3><p>Read the ingredients, peek at its output, and meet its minds.</p></div><div>${sprite('water')}<h3>Take something home.</h3><p>Download a preset and plant it in your next story.</p></div></section><p class="garden-footnote">The quiet graves and empty plots are room for future experiments. Only blooming plants are available.</p></div>`;
};
