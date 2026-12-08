import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import definitions from "../content/presets.mjs";
import { derivePreset } from "../scripts/catalogue.mjs";
import { originalBlocks } from "../site/js/components/original-blocks.js";

test("older metadata cannot display null as README prose", () => {
  const { html } = originalBlocks([{
    kind: "section", section: "Documentation", group: "",
    name: "Documentation===", content: "", introduction: null,
  }], "");
  assert.match(html, /<h4>Documentation<\/h4>/);
  assert.ok(!html.includes("<p>null</p>"));
  assert.ok(!html.includes("source-readme"));
});

test("source markers become headings with README guides while instructions stay expandable", async () => {
  const bytes = await readFile(new URL("../" + definitions[0].source, import.meta.url));
  const regex = await readFile(new URL("../" + definitions[0].regexSource, import.meta.url));
  const { prompts } = derivePreset(definitions[0], bytes, regex);
  assert.ok(prompts.filter(p => p.kind !== "option").every(p => p.introduction?.length >= 60));
  const { html, count } = originalBlocks(prompts, "");
  assert.equal(count, prompts.length);
  assert.equal((html.match(/class="source-section"/g) || []).length,
    prompts.filter(p => p.kind === "section").length);
  assert.ok(!html.includes('class="source-section" open'));
  assert.match(html, /<h4>Default Template Slots<\/h4>/);
  assert.match(html, /<h4>Documentation<\/h4>/);
  assert.match(html, /<h5>Constituent Personalities/);
  assert.match(html, /<strong>README<\/strong>/);
  assert.ok(!html.includes("Documentation=== · Enabled"));
  assert.ok(!html.includes("Empty template or section marker"));
  assert.match(html, /<summary>Control User\? · Disabled<\/summary>/);
  const filtered = originalBlocks(prompts, "mq_nothing_matches");
  assert.equal(filtered.count, 0);
  const search = originalBlocks(prompts, "Repetition");
  assert.match(search.html, /class="source-section" open/);
  assert.match(search.html, /<h4>PSD Writing Competencies<\/h4>/);
  assert.match(search.html, /<h5>Continuity &amp; Outcomes<\/h5>/);
  assert.match(search.html, /<summary>Repetition/);
});
