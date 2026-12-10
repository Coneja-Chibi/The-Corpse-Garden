import test from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { readFile } from 'node:fs/promises';
import { loadChangelog } from '../scripts/changelog.mjs';
import { bindNotes, compareForReaders } from '../site/js/domain/changelog.js';
import { decodeChangelog, decodeTechnical, MAX_CHANGELOG_BYTES } from '../site/js/domain/changelog-data.js';
import { parseRoute } from '../site/js/domain/router.js';
import { downloads } from '../site/js/components/packet.js';
import { changeScopes } from '../site/js/domain/change-scopes.js';

const root=fileURLToPath(new URL('../',import.meta.url));
const source=await loadChangelog(root);
const compare=(i,j,notes=source.notes)=>compareForReaders(source.versions,i,j,notes);

test('all version pairs have human notes for every changed source, including reverse comparisons',()=>{
  for(let i=0;i<source.versions.length;i++)for(let j=0;j<source.versions.length;j++){
    const forward=compare(i,j),reverse=compare(j,i);
    assert.equal(forward.summary.sourceChanges,reverse.summary.sourceChanges);
    const scopes=forward.summary.entries.map(x=>changeScopes.findIndex(scope=>scope.id===x.scope));
    assert.deepEqual(scopes,[...scopes].sort((a,b)=>a-b));
    assert.ok(forward.summary.entries.every(x=>x.id!=='setting-name'));
    if(i===j){assert.equal(forward.summary.entries.length,0);continue;}
    for(const entry of forward.summary.entries){
      const inverted=reverse.summary.entries.find(x=>x.id===entry.id);
      assert.equal(entry.before,inverted.after);
      assert.equal(entry.after,inverted.before);
      assert.deepEqual(entry.sources.map(x=>x.id),forward.technical[entry.id].map(x=>x.id));
    }
    assert.equal(decodeTechnical(forward.technical,forward.summary.entries),forward.technical);
  }
  assert.equal(compare(3,4).summary.sourceChanges,94);
  assert.equal(compare(3,4).summary.entries.length,66);
  assert.equal(compare(4,5).summary.sourceChanges,11);
  assert.equal(compare(4,5).summary.entries.find(x=>x.id==='rc-remember-memory').icon,'display-recover-contained');
  const latest=compare(5,7).summary;
  assert.ok(latest.entries.some(x=>x.id==='mq_exquisite_corpse'));
  const knowledge=latest.entries.find(x=>x.id==='psd_metagaming');
  assert.equal(knowledge.scope,'prompt');
  assert.equal(knowledge.sources[0].name,'Information economy & metagaming');
  assert.match(knowledge.after,/Added a Pushback-only instruction/);
  assert.equal(latest.entries.find(x=>x.id==='rc-events-capture').scope,'system');
  assert.ok(latest.entries.some(x=>x.id==='rc-hide-null-rows'));
  assert.equal(source.versions[6].label,source.versions[7].label);
  const stUpdate=compare(3,6).summary;
  assert.deepEqual(stUpdate.entries,[]);
  assert.equal(stUpdate.sourceChanges,0);
  const cognition=compare(7,9).summary;
  assert.equal(cognition.sourceChanges,4);
  assert.deepEqual(cognition.entries.map(x=>x.id).sort(),['egregore_rc_memory','mq_cot','rc-current-cognition','rc-macros-layout']);
  assert.match(cognition.entries.find(x=>x.id==='mq_cot').after,/complete current-thinking roster/);
  assert.match(cognition.entries.find(x=>x.id==='rc-current-cognition').after,/Older replies/);
  assert.deepEqual(compare(6,8).summary.entries,[]);
  assert.equal(source.versions[8].label,source.versions[9].label);
  const index=id=>source.versions.findIndex(version=>version.id===id);
  const selective=compare(9,index('plot-2-0')).summary;
  const deltas=compare(index('plot-1-7-st'),index('plot-2-0-st')).summary;
  assert.deepEqual(deltas.after,{prompts:149,regex:475});
  assert.match(deltas.entries.find(x=>x.id==='st-memory-notices').after,/Edit notices/);
  assert.match(deltas.entries.find(x=>x.id==='egregore_rc_memory').after,/Quick Replies/);
  assert.deepEqual(selective.after,{prompts:149,regex:493});
  for(const id of ['mq_exquisite_corpse','psd_adaptive_direction','rc-collision-controls','psd_anticliche','psd_bonus','psd_meta_inverse_scaling']){
    assert.equal(selective.entries.find(entry=>entry.id===id)?.type,'removed');
  }
  assert.equal(selective.entries.find(entry=>entry.id==='psd_consequence_integrity')?.type,'added');
  assert.match(selective.entries.find(entry=>entry.id==='rc-macros-layout').after,/old variable/);
  assert.throws(()=>decodeTechnical({large:Array.from({length:257},()=>({id:'rule',fields:[]}))},[{id:'large'}]),/Invalid/);
});

test('the reader sees the purpose of the empty-assessment change and retained instructions',()=>{
  const {entries}=compare(3,4).summary;
  const empty=entries.find(x=>x.id==='display-empty');
  assert.match(empty.before,/empty companion record is hidden/);
  assert.match(empty.after,/egregore_assessment and assessment tags/);
  assert.doesNotMatch(empty.after,/\[\\s\\S\]|findRegex/);
  assert.match(entries.find(x=>x.id==='psd_emotional_intelligence').after,/retained and expanded inside Cognitive/);
  assert.match(entries.find(x=>x.id==='psd_speculative_senses').after,/no replacement switch/);
  assert.match(entries.find(x=>x.id==='display-prune-assessment').after,/prompt-only.*depth 40/);
  assert.match(entries.find(x=>x.id==='display-closing').after,/enabled by default/);
});

test('a change with no manual explanation fails instead of silently disappearing',()=>{
  assert.throws(()=>compare(3,4,source.notes.filter(x=>x.id!=='display-empty')),/Unexplained source change/);
  const net=compare(0,4).summary.entries;
  assert.equal(net.some(x=>x.id==='display-npc-cards'),false);
  assert.equal(compare(0,1).summary.entries.some(x=>x.id==='display-npc-cards'),true);
  assert.throws(()=>bindNotes(source.notes,source.artwork,[...source.versions,{...source.versions.at(-1),id:'new-rc-release',edition:'rc'}]),/Missing human explanation/);
});

test('the runtime decoder accepts actual legacy artwork IDs but rejects extra keys, missing pairs and unsafe paths',()=>{
  const comparisons=[];
  for(let i=0;i<source.versions.length;i++)for(let j=0;j<source.versions.length;j++){const {summary}=compare(i,j);comparisons.push({...summary,sourceUrl:`data/changelog/${summary.from}-${summary.to}.json`});}
  const data={schemaVersion:2,versions:source.versions.map(({id,label,date,status,url,edition})=>({id,label,date,status,url,edition})),comparisons,artwork:source.artwork.icons};
  assert.equal(decodeChangelog(data),data);
  assert.ok(Buffer.byteLength(JSON.stringify(data))<=MAX_CHANGELOG_BYTES);
  assert.equal(data.artwork.some(x=>x.id==='worldInfoBefore'),true);
  assert.throws(()=>decodeChangelog({...data,extra:true}),/Invalid/);
  assert.throws(()=>decodeChangelog({...data,comparisons:comparisons.slice(1)}),/Invalid/);
  const invalid=structuredClone(data);invalid.artwork[0].path='../secret.png';
  assert.throws(()=>decodeChangelog(invalid),/Invalid/);
  const badScope=structuredClone(data);badScope.comparisons.find(x=>x.entries.length).entries[0].scope='unknown';
  assert.throws(()=>decodeChangelog(badScope),/Invalid/);
});

test('the changelog route stays inside the known preset catalogue and has a greenhouse entry link',async()=>{
  assert.deepEqual(parseRoute('#/changes/egregore',['egregore']),{type:'changes',id:'egregore'});
  assert.deepEqual(parseRoute('#/changes/../../secret',['egregore']),{type:'missing'});
  assert.deepEqual(parseRoute('#/changes/unknown',['egregore']),{type:'missing'});
  const greenhouse=await readFile(new URL('../site/js/views/greenhouse.js',import.meta.url),'utf8');
  assert.match(greenhouse,/#\/changes\/\$\{h\(preset.id\)\}/);
});

test('frontend labels do not silently offer the ST files as an RC download',()=>{
  const preset={edition:'st',downloads:{preset:{url:'downloads/egregore.json',bytes:100},regex:{url:'downloads/egregore-regex.json',bytes:100}}};
  const html=downloads(preset);
  assert.match(html,/Download ST preset/);
  assert.match(html,/ST display regex/);
  assert.match(html,/RoleCall <span>RC<\/span>/);
  const pending=html.slice(html.indexOf('edition-download pending'));
  assert.doesNotMatch(pending,/href=|download>/);
  assert.throws(()=>downloads({...preset,edition:'unknown'}),/not configured/);
  assert.equal(source.versions.filter(x=>x.edition==='st').length,7);
  assert.equal(source.versions.at(-1).edition,'rc');
});
