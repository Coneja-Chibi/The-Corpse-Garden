import { escapeHtml as h } from '../domain/html.js';
import { replyPreview } from '../components/reply-preview.js';
export function createModal(dialog) {
  let opener;
  function show(title, content, kind) {
    opener = document.activeElement;
    dialog.dataset.kind = kind;
    dialog.innerHTML = `<div class="modal-heading"><h2 id="modal-title">${h(title)}</h2><button data-close-modal aria-label="Close preview">X</button></div>${content}`;
    dialog.showModal();
  }
  dialog.addEventListener('click', (event) => {
    if (event.target.closest('[data-close-modal]')) dialog.close();
    const view = event.target.closest('[data-example-view]');
    if (view) {
      for (const button of dialog.querySelectorAll('[data-example-view]'))
        button.setAttribute('aria-pressed', String(button === view));
      for (const panel of dialog.querySelectorAll('[data-example-panel]'))
        panel.hidden = panel.dataset.examplePanel !== view.dataset.exampleView;
    }
  });
  dialog.addEventListener('close', () => {
    dialog.replaceChildren();
    if (opener?.isConnected) opener.focus();
  });
  return {
    image(item) {
      show(item.title, `<img class="expanded-image" src="${h(item.url)}" alt="${h(item.alt)}"><a href="${h(item.url)}" target="_blank" rel="noopener">Open original image ↗</a>`, 'image');
    },
    reply(option) {
      show(`${option.name}: reply example`, replyPreview(option), 'reply');
    },
    close() {
      if (dialog.open) dialog.close();
    },
  };
}
