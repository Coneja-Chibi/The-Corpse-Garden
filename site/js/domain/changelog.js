import { canonical, compareVersions, fields } from './version-diff.js';
import { changeScopes } from './change-scopes.js';

const collection = (version, kind) => kind === 'prompts' ? version.preset.prompts : version.regex;
const identifier = (record) => record.identifier ?? record.id;
const sourceText = (value) => value === undefined ? null : typeof value === 'string' ? value : JSON.stringify(value, null, 2);
const rawFields = (before, after) => fields(before, after).map(({ key, before, after }) => ({ key, before: sourceText(before), after: sourceText(after) }));

export function bindNotes(notes, artwork, versions) {
  const owners = new Set(), known = new Set(artwork.icons.map(x => x.id));
  return notes.map(note => {
    if (!known.has(note.icon) || !/^[a-z0-9_-]+$/.test(note.id) || typeof note.title !== 'string') throw Error('Invalid changelog note ' + note.id);
    if (versions.some(v=>!Object.hasOwn(note.states,v.id)) || Object.entries(note.states).some(([id,text])=>!versions.some(v=>v.id===id)||typeof text!=='string'||!text.trim())) throw Error('Missing human explanation ' + note.id);
    const ids = note.source.ids ?? [...new Set(versions.flatMap(v => collection(v, note.source.kind).map(identifier)))].filter(id => artwork.aliases[id] === note.source.icon);
    if (!ids.length) throw Error('No source bound to ' + note.id);
    for (const id of ids) {
      const key = note.source.kind + ':' + id;
      if (owners.has(key)) throw Error('Overlapping changelog ownership ' + key);
      owners.add(key);
    }
    return { ...note, source: { kind: note.source.kind, ids } };
  });
}

function changedSources(note, from, to, diff) {
  const { kind, ids } = note.source, records = [];
  for (const id of ids) {
    if (kind === 'settings' || kind === 'extensions') {
      const a = kind === 'settings' ? from.preset[id] : from.preset.extensions?.[id];
      const b = kind === 'settings' ? to.preset[id] : to.preset.extensions?.[id];
      if (canonical(a) !== canonical(b)) records.push({ id, fields: [{ key: id, before: sourceText(a), after: sourceText(b) }] });
      continue;
    }
    const a = collection(from, kind).find(x => identifier(x) === id), b = collection(to, kind).find(x => identifier(x) === id);
    const changed = canonical(a) !== canonical(b), moved = diff[kind].moved.find(x => x.id === id);
    const order = kind === 'prompts' ? [...new Set([...from.preset.prompt_order, ...to.preset.prompt_order].map(x => x.character_id))].flatMap(character => {
      const before = from.preset.prompt_order.find(x => x.character_id === character)?.order.find(x => x.identifier === id);
      const after = to.preset.prompt_order.find(x => x.character_id === character)?.order.find(x => x.identifier === id);
      const moved=diff.orderChanges.find(group=>group.character===character)?.moved.find(x=>x.id===id);
      return [
        ...(canonical(before) === canonical(after) ? [] : [{ key:'Prompt inclusion / '+character,before:sourceText(before),after:sourceText(after) }]),
        ...(moved ? [{ key:'Prompt order / '+character,before:String(moved.before+1),after:String(moved.after+1) }] : []),
      ];
    }) : [];
    if (changed || moved || order.length) records.push({ id, fields: [...(changed ? rawFields(a,b) : []), ...(moved ? [{ key:'Position', before:String(moved.before+1), after:String(moved.after+1) }] : []), ...order] });
  }
  return records;
}

export function compareForReaders(versions, fromIndex, toIndex, notes) {
  const from = versions[fromIndex], to = versions[toIndex], diff = compareVersions(from, to);
  const technical = {}, covered = new Set(['settings:name']);
  const entries = notes.flatMap(note => {
    const records = changedSources(note, from, to, diff).filter(record=>note.source.kind!=='settings'||record.id!=='name');
    if (!records.length) return [];
    for (const record of records) covered.add(note.source.kind + ':' + record.id);
    technical[note.id] = records;
    const absent = version => ['prompts','regex'].includes(note.source.kind) && note.source.ids.every(id => !collection(version,note.source.kind).some(x => identifier(x) === id));
    const sources=records.map(({id})=>{
      const record=['prompts','regex'].includes(note.source.kind)?collection(to,note.source.kind).find(x=>identifier(x)===id)??collection(from,note.source.kind).find(x=>identifier(x)===id):null;
      return {id,name:(record?.name??record?.scriptName??id).replace(/^[^\p{L}\p{N}]+/u,'').trim()};
    });
    return [{ id:note.id, title:note.title, kind:note.kind, scope:note.scope??({prompts:'prompt',regex:'display',settings:'setup',categories:'setup'}[note.kind]), sources, icon:note.icon, type:absent(from)?'added':absent(to)?'removed':'edited', before:note.states[from.id], after:note.states[to.id] }];
  });
  for (const kind of ['prompts','regex']) {
    for (const type of ['added','removed','edited','moved']) for (const record of diff[kind][type]) {
      const id = identifier(type==='edited'?record.after:record);
      if (!covered.has(kind+':'+id)) throw Error('Unexplained source change '+kind+':'+id);
    }
  }
  for (const kind of ['settings','extensions']) for (const field of diff[kind]) if (!covered.has(kind+':'+field.key)) throw Error('Unexplained setting '+field.key);
  for (const group of diff.orderChanges) {
    if (group.metadata.length) throw Error('Unexplained prompt-order metadata');
    for (const {id} of group.moved) if (!covered.has('prompts:'+id)) throw Error('Unexplained prompt-order movement '+id);
    for (const type of ['added','removed','edited']) for (const record of group[type]) if (!covered.has('prompts:'+identifier(record.after??record))) throw Error('Unexplained prompt inclusion');
  }
  if (diff.orders.added.length || diff.orders.removed.length) throw Error('Unexplained prompt-order group');
  entries.sort((a,b)=>changeScopes.findIndex(x=>x.id===a.scope)-changeScopes.findIndex(x=>x.id===b.scope));
  return { summary: { from:from.id, to:to.id, sourceChanges:diff.total-diff.settings.filter(x=>x.key==='name').length, before:{prompts:from.preset.prompts.length,regex:from.regex.length}, after:{prompts:to.preset.prompts.length,regex:to.regex.length}, entries }, technical };
}
