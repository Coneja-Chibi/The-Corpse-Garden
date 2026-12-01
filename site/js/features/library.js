import { loadCustomization } from "./customization-source.js";
import { resolvedPreview } from "../components/resolved-preview.js";
import { escapeHtml as h } from '../domain/html.js';
import { ingredientList, ingredientDetail } from '../components/packet.js';

export function createLibrary(root, preset, { signal, modal, customization }) {
  const panel = root.querySelector('#library-panel');
  let selected = 'ingredients',
    prompts = null,
    sourceMode = 'resolved',
    query = '',
    limit = 25,
    galleryIndex = 0;
  const tabs = [...root.querySelectorAll('[data-library-tab]')];
  function gallery() {
    const item = preset.gallery[galleryIndex];
    panel.innerHTML = `<div class="gallery-layout"><aside class="panel"><p class="eyebrow">REAL PRESET SCREENSHOTS</p><h3>In the wild</h3><div class="gallery-choices">${preset.gallery.map((image, i) => `<button data-gallery="${i}" aria-pressed="${i === galleryIndex}">${h(image.title)}</button>`).join('')}</div><p class="fine">From the repository's Egregore gallery. These are output and editor examples, not generated previews.</p></aside><figure class="panel gallery-figure"><figcaption>${h(item.title)}</figcaption><button data-enlarge="${galleryIndex}" aria-label="Enlarge ${h(item.title)}"><img src="${h(item.url)}" alt="${h(item.alt)}" loading="lazy" decoding="async"></button><span class="fine">Select the image to enlarge it.</span></figure></div>`;
  }
  function showPrompts() {
    const list = prompts.filter((p) =>
      `${p.name} ${p.section} ${p.content}`
        .toLowerCase()
        .includes(query.toLowerCase()),
    );
    const results = panel.querySelector('#prompt-results');
    panel.querySelector('#source-count').textContent =
      `${list.length} matching blocks · showing ${Math.min(limit, list.length)}`;
    results.innerHTML = '';
    for (const prompt of list.slice(0, limit)) {
      const item = document.createElement('details');
      item.className = 'prompt-block';
      const summary = document.createElement('summary');
      summary.textContent = `${prompt.name} · ${prompt.enabled ? 'Enabled' : 'Disabled'}`;
      const group = document.createElement('p');
      group.className = 'fine';
      group.textContent = prompt.section;
      const pre = document.createElement('pre');
      pre.textContent = prompt.content || '(Empty template or section marker)';
      item.append(summary, group, pre);
      results.append(item);
    }
    if (!list.length)
      results.textContent = 'No blocks match. Try a shorter name or phrase.';
    panel.querySelector('[data-more-prompts]').hidden = list.length <= limit;
  }
  async function source() {
    panel.innerHTML =
      '<div class="panel"><p role="status">Opening the prompt library...</p></div>';
    try {
      const model = await loadCustomization(preset, customization, signal);
      prompts = model.prompts;
      if (signal.aborted || selected !== 'source') return;
      panel.innerHTML = `<article class="panel source-library"><div class="preview-modes" role="group" aria-label="Preset view"><button class="pixel-button" data-source-mode="resolved" aria-controls="resolved-view">Resolved prompt</button><button class="pixel-button" data-source-mode="original" aria-controls="original-view">Original blocks</button></div><div id="resolved-view"><h3>Resolved prompt</h3><p class="fine">These instructions follow your current setup choices. Your chat app adds character, persona and conversation context. Names and random choices are shown as labels.</p><div data-resolved-preview></div></div><div id="original-view"><h3>Original blocks</h3><p class="fine">Read-only source. Enabled states here reflect the original download.</p><label for="prompt-search">Find an original prompt block</label><input type="search" id="prompt-search" placeholder="Try secrets, pacing, or a genre..." autocomplete="off"><p id="source-count" class="fine" role="status"></p><div id="prompt-results"></div><button class="pixel-button" data-more-prompts>Show 25 more</button></div></article>`;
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
    if (!target || !customization.model || signal.aborted) return;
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
    if (tab === 'ingredients')
      panel.innerHTML = `<div class="plant-ingredient-grid"><div class="panel">${ingredientList(preset, preset.ingredients[0].id)}</div><aside class="panel ingredient-detail" aria-live="polite">${ingredientDetail(preset.ingredients[0])}</aside></div>`;
    else if (tab === 'gallery') gallery();
    else if (tab === 'source') source();
    else
      panel.innerHTML = `<article class="panel growing-notes"><h3>Supplied edition</h3><p>${h(preset.notes)}</p><p>Each Grave Plot is its own experiment. No preset guarantees perfect continuity, knowledge separation, or instruction following.</p><dl><div><dt>Temperature</dt><dd>${preset.settings.temperature}</dd></div><div><dt>Top P</dt><dd>${preset.settings.topP}</dd></div><div><dt>Maximum output setting</dt><dd>${preset.settings.maxOutput}</dd></div></dl><details><summary>Verify your downloads</summary><p>SHA-256 hashes of the original source files:</p><label>Preset</label><code>${h(preset.downloads.preset.sha256)}</code><label>Display regex</label><code>${h(preset.downloads.regex.sha256)}</code></details><a href="#/guide">Open the growing guide ↗</a></article>`;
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
        const item = preset.ingredients.find(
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
      if (event.target.closest('[data-more-prompts]')) {
        limit += 25;
        showPrompts();
      }
      if (event.target.closest('[data-library-retry]')) source();
    },
    { signal },
  );
  root.addEventListener(
    'input',
    (event) => {
      if (event.target.id === 'prompt-search') {
        query = event.target.value;
        limit = 25;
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
