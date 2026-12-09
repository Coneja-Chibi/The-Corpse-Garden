import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { frontends } from '../site/js/domain/frontends.js';

const fileInfo=(url,bytes)=>({url,bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')});
export async function buildEditions(root,output,meta,entry,preset,regex){
  if(!frontends.some(x=>x.id===entry.edition))throw Error('Unknown primary edition');
  const sources=[{id:entry.edition,preset,regex}];
  const editions=[{id:entry.edition,description:meta.editionDescription,downloads:entry.downloads,promptCount:entry.promptCount,regexCount:entry.regexCount}];
  for(const edition of meta.additionalEditions||[]){
    if(!frontends.some(x=>x.id===edition.id)||sources.some(x=>x.id===edition.id))throw Error('Unknown or repeated edition');
    const buffers=await Promise.all([edition.source,edition.regexSource].map(async file=>{
      const resolved=path.resolve(root,file);
      if(!resolved.startsWith(path.resolve(root)+path.sep))throw Error('Invalid edition source path');
      const bytes=await readFile(resolved);
      if(bytes.length>2*1024*1024)throw Error('Edition source exceeds supported size');
      return bytes;
    }));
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
