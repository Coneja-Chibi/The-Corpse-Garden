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
  const [preset,regex,rcPreset,rcRegex]=await Promise.all([meta.source,meta.regexSource,meta.additionalEditions[0].source,meta.additionalEditions[0].regexSource].map(file=>readFile(path.join(root,file))));
  const entry={edition:'st',promptCount:178,regexCount:206,downloads:{preset:{url:'downloads/egregore.json',bytes:preset.length},regex:{url:'downloads/egregore-regex.json',bytes:regex.length}}};
  try{
    await mkdir(path.join(output,'downloads'));
    const sources=await buildEditions(root,output,meta,entry,preset,regex);
    assert.deepEqual(sources.map(x=>x.id),['st','rc']);
    const rc=entry.editions.find(x=>x.id==='rc');
    assert.equal(rc.promptCount,160);assert.equal(rc.regexCount,209);
    assert.equal(entry.editions.find(x=>x.id==='st').downloads,entry.downloads);
    for(const [kind,bytes] of [['preset',rcPreset],['regex',rcRegex]]){
      assert.deepEqual(await readFile(path.join(output,rc.downloads[kind].url)),bytes);
      assert.equal(rc.downloads[kind].sha256,createHash('sha256').update(bytes).digest('hex'));
    }
    assert.notDeepEqual(rcPreset,preset);assert.notDeepEqual(rcRegex,regex);
    const html=downloads(entry,{customize:true});
    assert.match(html,/Customize ST packet/);assert.match(html,/Download RC preset/);assert.match(html,/RC display regex/);
    assert.doesNotMatch(html,/edition-download pending/);
    assert.notEqual(rc.downloads.preset.url,entry.downloads.preset.url);
  }finally{
    assert.equal(path.dirname(output),path.resolve(tmpdir()));
    assert.match(path.basename(output),/^egregore-editions-/);
    await rm(output,{recursive:true,force:true});
  }
});

test('the RC source contains the real capture, hydration, retrieval and schema layer',async()=>{
  const root=fileURLToPath(new URL('../',import.meta.url));
  const [preset,regex,previous]=await Promise.all(['editions/rc/preset.json','editions/rc/regex.json','content/changelog/dreamset-local.json'].map(async file=>JSON.parse(await readFile(path.join(root,file),'utf8'))));
  const captures=regex.filter(x=>x.rolecall?.capture);
  assert.deepEqual(captures.map(x=>x.rolecall.capture.operation),['merge','patch']);
  for(const rule of captures){assert.equal(rule.rolecall.capture.variable,'egregore');assert.equal(rule.rolecall.capture.snapshot,true);assert.equal(rule.rolecall.capture.mode,'json');assert.equal(rule.rolecall.capture.identity,'id');}
  assert.equal(canonical(regex.slice(6)),canonical(previous.regex));
  const order=preset.prompt_order.find(x=>x.character_id===100001).order;
  const memoryIndex=order.findIndex(x=>x.identifier==='egregore_rc_memory');
  assert.equal(order[memoryIndex+1].identifier,'mq_cot');assert.equal(order[memoryIndex].enabled,true);
  assert.match(preset.prompts.find(x=>x.identifier==='egregore_rc_memory').content,/state.get::egregore.knowledge/);
  assert.match(preset.prompts.find(x=>x.identifier==='mq_cot').content,/ONLY changed persistent fields/);
  const layout=JSON.parse(preset.macros_layout);
  assert.deepEqual(layout.sections.map(x=>x.title),['Knowledge','People','Attention','Voices','Beliefs','Open threads']);
  assert.ok(layout.sections.every(x=>x.binding.variable==='egregore'));
  for(const prompt of previous.preset.prompts)if(prompt.identifier!=='mq_cot')assert.equal(canonical(preset.prompts.find(x=>x.identifier===prompt.identifier)),canonical(prompt));
});
