import { parseRoute } from './domain/router.js';
import { header, footer, noticeMarkup } from './components/shell.js';
import garden from './views/garden.js';
import greenhouse from './views/greenhouse.js';
import guide from './views/guide.js';
import about from './views/about.js';
import { createPreview, syncPreview } from './features/preview.js';
import { createLibrary } from './features/library.js';
import { createModal } from './features/modal.js';

const main = document.querySelector('#main');
const modal = createModal(document.querySelector('#modal'));
const notices = document.querySelector('#notice');
let catalogue = [],
  current = null,
  controller,
  noticeTimer,
  gardenScroll = 0;
const previews = new Map();
document.querySelector('.skip').addEventListener('click', (event) => {
  event.preventDefault();
  main.focus();
});
function notify(text) {
  notices.textContent = text;
  notices.hidden = false;
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => (notices.hidden = true), 4500);
}
function bloom() {
  for (const el of main.querySelectorAll('.bloom-stage')) {
    el.classList.remove('bloom-stage');
    void el.offsetWidth;
    el.classList.add('bloom-stage');
  }
}
function render() {
  const route = parseRoute(
    location.hash,
    catalogue.map((p) => p.id),
  );
  const previous = current;
  if (previous?.type === 'garden') gardenScroll = scrollY;
  controller?.abort();
  controller = new AbortController();
  modal.close();
  notices.hidden = true;
  document.querySelector('#site-header').innerHTML = header(
    route.type === 'plant' ? 'garden' : route.type,
  );
  document.querySelector('#site-footer').innerHTML = footer();
  const preset = catalogue.find((p) => p.id === route.id);
  if (route.type === 'garden') main.innerHTML = garden(catalogue);
  else if (route.type === 'guide') main.innerHTML = guide(catalogue[0]);
  else if (route.type === 'about') main.innerHTML = about();
  else if (route.type === 'plant') {
    if (!previews.has(preset.id))
      previews.set(preset.id, createPreview(preset));
    main.innerHTML = greenhouse(preset, previews.get(preset.id).value);
    createLibrary(main, preset, { signal: controller.signal, modal });
  } else main.innerHTML = noticeMarkup('This plot is unmarked.');
  current = route;
  document.title =
    route.type === 'plant'
      ? `${preset.name} | The Corpse Garden`
      : route.type === 'guide'
        ? 'Growing guide | The Corpse Garden'
        : route.type === 'about'
          ? 'Field notes | The Corpse Garden'
          : 'The Corpse Garden | Peculiar little presets';
  requestAnimationFrame(() => {
    window.scrollTo({
      top: route.type === 'garden' ? gardenScroll : 0,
      behavior: 'instant',
    });
    if (previous) {
      const focus =
        route.type === 'garden' && previous.type === 'plant'
          ? main.querySelector(`#plot-${previous.id}`)
          : main.querySelector('#page-title');
      focus?.focus({ preventScroll: true });
    }
  });
}
main.addEventListener('click', (event) => {
  const jump = event.target.closest('[data-jump]');
  if (jump) {
    event.preventDefault();
    main
      .querySelector(`#${jump.dataset.jump}`)
      ?.scrollIntoView({ behavior: 'instant' });
    return;
  }
  if (event.target.closest('[data-empty]'))
    notify(
      'A future experiment is still growing here. Nothing to download yet.',
    );
  if (event.target.closest('[data-water]')) {
    bloom();
    notify('A little water. A few questionable ideas.');
  }
  const personality = event.target.closest('[data-personality]');
  if (
    current?.type === 'plant' &&
    (personality || event.target.closest('[data-reset-mix]'))
  ) {
    const preview = previews.get(current.id);
    const error = personality
      ? preview.toggle(personality.dataset.personality)
      : preview.reset();
    if (error) main.querySelector('.mix-help').textContent = error;
    else {
      syncPreview(main, preview);
      if (preview.value.minds.length === 3) bloom();
    }
  }
});
main.addEventListener('change', (event) => {
  if (event.target.matches('[data-disposition]') && current?.type === 'plant') {
    const preview = previews.get(current.id);
    preview.disposition(event.target.value);
    syncPreview(main, preview);
  }
});
document.addEventListener('keydown', (event) => {
  if (
    event.key.toLowerCase() === 'w' &&
    !event.ctrlKey &&
    !event.metaKey &&
    !event.altKey &&
    !document.querySelector('#modal').open &&
    !event.target.matches('input,textarea,select,[contenteditable]')
  )
    main.querySelector('[data-water]')?.click();
});
window.addEventListener('hashchange', () => {
  if (catalogue.length) render();
});
try {
  const response = await fetch('data/catalogue.json');
  if (!response.ok) throw Error('Catalogue unavailable');
  const data = await response.json();
  if (
    !Array.isArray(data) ||
    !data.length ||
    data.some(
      (p) =>
        !p ||
        !/^[a-z][a-z0-9-]*$/.test(p.id) ||
        typeof p.name !== 'string' ||
        !Array.isArray(p.ingredients) ||
        !Array.isArray(p.personalities),
    )
  )
    throw Error('Invalid catalogue');
  catalogue = data;
  render();
} catch {
  main.innerHTML = noticeMarkup('The garden gate is stuck.');
  const message = document.createElement('p');
  message.className = 'load-error';
  message.textContent =
    'The catalogue could not load. Refresh to try again. Original files are also available on GitHub.';
  main.append(message);
  document.querySelector('#site-header').innerHTML = header('garden');
  document.querySelector('#site-footer').innerHTML = footer();
}
