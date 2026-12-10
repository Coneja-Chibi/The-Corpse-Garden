import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, mkdtemp, mkdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import definitions from '../content/presets.mjs';
import { buildEditions } from '../scripts/editions.mjs';
import { downloads } from '../site/js/components/packet.js';
import { canonical } from '../site/js/domain/version-diff.js';

test('ST and enhanced RC keep independent byte-identical downloads and metadata',async()=>{
  const root=fileURLToPath(new URL('../',import.meta.url)),meta=definitions[0];
  const output=await mkdtemp(path.join(tmpdir(),'egregore-editions-'));
  const [preset,regex,quickReplies,rcPreset,rcRegex]=await Promise.all([meta.source,meta.regexSource,meta.quickRepliesSource,meta.additionalEditions[0].source,meta.additionalEditions[0].regexSource].map(file=>readFile(path.join(root,file))));
  const entry={name:meta.name,plot:meta.plot,edition:'st',promptCount:149,regexCount:475,downloads:{preset:{url:'downloads/egregore.json',bytes:preset.length},regex:{url:'downloads/egregore-regex.json',bytes:regex.length}}};
  try{
    await mkdir(path.join(output,'downloads'));
    const sources=await buildEditions(root,output,meta,entry,preset,regex);
    assert.deepEqual(sources.map(x=>x.id),['st','rc']);
    const rc=entry.editions.find(x=>x.id==='rc');
    assert.equal(rc.promptCount,149);assert.equal(rc.regexCount,493);
    assert.equal(entry.editions.find(x=>x.id==='st').downloads,entry.downloads);
    for(const [kind,bytes] of [['preset',rcPreset],['regex',rcRegex]]){
      assert.deepEqual(await readFile(path.join(output,rc.downloads[kind].url)),bytes);
      assert.equal(rc.downloads[kind].sha256,createHash('sha256').update(bytes).digest('hex'));
    }
    assert.equal(rc.plot,meta.plot);
    const qr=entry.downloads.quickReplies;
    assert.deepEqual(await readFile(path.join(output,qr.url)),quickReplies);
    assert.equal(qr.sha256,createHash('sha256').update(quickReplies).digest('hex'));
    assert.equal(rc.downloads.quickReplies,undefined);
    assert.deepEqual(JSON.parse(preset).extensions.regex_scripts,JSON.parse(regex));
    assert.equal(JSON.parse(quickReplies).name,'Egregore Plot 2 ST Deltas');
    assert.notDeepEqual(rcPreset,preset);assert.notDeepEqual(rcRegex,regex);
    const html=downloads(entry,{customize:true});
    const publicName=`${meta.name} - Plot ${meta.plot}`;
    assert.equal(JSON.parse(preset).name,publicName);
    assert.equal(JSON.parse(rcPreset).name,`${meta.name} - Plot ${rc.plot}`);
    assert.ok(html.includes(`download="${meta.name} - Plot ${rc.plot} - RC.json"`));
    assert.ok(html.includes(`download="${publicName} - ST.json"`));
    assert.match(html,/ST Quick Replies/);
    assert.match(html,/Customize ST packet/);assert.match(html,/Download RC preset/);assert.match(html,/RC display regex/);
    assert.doesNotMatch(html,/edition-download pending/);
    assert.notEqual(rc.downloads.preset.url,entry.downloads.preset.url);
  }finally{
    assert.equal(path.dirname(output),path.resolve(tmpdir()));
    assert.match(path.basename(output),/^egregore-editions-/);
    await rm(output,{recursive:true,force:true});
  }
});

test('the RC source retains saved memory and adds claims, guarded matching and Pushback',async()=>{
  const root=fileURLToPath(new URL('../',import.meta.url));
  const [{preset,regex},previous]=await Promise.all(['content/changelog/plot-1-6.json','content/changelog/plot-1-5.json'].map(async file=>JSON.parse(await readFile(path.join(root,file),'utf8'))));
  const captures=regex.filter(x=>x.rolecall?.capture);
  assert.deepEqual(captures.map(x=>[x.rolecall.capture.variable,x.rolecall.capture.operation]),[['egregore','merge'],['egregore','patch'],['egregore_claims','merge']]);
  for(const rule of captures.slice(0,2)){assert.equal(rule.rolecall.capture.snapshot,true);assert.equal(rule.rolecall.capture.mode,'json');assert.equal(rule.rolecall.capture.identity,'id');}
  let guarded=0;
  for(const old of previous.regex){
    const next=regex.find(x=>x.id===old.id);assert.ok(next);
    assert.equal(canonical({...next,findRegex:old.findRegex}),canonical(old));
    if(next.findRegex!==old.findRegex){assert.ok(next.findRegex.endsWith(old.findRegex.slice(1)));assert.ok(next.findRegex.startsWith('/(?='));guarded++;}
  }
  assert.equal(guarded,181);
  const order=preset.prompt_order.find(x=>x.character_id===100001).order;
  assert.equal(order[order.findIndex(x=>x.identifier==='egregore_rc_memory')+1].identifier,'mq_cot');
  assert.equal(order.find(x=>x.identifier==='psd_pushback').enabled,true);
  const memory=preset.prompts.find(x=>x.identifier==='egregore_rc_memory').content;
  assert.match(memory,/state.get::egregore.knowledge/);assert.match(memory,/getvar::egregore_claims/);
  assert.match(preset.prompts.find(x=>x.identifier==='mq_cot').content,/previous_truths/);
  const layout=JSON.parse(preset.macros_layout);
  assert.deepEqual(layout.sections.map(x=>x.title),['Knowledge','People','Attention','Voices','Beliefs','Open threads','Events & Claims']);
  assert.equal(layout.sections.at(-1).binding.variable,'egregore_claims');
  const edited=new Set(['mq_var_cleanup','psd_metagaming','psd_cognitive_limits','mq_exquisite_corpse','egregore_rc_memory','mq_cot']);
  for(const prompt of previous.preset.prompts)if(!edited.has(prompt.identifier))assert.equal(canonical(preset.prompts.find(x=>x.identifier===prompt.identifier)),canonical(prompt));
});

test('the cognition release preserves prior rules and separates current thinking from held records',async()=>{
  const root=fileURLToPath(new URL('../',import.meta.url));
  const [{preset,regex},previous]=await Promise.all(['content/changelog/plot-1-7.json','content/changelog/plot-1-6.json'].map(async file=>JSON.parse(await readFile(path.join(root,file),'utf8'))));
  const added=regex.filter(rule=>!previous.regex.some(old=>old.id===rule.id));
  assert.equal(added.length,1);
  assert.equal(added[0].id,'a790bc3c-9cd8-5caa-ae10-0ec090cc790f');
  assert.equal(added[0].disabled,false);assert.equal(added[0].markdownOnly,true);assert.equal(added[0].promptOnly,false);
  assert.equal(canonical(regex.filter(rule=>rule.id!==added[0].id)),canonical(previous.regex));
  const memory=preset.prompts.find(x=>x.identifier==='egregore_rc_memory').content;
  assert.match(memory,/cognition_current_for_cleanup/);
  const assembler=preset.prompts.find(x=>x.identifier==='mq_cot').content;
  assert.match(assembler,/COMPLETE current map/);assert.match(assembler,/supersedes/);
  const beliefs=JSON.parse(preset.macros_layout).sections.find(x=>x.id==='cognition');
  assert.equal(beliefs.schema.properties._current.title,'Current thinking');
  assert.equal(beliefs.schema.properties._history.title,'Held assumptions by character');
  assert.ok(beliefs.schema.additionalProperties);
  for(const old of previous.preset.prompts)if(!['egregore_rc_memory','mq_cot'].includes(old.identifier))assert.equal(canonical(preset.prompts.find(x=>x.identifier===old.identifier)),canonical(old));
});
