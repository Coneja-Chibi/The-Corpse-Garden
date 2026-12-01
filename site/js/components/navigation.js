export function navigation(active, className = '') {
  const links = [
    ['garden', 'Garden'],
    ['guide', 'Setup guide'],
    ['about', 'About the presets'],
    ['github', 'GitHub'],
  ];
  return `<nav class="${className}" aria-label="Main navigation">${links.map(([id, label]) => {
    const external = id === 'github';
    return `<a href="${external ? 'https://github.com/Coneja-Chibi/The-Corpse-Garden' : `#/${id}`}" ${external ? 'target="_blank" rel="noopener"' : ''} ${active === id ? 'aria-current="page"' : ''}>${label}${external ? ' ↗' : ''}</a>`;
  }).join('')}</nav>`;
}
