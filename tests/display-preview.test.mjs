import { replyPreview } from "../site/js/components/reply-preview.js";
import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { applyDisplayRegex, optionDisplayExample, displayDocument } from "../scripts/display-preview.mjs";
import { derivePreset } from "../scripts/catalogue.mjs";
import definitions from "../content/presets.mjs";
import { optionCard } from "../site/js/components/option-card.js";
import { createCustomization } from "../site/js/domain/customization.js";

const presetBytes = await readFile(new URL("../" + definitions[0].source, import.meta.url));
const regexBytes = await readFile(new URL("../" + definitions[0].regexSource, import.meta.url));
const scripts = JSON.parse(regexBytes);
const source = JSON.parse(presetBytes);
const legacyScripts = JSON.parse(await readFile(new URL("../editions/st/plot-1.7-regex.json", import.meta.url)));

test("reply documents start with every example disclosure expanded", () => {
  const document = displayDocument('<details class="outer"><summary>Assessment</summary><details class="inner"><summary>Objectives</summary>Example</details></details>');
  assert.equal((document.match(/<details open\b/g) || []).length, 2);
  assert.ok(!/<details(?! open\b)/.test(document));
});

test("replacement semantics preserve full matches, captures and literal dollars in file order", () => {
  const script = { disabled: false, placement: [2], markdownOnly: true, substituteRegex: 0,
    trimStrings: [], minDepth: null, maxDepth: null, findRegex: "/(a)(b)/g", replaceString: "$0:$2:$1:$$" };
  assert.equal(applyDisplayRegex("ab", [script]), "ab:b:a:$$");
  assert.equal(applyDisplayRegex("ab", [script, { ...script, findRegex: "/b:a/", replaceString: "next" }]), "ab:next:$$");
  assert.equal(applyDisplayRegex("ab", [{ ...script, disabled: true }]), "ab");
  assert.throws(() => applyDisplayRegex("ab", [{ ...script, trimStrings: ["a"] }]), /Unsupported/);
  assert.throws(() => applyDisplayRegex("a".repeat(10001), scripts), /too large/);
});

test("actual Greek Chorus fixtures produce the current dashboard, labels and meters", () => {
  const option = source.prompts.find(p => p.identifier === "psd_ensemble_chorus");
  const example = optionDisplayExample(option, scripts);
  assert.match(example.raw, /"occ":\["Sorting seed packets",7\]/);
  assert.ok(!example.raw.includes('"NPCs"'));
  assert.match(example.html, /mq-board-assessment/);
  assert.match(example.html, /Greek Chorus/);
  assert.match(example.html, /class="mq-v8-meter"/);
  assert.match(example.html, /width:calc\(7 \* 10%\)/);
  assert.match(example.html, /width:calc\(3 \* 10%\)/);
  assert.ok(!example.html.includes("MQ_EC_JSON_BEGIN"));
  assert.ok(!example.html.includes("<think>"));
  assert.equal(optionDisplayExample(source.prompts.find(p => p.identifier === "psd_subtlety"), scripts), null);
  const world = source.prompts.find(p => p.identifier === "psd_world_consistency");
  const outcome = optionDisplayExample(world, scripts);
  assert.match(outcome.raw, /"attempt_outcome":"partial"/);
  assert.match(outcome.html, /ATTEMPT OUTCOME/);
  assert.match(outcome.html, /Partial success/);
});

test("NPC goals and attention both have a visible readout", () => {
  const raw = '<think>{"NPCs":{"Ivo":{"want":"Find the missing seed","attention":"The empty packet"}},"attention":{"Mara":{"occ":["Sorting seeds",7],"rsp":"rtn"}}}</think>';
  const html = applyDisplayRegex(raw, scripts);
  assert.match(html, /<summary>[^<]*NPC Objectives<\/summary>/);
  assert.match(html, /Find the missing seed/);
  assert.match(html, /The empty packet/);
  assert.equal((html.match(/<summary>[^<]*Greek Chorus · Attention Ledger<\/summary>/g) || []).length, 1);
});

test("cognition marks the chosen hypothesis and preserves both score scales", () => {
  for (const count of [2, 3]) for (let select = 0; select < count; select++) {
    const hypotheses = Array.from({ length: count }, (_, i) => [`Hypothesis ${i}`, i + 2, i - 1, "evidence anchor", "belief anchor"]);
    for (const fields of [
      { hypotheses, select },
      { select, hypotheses },
      { hypotheses, bias: "Prior experience", select },
    ]) {
      const html = applyDisplayRegex(`<think>${JSON.stringify({ cognition: { Ivo: fields } })}</think>`, legacyScripts);
      const chosen = /class="mq-hypothesis-selected"><span class="mq-current-belief">Current belief<\/span><div class="mq-hypothesis"><strong class="mq-hypothesis-title">([^<]+)</.exec(html)?.[1];
      assert.equal(chosen, `Hypothesis ${select}`);
      assert.equal((html.match(/class="mq-hypothesis-selected"/g) || []).length, 1);
      assert.ok(!html.includes("Selected Index (0-based)"));
      assert.match(html, /Fits their beliefs/);
      assert.match(html, /width:calc\(\(-1 \+ 10\) \* 5%\)/);
    }
  }
  const unresolved = applyDisplayRegex('<think>{"cognition":{"Ivo":{"hypotheses":[["First",2,-10],["Second",4,10]]}}}</think>', legacyScripts);
  assert.ok(!unresolved.includes('class="mq-hypothesis-selected"'));
  assert.match(unresolved, /width:calc\(\(-10 \+ 10\) \* 5%\)/);
  const invalid = applyDisplayRegex('<think>{"cognition":{"Ivo":{"hypotheses":[["First",2,-10],["Second",4,10]],"select":7}}}</think>', legacyScripts);
  assert.ok(!invalid.includes('class="mq-hypothesis-selected"'));
});

test("Plot 2.0 shows current cognition with its selected belief and both score scales", () => {
  const option = source.prompts.find(p => p.identifier === "psd_cognitive_limits");
  const example = optionDisplayExample(option, scripts);
  assert.match(example.raw, /"_current"/);
  assert.match(example.html, /ADOPTED BELIEF<\/div><div class="mq-v8-hyp-title">Someone moved it/);
  assert.match(example.html, /Evidence · 7\/10/);
  assert.match(example.html, /Personal plausibility/);
  assert.match(displayDocument(example.html), /<style>\.mq-board-assessment/);
});

test("every published example is the same raw fixture transformed by the original rules", () => {
  const { prompts, displayPreviews } = derivePreset(definitions[0], presetBytes, regexBytes);
  assert.ok(displayPreviews.length > 50);
  for (const prompt of prompts.filter(p => p.displayExample)) {
    const { raw, url } = prompt.displayExample;
    const artifact = displayPreviews.find(p => p.url === url);
    assert.equal(artifact.html, displayDocument(applyDisplayRegex(raw, scripts)), prompt.id);
    assert.ok(!artifact.html.includes("MQ_EC_JSON_BEGIN"), prompt.id);
    assert.match(artifact.html, /default-src 'none'/);
  }
  const model = createCustomization(source, prompts);
  const group = model.steps.flatMap(s => s.groups).find(g => g.options.some(o => o.id === "psd_ensemble_chorus"));
  const option = group.options.find(o => o.id === "psd_ensemble_chorus");
  const html = optionCard(option, group, model);
  assert.match(html, /data-open-reply/);
  const preview = replyPreview(option);
  assert.match(preview, /Raw reply/);
  assert.match(preview, /Formatted reply/);
  assert.match(preview, /sandbox title=/);
  assert.ok(!preview.includes("allow-scripts"));
  const bad = structuredClone(prompts);
  bad.find(p => p.id === option.id).displayExample.url = "https://example.com/untrusted";
  assert.throws(() => createCustomization(source, bad), /reply example/);
});
