import { readFile, writeFile, cp, mkdir, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import definitions from '../content/presets.mjs';
import { derivePreset } from './catalogue.mjs';
import { escapeHtml } from '../site/js/domain/html.js';
import { buildChangelog } from './changelog.mjs';
import { buildEditions } from './editions.mjs';
import { versionAssets } from './version-assets.mjs';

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
const pageTemplate = await readFile(path.join(root, 'site/index.html'), 'utf8');
const siteUrl = 'https://coneja-chibi.github.io/The-Corpse-Garden/';
for (const dir of ['data', 'downloads', 'gallery'])
  await mkdir(path.join(output, dir), { recursive: true });
for (const { meta, preset, regex, entry, prompts, displayPreviews } of entries) {
  const editionSources=await buildEditions(root,output,meta,entry,preset,regex);
  if(meta.changelogUrl)await buildChangelog(root,output,editionSources);
  if (meta.socialImage) {
    const pageUrl = `${siteUrl}${meta.id}.html`;
    const imageUrl = `${siteUrl}${meta.socialImage}`;
    const title = `${meta.name} | The Corpse Garden`;
    const description = `${meta.tagline} ${meta.description}`;
    const values = {
      'og:title': title, 'og:description': description,
      'og:url': pageUrl, 'og:image': imageUrl,
    };
    let page = pageTemplate.replace(/<meta\s+property="(og:[^"]+)"\s+content="[^"]*"\s*\/>/g,
      (tag, property) => values[property] === undefined ? tag
        : `<meta property="${property}" content="${escapeHtml(values[property])}" />`);
    page = page.replace(/<title>[^<]*<\/title>/, `<title>${escapeHtml(title)}</title>`)
      .replace(/(<meta\s+name="description"\s+content=")[^"]*/, `$1${escapeHtml(description)}`)
      .replace(/(<link\s+rel="canonical"\s+href=")[^"]*/, `$1${pageUrl}`)
      .replace('<body>', `<body data-entry-route="plant/${meta.id}">`)
      .replace('</head>', `<meta property="og:image:alt" content="${escapeHtml(meta.name)}: a three-eyed flower in a greenhouse at dusk" />\n<meta name="twitter:image" content="${imageUrl}" />\n</head>`);
    await writeFile(path.join(output, `${meta.id}.html`), page);
  }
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
await versionAssets(output);
console.log(
  `Built ${entries.length} preset page(s) in dist/. Source downloads copied without modification.`,
);
