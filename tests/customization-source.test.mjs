import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import definitions from "../content/presets.mjs";
import { derivePreset } from "../scripts/catalogue.mjs";
import { loadCustomization } from "../site/js/features/customization-source.js";
import { resolvedPreview } from "../site/js/components/resolved-preview.js";

async function fixture() {
  const bytes = await readFile(new URL("../" + definitions[0].source, import.meta.url));
  const regex = await readFile(new URL("../" + definitions[0].regexSource, import.meta.url));
  const { entry, prompts } = derivePreset(definitions[0], bytes, regex);
  return { entry, bytes, metadata: JSON.stringify(prompts) };
}

test("preview and setup share one verified model and retain edits", async t => {
  const { entry, bytes, metadata } = await fixture();
  let calls = 0;
  t.mock.method(globalThis, "fetch", async url => {
    calls++;
    return new Response(url === entry.sourceUrl ? metadata : bytes);
  });
  const state = {}, signal = new AbortController().signal;
  const [preview, setup] = await Promise.all([
    loadCustomization(entry, state, signal), loadCustomization(entry, state, signal),
  ]);
  assert.equal(preview, setup);
  assert.equal(calls, 2);
  setup.set("genre_cozy", true);
  assert.equal((await loadCustomization(entry, state, signal)).selected("genre_cozy"), true);
  assert.equal(calls, 2);
});

test("an abandoned load cannot overwrite the next page's selections", async t => {
  const { entry, bytes, metadata } = await fixture();
  let release;
  const gate = new Promise(resolve => { release = resolve; });
  let calls = 0;
  t.mock.method(globalThis, "fetch", async url => {
    if (++calls <= 2) await gate;
    return new Response(url === entry.sourceUrl ? metadata : bytes);
  });
  const state = {}, old = new AbortController();
  const abandoned = loadCustomization(entry, state, old.signal);
  old.abort();
  const rejected = assert.rejects(abandoned, { name: "AbortError" });
  const fresh = await loadCustomization(entry, state, new AbortController().signal);
  fresh.set("genre_cozy", true);
  release();
  await rejected;
  assert.equal(state.model, fresh);
  assert.equal(state.model.selected("genre_cozy"), true);
});

test("formatted preview preserves sections and escapes source markup in prose and profile cards", () => {
  const html = resolvedPreview([
    { id: "mq_board_resolver", section: "The Board", name: "Board", text: "<board>Profile columns: name | appetite | paranoia | fixation | aversion | temperament | blind spot.\nThe Patient | <img src=x onerror=bad()> | b | c | d | e | f\n</board>" },
    { id: "psd_test", section: "Writing", name: "<script>bad()</script>", text: "First paragraph.\n\nSecond paragraph." },
  ]);
  assert.match(html, /<h4>The Board<\/h4>/);
  assert.match(html, /<h4>Writing<\/h4>/);
  assert.match(html, /class="board-profile"/);
  assert.match(html, /<dt>appetite<\/dt>/);
  assert.match(html, /&lt;img/);
  assert.match(html, /&lt;script/);
  assert.ok(!html.includes("<img"));
  assert.ok(!html.includes("<script"));
  assert.match(html, /<p>First paragraph\.<\/p><p>Second paragraph\.<\/p>/);
});
