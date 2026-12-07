export function parseRoute(hash, ids) {
  const route = hash.replace(/^#\/?/, '');
  if (!route || route === 'garden') return { type: 'garden' };
  if (route === 'guide' || route === 'about') return { type: route };
  const guide = /^guide\/(st|rc)$/.exec(route);
  if(guide)return {type:'guide',edition:guide[1]};
  const match = /^plant\/([a-z][a-z0-9-]*)$/.exec(route);
  if (match && ids.includes(match[1])) return { type: 'plant', id: match[1] };
  const changes = /^changes\/([a-z][a-z0-9-]*)$/.exec(route);
  if (changes && ids.includes(changes[1])) return { type: 'changes', id: changes[1] };
  return { type: 'missing' };
}
