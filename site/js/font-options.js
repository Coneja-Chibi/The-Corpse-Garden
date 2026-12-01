import { escapeHtml as h } from './domain/html.js';

const fonts = [
  ['Pixelify Sans', 'Rounded pixels; currently used.', 'Pixelify Sans'],
  ['Silkscreen', 'Crisp, squared arcade lettering.', 'Silkscreen'],
  ['Jersey 10', 'Chunky, playful game lettering.', 'Jersey 10'],
  ['Jersey 15', 'Tall pixels with softer shapes.', 'Jersey 15'],
  ['Tiny5', 'Small, bold pixel-grid letters.', 'Tiny5'],
  ['Micro 5', 'Very blocky, low-resolution shapes.', 'Micro 5'],
  ['VT323', 'Narrow retro terminal lettering.', 'VT323'],
  ['DotGothic16', 'Fine, tidy dot-matrix pixels.', 'DotGothic16'],
  ['Handjet', 'Airy, rounded pixel dots.', 'Handjet'],
  ['Press Start 2P', 'Wide, classic videogame pixels.', 'Pixel'],
];

document.querySelector('#font-options').innerHTML += fonts.map(([name, note], index) => `
  <label class="font-card" data-font="${index}">
    <input type="radio" name="favorite" value="${h(name)}">
    <span class="card-heading"><strong>${index + 1}. ${h(name)}</strong><span>${h(note)}</span></span>
    <span class="scene"><span class="main-sign"><span>The Corpse<br>Garden</span></span><span class="mini-sign">experimental presets by<br>Coneja-Chibi</span></span>
    <span class="selection-label">Mark as favorite</span>
  </label>`).join('');

const sheet = document.createElement('style');
sheet.textContent = fonts.map(([, , family], index) => `[data-font="${index}"] .scene { font-family: "${family}"; }`).join('\n');
document.head.append(sheet);
