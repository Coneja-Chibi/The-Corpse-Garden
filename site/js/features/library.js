import { growingNotes } from "../components/growing-notes.js";
import { originalBlocks } from "../components/original-blocks.js";
import { loadCustomization } from "./customization-source.js";
import { resolvedPreview } from "../components/resolved-preview.js";
import { escapeHtml as h } from '../domain/html.js';
import { ingredientList, ingredientDetail } from '../components/packet.js';
import { frontends } from '../domain/frontends.js';

export function createLibrary(root, preset, { signal, modal, customization }) {
  const panel = root.querySelector('#library-panel');
  const ingredientEditions = (preset.editions??[])
    .filter(edition=>edition.id===preset.edition||edition.ingredients?.length);
  let ingredientEdition=ingredientEditions.at(-1);
  const ingredients=()=>ingredientEdition?.ingredients??preset.ingredients;
  let selected = 'ingredients',
    prompts = null,
    sourceMode = 'resolved',
    query = '',
    galleryIndex = 0;
  const tabs = [...root.querySelectorAll('[data-library-tab]')];
  function renderIngredients(){
    const list=ingredients(), first=list[0];
    const picker=ingredientEditions.length>1?`<label class="ingredient-edition">Ingredients for <select data-ingredient-edition>${ingredientEditions.map(edition=>{
      const label=frontends.find(frontend=>frontend.id===edition.id).short;
      return `<option value="${h(edition.id)}" ${edition===ingredientEdition?'selected':''}>${h(label)} · Plot ${h(edition.plot??preset.plot)}</option>`;
    }).join('')}</select></label>`:'';
    panel.innerHTML=`${picker}<div class="plant-ingredient-grid"><div class="panel">${ingredientList(list,first.id)}</div><aside class="panel ingredient-detail" aria-live="polite">${ingredientDetail(first)}</aside></div>`;
  }
  function gallery() {
    const item = preset.gallery[galleryIndex];
    panel.innerHTML = `<div class="gallery-layout"><aside class="panel"><p class="eyebrow">REAL PRESET SCREENSHOTS</p><h3>In the wild</h3><div class="gallery-choices">${preset.gallery.map((image, i) => `<button data-gallery="${i}" aria-pressed="${i === galleryIndex}">${h(image.title)}</button>`).join('')}</div><p class="fine">From the repository's Egregore gallery. These are output and editor examples, not generated previews.</p></aside><figure class="panel gallery-figure"><figcaption>${h(item.title)}</figcaption><button data-enlarge="${galleryIndex}" aria-label="Enlarge ${h(item.title)}"><img src="${h(item.url)}" alt="${h(item.alt)}" loading="lazy" decoding="async"></button><span class="fine">Select the image to enlarge it.</span></figure></div>`;
  }
  function showPrompts() {
    const { html, count } = originalBlocks(prompts, query);
    panel.querySelector('#source-count').textContent =
      `${count} matching blocks`;
    panel.querySelector('#prompt-results').innerHTML = html ||
      '<p>No blocks match. Try a shorter name or phrase.</p>';
  }
  async function source() {
    panel.innerHTML =
      '<div class="panel"><p role="status">Opening the prompt library...</p></div>';
    try {
      const model = await loadCustomization(preset, customization, signal);
      prompts = model.prompts;
      if (signal.aborted || selected !== 'source') return;
      panel.innerHTML = `<article class="panel source-library"><div class="preview-modes" role="group" aria-label="Preset view"><button class="pixel-button" data-source-mode="resolved" aria-controls="resolved-view">Resolved prompt</button><button class="pixel-button" data-source-mode="original" aria-controls="original-view">Original blocks</button></div><div id="resolved-view"><h3>Resolved prompt</h3><p class="fine">These instructions follow your current setup choices. Your chat app adds character, persona and conversation context. Names and random choices are shown as labels.</p><div data-resolved-preview></div></div><div id="original-view"><h3>Original blocks</h3><p class="fine">Read-only source. Enabled states here reflect the original download.</p><label for="prompt-search">Find an original prompt block</label><input type="search" id="prompt-search" placeholder="Try secrets, pacing, or a genre..." autocomplete="off"><p id="source-count" class="fine" role="status"></p><div id="prompt-results"></div></div></article>`;
      switchSourceMode();
      refreshChoices();
      panel.querySelector('#prompt-search').value = query;
      showPrompts();
    } catch (error) {
      if (signal.aborted) return;
      if (selected === 'source')
        panel.innerHTML =
          '<div class="panel"><p>The prompt library could not load.</p><button data-library-retry class="pixel-button">Try again</button></div>';
    }
  }
  function switchSourceMode() {
    for (const button of panel.querySelectorAll('[data-source-mode]'))
      button.setAttribute('aria-pressed', String(button.dataset.sourceMode === sourceMode));
    panel.querySelector('#resolved-view').hidden = sourceMode !== 'resolved';
    panel.querySelector('#original-view').hidden = sourceMode !== 'original';
  }
  function refreshChoices() {
    const target = panel.querySelector('[data-resolved-preview]');
    if (!customization.model || signal.aborted) return;
    const estimate = panel.querySelector('[data-token-estimate]');
    if (estimate) {
      try {
        const result = customization.model.countTokens(customization.tokenizer);
        estimate.textContent = (result.approximate ? 'About ' : '') + result.count.toLocaleString() + ' tokens';
      } catch (error) { estimate.textContent = error.message; }
    }
    if (!target) return;
    try {
      target.innerHTML = resolvedPreview(customization.model.resolvedPreview());
    } catch {
      target.textContent = 'This selection could not be resolved for preview. Choose Original blocks to inspect the source.';
    }
  }
  function select(tab) {
    selected = tab;
    for (const button of tabs) {
      const active = button.dataset.libraryTab === tab;
      button.setAttribute('aria-selected', String(active));
      button.tabIndex = active ? 0 : -1;
    }
    panel.setAttribute('aria-labelledby', `tab-${tab}`);
    if (tab === 'ingredients') renderIngredients();
    else if (tab === 'gallery') gallery();
    else if (tab === 'source') source();
    else {
      panel.innerHTML = growingNotes(preset, customization.tokenizer);
      loadCustomization(preset, customization, signal).then(() => {
        if (selected === 'notes') refreshChoices();
      }).catch(() => {
        if (!signal.aborted && selected === 'notes')
          panel.querySelector('[data-token-estimate]').textContent = 'The preset could not load. Reopen this tab to try again.';
      });
    }
  }
  root.addEventListener(
    'click',
    (event) => {
      const tab = event.target.closest('[data-library-tab]');
      if (tab) {
        select(tab.dataset.libraryTab);
        return;
      }
      const mode = event.target.closest('[data-source-mode]');
      if (mode) {
        sourceMode = mode.dataset.sourceMode;
        switchSourceMode();
        return;
      }
      const ingredient = event.target.closest('[data-ingredient]');
      if (ingredient) {
        const item = ingredients().find(
          (i) => i.id === ingredient.dataset.ingredient,
        );
        if (!item) return;
        panel.querySelector('.ingredient-detail').innerHTML =
          ingredientDetail(item);
        for (const button of panel.querySelectorAll('[data-ingredient]')) {
          const active = button === ingredient;
          button.classList.toggle('selected', active);
          button.setAttribute('aria-pressed', String(active));
        }
      }
      const choice = event.target.closest('[data-gallery]');
      if (choice) {
        galleryIndex = Number(choice.dataset.gallery);
        gallery();
        panel.querySelector(`[data-gallery="${galleryIndex}"]`).focus();
      }
      const zoom = event.target.closest('[data-enlarge]');
      if (zoom) modal.image(preset.gallery[Number(zoom.dataset.enlarge)]);

      if (event.target.closest('[data-library-retry]')) source();
    },
    { signal },
  );
  root.addEventListener(
    'change',
    (event) => {
      if (event.target.matches('[data-ingredient-edition]')) {
        ingredientEdition=ingredientEditions.find(edition=>edition.id===event.target.value);
        renderIngredients();
        panel.querySelector('[data-ingredient-edition]')?.focus({preventScroll:true});
      } else if (event.target.matches('[data-tokenizer]')) {
        customization.tokenizer = event.target.value;
        refreshChoices();
      }
    },
    { signal },
  );
  root.addEventListener(
    'input',
    (event) => {
      if (event.target.id === 'prompt-search') {
        query = event.target.value;
        showPrompts();
      }
    },
    { signal },
  );
  root.addEventListener(
    'keydown',
    (event) => {
      const current = tabs.indexOf(event.target);
      if (current < 0) return;
      const next =
        event.key === 'ArrowRight'
          ? (current + 1) % tabs.length
          : event.key === 'ArrowLeft'
            ? (current + tabs.length - 1) % tabs.length
            : event.key === 'Home'
              ? 0
              : event.key === 'End'
                ? tabs.length - 1
                : -1;
      if (next >= 0) {
        event.preventDefault();
        tabs[next].focus();
        select(tabs[next].dataset.libraryTab);
      }
    },
    { signal },
  );
  select('ingredients');
  return { refreshChoices };
}
