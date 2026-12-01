export const escapeHtml = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (char) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[
        char
      ],
  );
const sprites = new Set([
  'flower',
  'bud',
  'sprout',
  'packet',
  'grave',
  'water',
  'lantern',
  'seeds',
  'golem-grave',
  'controller-grave',
]);
export function sprite(name, extra = '') {
  if (!sprites.has(name) || !/^[a-z -]*$/.test(extra))
    throw Error('Unknown garden sprite');
  return `<span class="sprite ${name} ${extra}" aria-hidden="true"></span>`;
}
export const bytes = (value) => `${(value / 1024).toFixed(1)} KB`;
