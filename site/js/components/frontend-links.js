import { frontends } from '../domain/frontends.js';
export const roleCallUrl = frontends.find(x=>x.id==='rc').url;

export function frontendLinks() {
  return `<div class="frontend-links"><strong>Choose the edition made for your frontend</strong><p>${frontends.map(x=>`<a href="${x.url}" target="_blank" rel="noopener">${x.name} (${x.short})</a>`).join(' · ')}</p></div>`;
}
