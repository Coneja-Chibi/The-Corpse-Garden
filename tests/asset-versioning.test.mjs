import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, readFile, rm } from 'node:fs/promises';
import path from 'node:path';
import { tmpdir } from 'node:os';
import { versionAssets } from '../scripts/version-assets.mjs';

test('changed data invalidates the entry page, every imported module and runtime data requests',async()=>{
  const root=await mkdtemp(path.join(tmpdir(),'garden-assets-'));
  try{
    async function fixture(name,value){
      const dir=path.join(root,name);
      for(const folder of ['js','styles','data'])await mkdir(path.join(dir,folder),{recursive:true});
      await writeFile(path.join(dir,'index.html'),'<link href="styles/main.css" rel="stylesheet"><script type="module" src="js/app.js"></script>');
      await writeFile(path.join(dir,'js/app.js'),"import { value } from './child.js';\nimport './side-effect.js';\nconsole.log(value);");
      await writeFile(path.join(dir,'js/child.js'),'export const value=1;');
      await writeFile(path.join(dir,'js/side-effect.js'),'export {};');
      await writeFile(path.join(dir,'styles/main.css'),'body{color:brown}');
      await writeFile(path.join(dir,'data/value.json'),JSON.stringify(value));
      return {dir,version:await versionAssets(dir)};
    }
    const a=await fixture('a',23),same=await fixture('same',23),b=await fixture('b',24);
    assert.equal(a.version,same.version);assert.notEqual(a.version,b.version);
    for(const {dir,version} of [a,b]){
      const html=await readFile(path.join(dir,'index.html'),'utf8');
      assert.ok(html.includes(`js/app.js?v=${version}`));
      assert.ok(html.includes(`styles/main.css?v=${version}`));
      const js=await readFile(path.join(dir,'js/app.js'),'utf8');
      assert.ok(js.includes(`./child.js?v=${version}`));
      assert.ok(js.includes(`./side-effect.js?v=${version}`));
      assert.equal(await readFile(path.join(dir,'data/value.json'),'utf8'),dir===a.dir?'23':'24');
    }
    const {assetUrl}=await import('../site/js/asset-url.js?v=fixture-version');
    assert.equal(assetUrl('data/changelog/egregore.json'),'data/changelog/egregore.json?v=fixture-version');
    assert.equal(assetUrl('data/source.json?mode=original'),'data/source.json?mode=original&v=fixture-version');
  }finally{
    assert.equal(path.dirname(root),path.resolve(tmpdir()));
    assert.match(path.basename(root),/^garden-assets-/);
    await rm(root,{recursive:true,force:true});
  }
});
