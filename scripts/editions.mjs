import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { frontends } from '../site/js/domain/frontends.js';

const fileInfo=(url,bytes)=>({url,bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')});
async function readEditionSource(root,file){
  const resolved=path.resolve(root,file);
  if(!resolved.startsWith(path.resolve(root)+path.sep))throw Error('Invalid edition source path');
  const bytes=await readFile(resolved);
  if(bytes.length>2*1024*1024)throw Error('Edition source exceeds supported size');
  return bytes;
}
export async function buildEditions(root,output,meta,entry,preset,regex){
  if(!frontends.some(x=>x.id===entry.edition))throw Error('Unknown primary edition');
  const sources=[{id:entry.edition,preset,regex}];
  if(meta.quickRepliesSource){
    const bytes=await readEditionSource(root,meta.quickRepliesSource);
    const set=JSON.parse(bytes.toString('utf8'));
    if(typeof set.name!=='string'||!Number.isInteger(set.version)||!Array.isArray(set.qrList)||!set.qrList.length||
      set.qrList.some(q=>typeof q.label!=='string'||typeof q.message!=='string'))throw Error('Invalid Quick Reply set');
    const bundled=JSON.parse(preset.toString('utf8')).extensions?.regex_scripts;
    if(JSON.stringify(bundled)!==JSON.stringify(JSON.parse(regex.toString('utf8'))))throw Error('Bundled regex must match the standalone download');
    entry.downloads.quickReplies=fileInfo(`downloads/${meta.id}-${entry.edition}-quick-replies.json`,bytes);
    await writeFile(path.join(output,entry.downloads.quickReplies.url),bytes);
  }
  const editions=[{id:entry.edition,plot:entry.plot,description:meta.editionDescription,guideUrl:meta.guideUrl,downloads:entry.downloads,promptCount:entry.promptCount,regexCount:entry.regexCount}];
  for(const edition of meta.additionalEditions||[]){
    if(!frontends.some(x=>x.id===edition.id)||sources.some(x=>x.id===edition.id))throw Error('Unknown or repeated edition');
    const buffers=await Promise.all([edition.source,edition.regexSource].map(file=>readEditionSource(root,file)));
    const [p,r]=buffers.map(bytes=>JSON.parse(bytes.toString('utf8')));
    if(!Array.isArray(p.prompts)||!Array.isArray(p.prompt_order)||!Array.isArray(r)||p.prompts.length>2000||r.length>2000)throw Error('Invalid edition source');
    const downloads={preset:fileInfo(`downloads/${meta.id}-${edition.id}.json`,buffers[0]),regex:fileInfo(`downloads/${meta.id}-${edition.id}-regex.json`,buffers[1])};
    await Promise.all([writeFile(path.join(output,downloads.preset.url),buffers[0]),writeFile(path.join(output,downloads.regex.url),buffers[1])]);
    editions.push({id:edition.id,plot:edition.plot,ingredients:edition.ingredients,description:edition.description,guideUrl:edition.guideUrl,downloads,promptCount:p.prompts.length,regexCount:r.length});
    sources.push({id:edition.id,preset:buffers[0],regex:buffers[1]});
  }
  entry.editions=editions;
  return sources;
}
