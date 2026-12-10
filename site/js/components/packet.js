import { assetUrl } from '../asset-url.js';
import { sprite, escapeHtml as h, bytes } from "../domain/html.js";
import { packetAsset } from "../domain/packet-parts.js";
import { frontends } from '../domain/frontends.js';
export function packet(
  preset,
  {
    paper = "cream",
    backdrop = null,
    frame = null,
    caption = "a collective little consciousness",
    illustration = preset.seedArt || null,
  } = {},
) {
  return `<div class="seed-packet" data-paper="${h(paper)}"><img class="packet-body" src="${packetAsset("paper", paper)}" alt=""><span class="packet-kicker">EXQUISITE CORPSE</span><span class="packet-title">${h(preset.name.toUpperCase())}</span><div class="packet-art" data-frame="${h(frame || "none")}">${backdrop ? `<img class="packet-backdrop" src="${packetAsset("backdrop", backdrop)}" alt="">` : ""}${illustration ? `<img class="packet-illustration" src="${h(illustration)}" alt="${h(preset.name)} seeds">` : sprite(preset.sprite)}${frame ? `<img class="packet-frame" src="${packetAsset("frame", frame)}" alt="">` : ""}</div><span class="packet-caption">${h(caption)}</span><span class="packet-bottom">PRESET SEEDS</span></div>`;
}
export function downloads(preset, { compact = false, customize = false, onlyEdition = null } = {}) {
  const edition=frontends.find(x=>x.id===preset.edition);
  if(!edition)throw Error('Preset download edition is not configured');
  if(onlyEdition&&!frontends.some(x=>x.id===onlyEdition))throw Error('Unknown download edition');
  const editions=preset.editions||[{id:preset.edition,description:preset.editionDescription,downloads:preset.downloads}];
  return `<div class="edition-downloads" aria-label="Preset editions">${frontends.filter(x=>!onlyEdition||x.id===onlyEdition).map(frontend=>{
    const available=editions.find(x=>x.id===frontend.id),customizable=customize&&frontend.id===preset.edition;
    const plot=available?.plot??preset.plot;
    const filename=plot?`${preset.name} - Plot ${plot} - ${frontend.short}`:null;
    const quickReplies=available?.downloads.quickReplies;
    const actions=available?`<div class="download-actions ${compact?'compact':''}">${customizable?`<button class="pixel-button" data-start-customizer>Customize ${frontend.short} packet</button>`:''}<a class="${customizable?'secondary-link':'pixel-button'}" href="${h(assetUrl(available.downloads.preset.url))}" download${filename?`="${h(filename)}.json"`:''}>Download ${customizable?'original ':''}${frontend.short} preset</a><a class="secondary-link" href="${h(assetUrl(available.downloads.regex.url))}" download${filename?`="${h(filename)} regex.json"`: ''}>${frontend.short} display regex${quickReplies?' (standalone)':''}</a>${quickReplies?`<a class="secondary-link" href="${h(assetUrl(quickReplies.url))}" download="${h(filename)} Quick Replies.json">ST Quick Replies (memory)</a>`:''}</div><p class="download-meta">Preset ${bytes(available.downloads.preset.bytes)} · Regex ${bytes(available.downloads.regex.bytes)}${quickReplies?` · Quick Replies ${bytes(quickReplies.bytes)}`:''}</p>`:'<p>The download files for this edition have not been added yet.</p>';
    return `<section class="edition-download ${available?'available':'pending'}"><h3>${frontend.name} <span>${frontend.short}</span></h3>${plot?`<p class="download-meta">${h(preset.name)} · Plot ${h(plot)}</p>`:''}${available?.description?`<p class="edition-description">${h(available.description)}</p>`:''}${actions}${available?.guideUrl?`<a class="small-link" href="${h(available.guideUrl)}">${frontend.short} setup guide</a>`:''}</section>`;
  }).join('')}</div>`;
}
const ingredientBadges = (ingredient) => (ingredient.badges || [])
  .map(badge => `<span class="ingredient-badge" data-tone="${h(badge.tone)}">${h(badge.label)}</span>`).join("");
export function ingredientList(ingredients, active) {
  return ingredients
    .map(
      (i) =>
      `<button class="ingredient ${active === i.id ? "selected" : ""}" data-ingredient="${h(i.id)}" aria-pressed="${active === i.id}"><img class="ingredient-art" src="${h(assetUrl(i.art))}" width="56" height="56" alt=""><span>${h(i.name)}${ingredientBadges(i)}<small>${h(i.short)}</small></span><span class="ingredient-arrow" aria-hidden="true">›</span></button>`,
    )
    .join("");
}
export function ingredientDetail(ingredient) {
  return `<div class="detail-art"><img class="ingredient-art" src="${h(assetUrl(ingredient.art))}" width="160" height="160" alt=""></div><p class="eyebrow">INSIDE THE PACKET</p><h3>${h(ingredient.name)}</h3>${ingredientBadges(ingredient)}<p>${h(ingredient.description)}</p><section class="ingredient-origin"><h4>${ingredient.example?'At the table':'Why I made it'}</h4><p>${h(ingredient.example??ingredient.origin)}</p></section>`;
}
