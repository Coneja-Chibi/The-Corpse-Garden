import { toggleMind, restoreMinds } from '../domain/board.js';
export function createPreview(preset) {
  const allowed = preset.personalities.map((p) => p.id);
  const defaults = preset.personalities
    .filter((p) => p.enabled)
    .map((p) => p.id);
  const defaultDisposition =
    preset.dispositions.find((d) => d.enabled)?.id ??
    preset.dispositions[0]?.id ??
    '';
  const key = `corpse-garden:${preset.id}:board`;
  let saved;
  try {
    saved = JSON.parse(sessionStorage.getItem(key) ?? 'null');
  } catch {}
  let minds = restoreMinds(saved?.minds, allowed, defaults);
  let disposition = preset.dispositions.some((d) => d.id === saved?.disposition)
    ? saved.disposition
    : defaultDisposition;
  const persist = () => {
    try {
      sessionStorage.setItem(key, JSON.stringify({ minds, disposition }));
    } catch {}
  };
  return {
    get value() {
      return {
        minds,
        disposition,
        names: minds.map(
          (id) => preset.personalities.find((p) => p.id === id).name,
        ),
        dispositionName:
          preset.dispositions.find((d) => d.id === disposition)?.name ?? '',
      };
    },
    toggle(id) {
      const result = toggleMind(minds, id, allowed);
      minds = result.minds;
      persist();
      return result.error;
    },
    disposition(id) {
      if (preset.dispositions.some((d) => d.id === id)) {
        disposition = id;
        persist();
      }
    },
    reset() {
      minds = [...defaults];
      disposition = defaultDisposition;
      persist();
    },
  };
}
export function syncPreview(root, preview) {
  const state = preview.value;
  for (const button of root.querySelectorAll('[data-personality]')) {
    const selected = state.minds.includes(button.dataset.personality);
    button.classList.toggle('selected', selected);
    button.setAttribute('aria-pressed', String(selected));
    button.firstElementChild.textContent = selected ? '◆' : '◇';
  }
  root.querySelector('.mix-count').textContent = `${state.minds.length} / 3`;
  root.querySelector('.mix-status').textContent =
    state.names.join(' + ') || 'A quiet little pot. Choose three minds.';
  root.querySelector('.mix-help').textContent =
    state.minds.length === 3
      ? 'Your preview mix is ready. Original downloads are unchanged.'
      : `Choose ${3 - state.minds.length} more.`;
  root.querySelector('[data-disposition]').value = state.disposition;
  root.querySelector('.disposition-status').textContent = state.dispositionName;
}
