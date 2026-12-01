import { readFile, writeFile, cp, mkdir, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import definitions from '../content/presets.mjs';
import { derivePreset } from './catalogue.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = path.resolve(root, 'dist');
const entries = await Promise.all(
  definitions.map(async (meta) => {
    const [preset, regex] = await Promise.all([
      readFile(path.join(root, meta.source)),
      readFile(path.join(root, meta.regexSource)),
    ]);
    return { meta, preset, regex, ...derivePreset(meta, preset, regex) };
  }),
);
if (
  output !== path.join(root, 'dist') ||
  path.dirname(output) !== path.resolve(root)
)
  throw Error('Unsafe build output path');
await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
await cp(path.join(root, 'site'), output, { recursive: true });
for (const dir of ['data', 'downloads', 'gallery'])
  await mkdir(path.join(output, dir), { recursive: true });
for (const { meta, preset, regex, entry, prompts, displayPreviews } of entries) {
  await writeFile(path.join(output, entry.downloads.preset.url), preset);
  await writeFile(path.join(output, entry.downloads.regex.url), regex);
  await writeFile(path.join(output, entry.sourceUrl), JSON.stringify(prompts));
  for (const preview of displayPreviews) {
    const destination = path.join(output, preview.url);
    await mkdir(path.dirname(destination), { recursive: true });
    await writeFile(destination, preview.html);
  }
  for (const [file] of meta.gallery) {
    const destination = path.join(output, 'gallery', meta.id, file);
    await mkdir(path.dirname(destination), { recursive: true });
    await cp(path.join(root, 'Egregore', 'gallery', file), destination);
  }
}
await writeFile(
  path.join(output, 'data/catalogue.json'),
  JSON.stringify(entries.map((e) => e.entry)),
);
await writeFile(path.join(output, '.nojekyll'), '');
console.log(
  `Built ${entries.length} preset page(s) in dist/. Source downloads copied without modification.`,
);
