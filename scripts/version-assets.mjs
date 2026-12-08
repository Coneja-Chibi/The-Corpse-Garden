import { readdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';

export async function versionAssets(output){
  async function files(directory){
    const entries=await readdir(directory,{withFileTypes:true});
    return (await Promise.all(entries.map(entry=>entry.isDirectory()?files(path.join(directory,entry.name)):[path.join(directory,entry.name)]))).flat();
  }
  const sources=(await files(output)).filter(file=>/\.(js|css|json|html)$/.test(file)).sort();
  const hash=createHash('sha256');
  for(const file of sources){hash.update(path.relative(output,file).replaceAll(path.sep,'/'));hash.update('\0');hash.update(await readFile(file));hash.update('\0');}
  const version=hash.digest('hex').slice(0,16);
  for(const file of sources){
    if(!/\.(js|html)$/.test(file))continue;
    const source=await readFile(file,'utf8');
    const stamped=file.endsWith('.js')
      ?source.replace(/\b(from\s*|import\s*)(['"])(\.{1,2}\/[^'"\s]+\.js)\2/g,(_,prefix,quote,url)=>`${prefix}${quote}${url}?v=${version}${quote}`)
      :source.replace(/\b(href|src)=(['"])((?:(?:styles|js)\/[^'"\s]+\.(?:css|js)|downloads\/[^'"\s]+\.json))\2/g,(_,attribute,quote,url)=>`${attribute}=${quote}${url}?v=${version}${quote}`);
    if(stamped!==source)await writeFile(file,stamped);
  }
  return version;
}
