import { escapeHtml as h } from '../domain/html.js';
export function createModal(dialog) {
  let opener;
  dialog.addEventListener('click', (event) => {
    if (event.target.closest('[data-close-modal]')) dialog.close();
  });
  dialog.addEventListener('close', () => {
    dialog.replaceChildren();
    if (opener?.isConnected) opener.focus();
  });
  return {
    image(item) {
      opener = document.activeElement;
      dialog.innerHTML = `<div class="modal-heading"><h2 id="modal-title">${h(item.title)}</h2><button data-close-modal aria-label="Close image">X</button></div><img class="expanded-image" src="${h(item.url)}" alt="${h(item.alt)}"><a href="${h(item.url)}" target="_blank" rel="noopener">Open original image ↗</a>`;
      dialog.showModal();
    },
    close() {
      if (dialog.open) dialog.close();
    },
  };
}
