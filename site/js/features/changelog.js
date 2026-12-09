import { escapeHtml as h } from '../domain/html.js';
import { decodeChangelog, decodeTechnical, MAX_CHANGELOG_BYTES, MAX_TECHNICAL_BYTES } from '../domain/changelog-data.js';
import { frontends } from '../domain/frontends.js';
import { changeScopes } from '../domain/change-scopes.js';
import { assetUrl } from '../asset-url.js';

const kinds=[['all','ALL CHANGES'],...changeScopes.map(x=>[x.id,x.label]),['removed','REMOVED']];
const matchesKind=(entry,kind)=>kind==='all'||(kind==='removed'?entry.type==='removed':entry.scope===kind);
const scopeLabel=Object.fromEntries(changeScopes.map(x=>[x.id,x.notice]));
async function readJson(url,signal,limit=MAX_TECHNICAL_BYTES){
  const response=await fetch(assetUrl(url),{signal});
  if(!response.ok)throw Error('The changelog could not load.');
  const bytes=await response.arrayBuffer();
  if(bytes.byteLength>limit)throw Error('Changelog data exceeds the supported size.');
  return JSON.parse(new TextDecoder().decode(bytes));
}

export async function mountChangelog(main,preset,signal){
  const root=main.querySelector('.quest-board');
  if(!document.querySelector('#changelog-styles')){
    const link=document.createElement('link');link.id='changelog-styles';link.rel='stylesheet';link.href=assetUrl('styles/changelog.css');document.head.append(link);
  }
  try{
    if(preset.changelogUrl!==`data/changelog/${preset.id}.json`)throw Error('Invalid changelog location');
    const data=decodeChangelog(await readJson(preset.changelogUrl,signal,MAX_CHANGELOG_BYTES));
    if(signal.aborted)return;
    const icons=new Map(data.artwork.map(x=>[x.id,x])),versions=new Map(data.versions.map(x=>[x.id,x]));
    const latest=data.versions.at(-1),previous=data.versions.slice(0,-1).findLast(v=>v.edition===latest.edition);
    const state={from:previous.id,to:latest.id,kind:'all',id:undefined,edition:'all'};
    const technical=new Map();
    const pair=()=>data.comparisons.find(x=>x.from===state.from&&x.to===state.to);
    const visible=()=>pair().entries.filter(x=>matchesKind(x,state.kind));
    const availableVersions=()=>data.versions.filter(x=>state.edition==='all'||x.edition===state.edition);
    const editionPicker=()=>`<div class="quest-edition-picker"><label>EDITION<select data-edition><option value="all" ${state.edition==='all'?'selected':''}>All editions</option>${frontends.map(f=>`<option value="${f.id}" ${state.edition===f.id?'selected':''}>${f.name} (${f.short})</option>`).join('')}</select></label><p>Choose a frontend to see its own release history. All editions also includes comparisons between frontends.</p></div>`;
    const icon=id=>`<svg class="quest-art" aria-hidden="true" viewBox="0 0 64 64"><use href="#change-art-${id}"/></svg>`;
    const label=id=>{const v=versions.get(id);return v.label+(v.edition?' · '+frontends.find(f=>f.id===v.edition).short:' · unassigned preview');};
    function definitions(entries){
      const used=[...new Set(['mq_readme',...entries.map(x=>x.icon)])].map(id=>icons.get(id));
      const sheets=new Map(used.map(x=>[x.sheet,x]));
      return `<svg class="quest-definitions" aria-hidden="true" width="0" height="0"><defs>${[...sheets.values()].map(x=>`<image class="quest-sheet" id="change-sheet-${x.sheet}" width="${x.width}" height="${x.height}" href="${x.path}"/>`).join('')}${used.map(x=>{const c=x.cell;return `<clipPath id="change-clip-${x.id}" clipPathUnits="userSpaceOnUse"><rect x="${c.x}" y="${c.y}" width="${c.width}" height="${c.height}"/></clipPath><symbol id="change-art-${x.id}" viewBox="${c.x} ${c.y} ${c.width} ${c.height}" preserveAspectRatio="xMidYMid meet"><use href="#change-sheet-${x.sheet}" clip-path="url(#change-clip-${x.id})"/></symbol>`;}).join('')}</defs></svg>`;
    }
    function sourceLabel(entry){
      const prefix=entry.scope==='prompt'?(entry.type==='added'?'New prompt':entry.type==='removed'?'Removed prompt':'Edited prompt'):'Changed source';
      if(entry.sources.length===1)return `<p class="quest-source-label"><strong>${prefix}:</strong> ${h(entry.sources[0].name)}</p>`;
      return `<details class="quest-source-label"><summary>${entry.sources.length} source ${entry.kind==='regex'?'rules':'blocks'} in this change</summary><ul>${entry.sources.map(x=>`<li>${h(x.name)}</li>`).join('')}</ul></details>`;
    }
    function sides(entry,technicalField){
      return `<div class="quest-diff">${['before','after'].map((side,i)=>`<section class="quest-side ${i?'plus':'minus'}"><header><b aria-hidden="true">${i?'+':'−'}</b><div>${i?'AFTER':'BEFORE'}<small>${h(label(i?state.to:state.from))}</small></div></header>${technicalField?`<pre>${h(technicalField[side]??'Not present in this version.')}</pre>`:`<div class="quest-explanation"><p>${h(entry[side])}</p></div>`}</section>`).join('')}</div>`;
    }
    function render(resetScroll=false){
      if(!availableVersions().length){root.innerHTML=editionPicker()+`<div class="quest-shell quest-empty"><h1 id="page-title" tabindex="-1">${frontends.find(x=>x.id===state.edition).name} (${state.edition.toUpperCase()})</h1><p>No release files have been added for this edition yet.</p><a href="#/plant/${h(preset.id)}">Back to Egregore</a></div>`;root.querySelector('[data-edition]').focus({preventScroll:true});return;}
      const previous=root.querySelector('.quest-notices'),scrollTop=previous?.scrollTop||0,scrollLeft=previous?.scrollLeft||0;
      const active=document.activeElement,focusKey=['entry','kind','version','action','edition'].find(k=>active?.hasAttribute('data-'+k));
      const focusValue=focusKey?active.getAttribute('data-'+focusKey):null;
      const comparison=pair(),entries=visible();
      const selected=entries.find(x=>x.id===state.id)||entries[0];state.id=selected?.id;
      const art=selected?icons.get(selected.icon):icons.get('mq_readme');
      root.innerHTML=editionPicker()+definitions(comparison.entries)+`<div class="quest-shell"><header class="quest-banner"><div class="quest-sign"><span>THE CORPSE GARDEN</span><h1 id="page-title" tabindex="-1">${h(preset.name)}</h1><p>CHANGE JOURNAL</p></div><a href="#/plant/${h(preset.id)}">Back to the greenhouse</a></header><div class="quest-controls"><div class="quest-versions">${['from','to'].map((side,i)=>`${i?'<button data-action="swap" aria-label="Swap versions">SWAP</button>':''}<label>${i?'TO':'FROM'}<select data-version="${side}">${availableVersions().map(v=>`<option value="${v.id}" ${state[side]===v.id?'selected':''}>${h(label(v.id))}</option>`).join('')}</select></label>`).join('')}</div><dl class="quest-stats"><div><dt>Prompt blocks</dt><dd>${comparison.before.prompts} : ${comparison.after.prompts}</dd></div><div><dt>Display rules</dt><dd>${comparison.before.regex} : ${comparison.after.regex}</dd></div><div><dt>Reader notes</dt><dd>${comparison.entries.length}</dd></div></dl></div><p class="quest-context">Choose the editions you are moving between. These handwritten notes explain the changes; exact source is optional.${versions.get(state.to).status==='Unpublished local update'||versions.get(state.from).status==='Unpublished local update'?' This is an unreleased preview; the greenhouse download remains the published edition.':''}</p><div class="quest-layout"><aside class="quest-notice-board" aria-label="Change notices"><div class="quest-ribbon">${icon('mq_readme')}<strong>QUEST NOTICES</strong><span>${entries.length}</span></div><p class="quest-notice-help">Systems cover whole features. Prompt edits name the individual instruction block that changed.</p><nav class="quest-categories" aria-label="Change categories">${kinds.map(([id,title])=>`<button data-kind="${id}" aria-pressed="${state.kind===id}">${title}<span>${comparison.entries.filter(x=>matchesKind(x,id)).length}</span></button>`).join('')}</nav><div class="quest-notices">${entries.map((entry,i)=>{const a=icons.get(entry.icon);return `<button class="quest-notice tone-${a.tone}${a.tier==='D'?' system-notice':''}" data-entry="${entry.id}" data-change="${entry.type}" aria-pressed="${entry.id===state.id}"><span class="quest-pin" aria-hidden="true"></span><span class="quest-notice-top"><span>${h(scopeLabel[entry.scope])}</span><span>${String(i+1).padStart(2,'0')}</span></span><span class="quest-notice-art">${icon(entry.icon)}</span><span class="quest-notice-source">${entry.scope==='prompt'?h(entry.sources.map(x=>x.name).join(', ')):''}</span><span class="quest-notice-name">${h(entry.title)}</span><span class="quest-notice-bottom"><span>${entry.type==='removed'?'−':entry.type==='added'?'+':'±'} ${entry.type==='edited'?'UPDATED':entry.type.toUpperCase()}</span><span>Read</span></span></button>`;}).join('')||'<p class="quest-empty">No changes in this category.</p>'}</div></aside><article class="quest-detail" aria-label="Selected change">${selected?`<div class="quest-selected tone-${art.tone}${art.tier==='D'?' system-quest':''}" data-change="${selected.type}"><div class="quest-selected-art">${icon(selected.icon)}</div><div><p>${h(scopeLabel[selected.scope])} / ${selected.type==='edited'?'UPDATED':selected.type.toUpperCase()}</p><h2>${h(selected.title)}</h2><span>Note ${entries.indexOf(selected)+1} of ${entries.length}</span></div></div>${sourceLabel(selected)}${sides(selected)}<div class="quest-pagination"><button data-action="previous" ${entries.indexOf(selected)===0?'disabled':''}>PREVIOUS</button><span>${entries.indexOf(selected)+1} / ${entries.length}</span><button data-action="next" ${entries.indexOf(selected)===entries.length-1?'disabled':''}>NEXT</button></div><details class="quest-technical"><summary>View exact source changes</summary><div class="quest-technical-content" role="status">Open to load the technical comparison.</div></details>`:`<div class="quest-empty"><h2>${comparison.entries.length?'No changes match this filter.':'No differences.'}</h2><p>${comparison.entries.length?'Choose All Changes to see this comparison.':'Choose another release, or choose All editions to compare ST and RC.'}</p></div>`}</article></div><footer class="quest-footer"><span>${comparison.entries.length} reader notes cover ${comparison.sourceChanges} source changes.</span><span>− Before / + After</span></footer></div>`;
      const list=root.querySelector('.quest-notices');list.scrollTop=resetScroll?0:scrollTop;list.scrollLeft=resetScroll?0:scrollLeft;
      if(focusKey)root.querySelector(focusKey==='edition'?'[data-edition]':`[data-${focusKey}="${CSS.escape(focusValue)}"]`)?.focus({preventScroll:true});
    }
    root.addEventListener('click',event=>{
      const entry=event.target.closest('[data-entry]'),kind=event.target.closest('[data-kind]'),action=event.target.closest('[data-action]');
      if(entry)state.id=entry.dataset.entry;
      else if(kind){state.kind=kind.dataset.kind;state.id=undefined;}
      else if(action){
        if(action.dataset.action==='swap')[state.from,state.to]=[state.to,state.from];
        else{const entries=visible(),index=entries.findIndex(x=>x.id===state.id);state.id=entries[index+(action.dataset.action==='next'?1:-1)]?.id;}
      }else return;
      render(Boolean(kind)||action?.dataset.action==='swap');
    },{signal});
    root.addEventListener('change',event=>{
      if(event.target.matches('[data-edition]')){state.edition=event.target.value;const available=availableVersions();if(available.length){state.from=(available.at(-2)||available[0]).id;state.to=available.at(-1).id;}state.id=undefined;render(true);return;}
      if(!event.target.matches('[data-version]'))return;
      state[event.target.dataset.version]=event.target.value;state.id=undefined;render(true);
    },{signal});
    root.addEventListener('toggle',async event=>{
      const details=event.target;if(!details.matches('.quest-technical')||!details.open||details.dataset.loaded)return;
      const comparison=pair(),note=state.id,target=details.querySelector('.quest-technical-content');
      target.textContent='Loading exact source changes...';
      try{
        if(!technical.has(comparison.sourceUrl))technical.set(comparison.sourceUrl,decodeTechnical(await readJson(comparison.sourceUrl,signal),comparison.entries));
        if(signal.aborted||!details.isConnected)return;
        target.removeAttribute('role');target.innerHTML=technical.get(comparison.sourceUrl)[note].map(record=>`<section><h3>${h(record.id)}</h3>${record.fields.map(field=>`<h4>${h(field.key)}</h4>${sides(null,field)}`).join('')}</section>`).join('');details.dataset.loaded='true';
      }catch(error){if(!signal.aborted&&details.isConnected)target.textContent='The source comparison could not load. Close and reopen to retry.';}
    },{signal,capture:true});
    const restoreFocus=root.contains(document.activeElement);render();if(restoreFocus)root.querySelector('#page-title')?.focus({preventScroll:true});
  }catch(error){
    if(signal.aborted)return;
    root.innerHTML=`<h1 id="page-title" tabindex="-1">The quest board could not load.</h1><p>Refresh to try again, or return to the <a href="#/plant/${h(preset.id)}">greenhouse</a>.</p>`;
  }
}
