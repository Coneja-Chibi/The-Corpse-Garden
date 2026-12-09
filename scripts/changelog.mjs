import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import notes from '../content/changelog/notes.mjs';
import { bindNotes, compareForReaders } from '../site/js/domain/changelog.js';
import { canonical } from '../site/js/domain/version-diff.js';
import { MAX_CHANGELOG_BYTES, MAX_TECHNICAL_BYTES } from '../site/js/domain/changelog-data.js';

export async function loadChangelog(root) {
  const source = path.join(root,'content/changelog');
  const read = async file => JSON.parse(await readFile(path.join(source,file),'utf8'));
  const [metadata, artwork] = await Promise.all([read('versions.json'),read('artwork.json')]);
  const versions = await Promise.all(metadata.map(async meta => {
    if(meta.file)return {...meta,...await read(meta.file)};
    const [preset,regex]=await Promise.all([meta.presetSource,meta.regexSource].map(async file=>JSON.parse(await readFile(path.join(root,file),'utf8'))));
    return {...meta,preset,regex};
  }));
  for (const v of versions) if (!Array.isArray(v.preset?.prompts) || !Array.isArray(v.preset.prompt_order) || !Array.isArray(v.regex)) throw Error('Invalid changelog source '+v.id);
  const bound = bindNotes(notes(versions), artwork, versions);
  return {versions,artwork,notes:bound};
}

export async function buildChangelog(root, output, editionSources) {
  const {versions, artwork, notes} = await loadChangelog(root);
  for(const source of editionSources){
    const current=versions.findLast(v=>v.edition===source.id);
    if(!current||canonical(current.preset)!==canonical(JSON.parse(source.preset.toString('utf8')))||canonical(current.regex)!==canonical(JSON.parse(source.regex.toString('utf8'))))throw Error('Changelog history does not match the '+source.id+' download. Add its version and reader notes.');
  }
  const images=new Map();
  for (const icon of artwork.icons) {
    if (!/^assets\/changelog\/(small|system)-\d{2}\.png$/.test(icon.path)) throw Error('Invalid artwork path');
    if(!images.has(icon.path)){
      const bytes=await readFile(path.join(root,'site',icon.path));
      if(createHash('sha256').update(bytes).digest('hex')!==artwork.sheetHashes[path.basename(icon.path)])throw Error('Approved artwork changed: '+icon.path);
      images.set(icon.path,bytes);
    }
    const png=images.get(icon.path),c=icon.cell;
    if (png.toString('hex',0,8)!=='89504e470d0a1a0a' || png.readUInt32BE(16)!==icon.width || png.readUInt32BE(20)!==icon.height || c.x<0 || c.y<0 || c.width<=0 || c.height<=0 || c.x+c.width>icon.width || c.y+c.height>icon.height) throw Error('Invalid artwork frame '+icon.id);
  }
  const directory = path.join(output,'data/changelog');
  await mkdir(directory,{recursive:true});
  const comparisons=[];
  for (let i=0;i<versions.length;i++) for(let j=0;j<versions.length;j++) {
    const {summary,technical}=compareForReaders(versions,i,j,notes);
    const sourceUrl=`data/changelog/${summary.from}-${summary.to}.json`;
    const sourceJson=JSON.stringify(technical);
    if(Buffer.byteLength(sourceJson)>MAX_TECHNICAL_BYTES)throw Error('Technical comparison exceeds its size budget');
    await writeFile(path.join(output,sourceUrl),sourceJson);
    comparisons.push({...summary,sourceUrl});
  }
  const data={schemaVersion:2,versions:versions.map(({id,label,date,status,url,edition})=>({id,label,date,status,url,edition})),comparisons,artwork:artwork.icons};
  const json=JSON.stringify(data);
  if(Buffer.byteLength(json)>MAX_CHANGELOG_BYTES)throw Error('Changelog summary exceeds its size budget');
  await writeFile(path.join(directory,'egregore.json'),json);
  console.log(`Built ${notes.length} handwritten changelog notes across ${comparisons.length} version comparisons.`);
}
