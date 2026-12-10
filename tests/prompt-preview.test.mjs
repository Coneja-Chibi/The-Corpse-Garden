import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import definitions from "../content/presets.mjs";
import explanations from "../content/option-explanations.mjs";
import { derivePreset } from "../scripts/catalogue.mjs";
import { createCustomization } from "../site/js/domain/customization.js";
import { resolvePrompt } from "../site/js/domain/prompt-preview.js";
import { optionCard } from "../site/js/components/option-card.js";

async function fixture() {
  const preset = await readFile(
    new URL("../" + definitions[0].source, import.meta.url),
  );
  const regex = await readFile(
    new URL("../" + definitions[0].regexSource, import.meta.url),
  );
  const prompts = derivePreset(definitions[0], preset, regex).prompts;
  return createCustomization(JSON.parse(preset), prompts);
}

test("every actual setup option has an explanation and a resolved preview without changing export", async () => {
  const model = await fixture(),
    before = model.export();
  const options = model.steps.flatMap((step) =>
    step.groups.flatMap((group) => group.options),
  );
  assert.equal(options.length, 92);
  assert.deepEqual(
    new Set(options.map((option) => option.id)),
    new Set(before.prompts.map(prompt => prompt.identifier).filter(id => Object.hasOwn(explanations,id))),
  );
  for (const option of options) {
    assert.ok(option.explanation.length >= 60, option.id);
    const preview = model.preview(option.id);
    assert.ok(preview.length > 20, option.id);
    assert.ok(!preview.includes("{{"), option.id);
  }
  assert.deepEqual(model.export(), before);
  for (const id of [
    "mq_board_patient",
    "mq_board_adversary",
    "mq_board_absurdist",
  ])
    model.set(id, false);
  for (const option of options)
    assert.ok(model.preview(option.id).length > 20, option.id);
  assert.throws(() => model.export(), /exactly three/);
});

test("switch previews show the source's resulting instructions and follow current writing choices", async () => {
  const model = await fixture();
  assert.match(model.preview("mq_control_user"), /full_control/);
  assert.match(
    model.preview("mq_board_patient"),
    /The Patient .* Allow developments to take their natural time/,
  );
  assert.doesNotMatch(model.preview("mq_board_patient"), /The Adversary/);
  assert.match(model.preview("genre_cozy"), /Cozy \| Small stakes/);
  assert.match(
    model.preview("psd_pushback"),
    /consequential user-asserted/,
  );
  assert.match(model.preview("mq_board_disp_fond"), /Favors the Examiner/);
  assert.match(model.preview("psd_handoff"), /Never author or determine/);
  model.set("mq_control_user", true);
  assert.match(model.preview("psd_handoff"), /Direct \[player name\]/);
  assert.doesNotMatch(model.preview("psd_handoff"), /Never author or determine/);
  model.set("mq_tense_past", true);
  assert.match(model.preview("mq_pov_1st"), /tense = "past"/);
  assert.match(model.preview("mq_pov_1st"), /narrate as "I\."/);
  assert.match(model.preview("mq_len_long"), /500-900 words/);
  assert.match(model.preview("mq_anchor_on"), /\[random choice:/);
});

test("the full preview follows selected switches and prompt order without empty macro blocks", async () => {
  const model = await fixture(), before = model.export();
  const blocks = model.resolvedPreview();
  assert.ok(blocks.length > 10);
  assert.ok(blocks.every((block) => block.text.trim()));
  assert.ok(!blocks.some((block) => /Initialize variables|README/.test(block.name)));
  assert.ok(!blocks.map((block) => block.text).join("\n").includes("{{"));
  assert.match(blocks.find((block) => block.id === "mq_board_resolver").text, /The Patient/);
  assert.doesNotMatch(blocks.find((block) => block.id === "mq_board_resolver").text, /The Naturalist/);
  assert.deepEqual(model.export(), before);
  model.set("mq_board_patient", false);
  model.set("mq_board_naturalist", true);
  model.set("psd_echo", false);
  model.set("genre_cozy", true);
  const changed = model.resolvedPreview();
  assert.ok(!changed.some((block) => block.id === "psd_echo"));
  assert.match(changed.find((block) => block.id === "mq_genre_resolver").text, /Cozy/);
  assert.doesNotMatch(changed.find(block => block.id === "mq_board_resolver").text, /The Patient/);
  assert.match(changed.find(block => block.id === "mq_board_resolver").text, /The Naturalist/);
  model.reset();
  assert.deepEqual(model.resolvedPreview(), blocks);
});

test("preview parsing is bounded, rejects unsupported behavior and keeps markup as data", async () => {
  const variables = new Map();
  assert.equal(
    resolvePrompt("{{setvar::x::on}}{{if .x}}yes{{else}}no{{/if}}", variables),
    "yes",
  );
  assert.equal(
    resolvePrompt(
      "{{if .absent}}{{setvar::x::changed}}{{else}}no{{/if}}",
      variables,
    ),
    "no",
  );
  assert.equal(variables.get("x"), "on");
  assert.throws(() => resolvePrompt("{{execute::alert(1)}}"), /Unsupported/);
  assert.throws(() => resolvePrompt("{{if .x}}unclosed"), /Unclosed/);
  assert.throws(() => resolvePrompt("x".repeat(200001)), /too large/);
  assert.throws(() => resolvePrompt("{{getvar::x}}{{getvar::x}}", new Map([["x", "a".repeat(100001)]])), /too large/);
  const model = await fixture(),
    group = model.steps[0].groups[0];
  const option = { ...group.options[0], explanation: "<script>bad()</script>" };
  const html = optionCard(option, group, {
    ...model,
    preview: () => '<img onerror="bad()">',
  });
  assert.ok(!html.includes("<script>"));
  assert.ok(!html.includes("<img "));
  assert.match(html, /&lt;script&gt;/);
  assert.match(html, /&lt;img/);
});
