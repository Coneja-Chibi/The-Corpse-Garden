import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import definitions from '../content/presets.mjs';
import { derivePreset } from '../scripts/catalogue.mjs';
import { toggleMind, restoreMinds } from '../site/js/domain/board.js';
import { parseRoute } from '../site/js/domain/router.js';
import { escapeHtml } from '../site/js/domain/html.js';
import { createHash } from 'node:crypto';

test('the actual preset derives Board options and original file integrity', async () => {
  const meta = definitions[0];
  const [preset, regex] = await Promise.all([
    readFile(new URL('../' + meta.source, import.meta.url)),
    readFile(new URL('../' + meta.regexSource, import.meta.url)),
  ]);
  const { entry, prompts } = derivePreset(meta, preset, regex);
  const metadataHash = createHash('sha256').update(JSON.stringify(prompts)).digest('hex');
  assert.equal(entry.sourceUrl, `data/${meta.id}-prompts-${metadataHash}.json`);
  assert.equal(entry.promptCount, JSON.parse(preset).prompts.length);
  assert.equal(entry.regexCount, JSON.parse(regex).length);
  assert.equal(entry.downloads.preset.bytes, preset.length);
  assert.match(entry.downloads.preset.sha256, /^[a-f0-9]{64}$/);
  assert.equal(entry.personalities.length, 12);
  assert.equal(
    prompts.find((p) => p.id === 'mq_board_patient').content,
    JSON.parse(preset).prompts.find((p) => p.identifier === 'mq_board_patient')
      .content,
  );
});
test('malformed source and unsafe slugs fail before building', () => {
  assert.throws(
    () =>
      derivePreset(
        { ...definitions[0], id: '../escape' },
        Buffer.from('{}'),
        Buffer.from('[]'),
      ),
    /slug/,
  );
  assert.throws(
    () => derivePreset(definitions[0], Buffer.from('{}'), Buffer.from('[]')),
    /Invalid/,
  );
});
test('a fourth or unknown mind cannot enter a preview; removals remain possible', () => {
  const allowed = ['a', 'b', 'c', 'd'];
  assert.deepEqual(toggleMind(['a', 'b', 'c'], 'd', allowed).minds, [
    'a',
    'b',
    'c',
  ]);
  assert.deepEqual(toggleMind(['a', 'b'], 'unknown', allowed).minds, [
    'a',
    'b',
  ]);
  assert.deepEqual(toggleMind(['a', 'b', 'c'], 'b', allowed).minds, ['a', 'c']);
  assert.deepEqual(restoreMinds(['a', 'a'], allowed, ['c']), ['c']);
});
test('routes cannot fetch arbitrary slugs or traverse outside the catalogue', () => {
  assert.deepEqual(parseRoute('#/plant/egregore', ['egregore']), {
    type: 'plant',
    id: 'egregore',
  });
  assert.deepEqual(parseRoute('#/plant/../../secrets', ['egregore']), {
    type: 'missing',
  });
  assert.deepEqual(parseRoute('#/plant/unknown', ['egregore']), {
    type: 'missing',
  });
  assert.deepEqual(parseRoute('', ['egregore']), { type: 'garden' });
});
test('executable-looking source remains text in HTML', () => {
  assert.equal(
    escapeHtml('<script>"x" & \'y\'</script>'),
    '&lt;script&gt;&quot;x&quot; &amp; &#39;y&#39;&lt;/script&gt;',
  );
});
