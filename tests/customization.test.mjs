import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import definitions from "../content/presets.mjs";
import { derivePreset } from "../scripts/catalogue.mjs";
import { createCustomization } from "../site/js/domain/customization.js";

async function fixture() {
  const bytes = await readFile(
    new URL("../" + definitions[0].source, import.meta.url),
  );
  const regex = await readFile(
    new URL("../" + definitions[0].regexSource, import.meta.url),
  );
  return {
    source: JSON.parse(bytes),
    prompts: derivePreset(definitions[0], bytes, regex).prompts,
  };
}
test("actual source categories drive setup and unchanged defaults round-trip semantically", async () => {
  const { source, prompts } = await fixture();
  const model = createCustomization(source, prompts);
  assert.deepEqual(
    [...new Set(model.steps.map((step) => step.section))],
    [
      "Core Controls",
      "The Board",
      "PSD Writing Competencies",
      "Stackable Genres",
      "Narrative Modifiers",
      "Writing Parameters",
      "Content Settings",
    ],
  );
  assert.equal(model.steps.length, 19);
  assert.ok(model.steps.every((step) => step.groups.length === 1));
  assert.ok(model.steps.every((step) => step.introduction.length >= 60));
  assert.deepEqual(model.steps.filter((step) => step.section === "PSD Writing Competencies").map((step) => step.title), [
    "Continuity & Outcomes", "World & Character", "Ensemble & Creative Direction", "Semantic Collision",
    "Turn & Agency", "Prose & Craft", "Dialogue & Voice", "Evaluation & Meta",
  ]);
  assert.deepEqual(model.export(), source);
});

test("stored tokenizer counts follow selected instructions and reset with the preset", async () => {
  const { source, prompts } = await fixture();
  const model = createCustomization(source, prompts);
  const baseline = model.countTokens().count;
  assert.ok(baseline > 0);
  assert.equal(model.countTokens().approximate, false);
  assert.throws(() => model.countTokens("unknown"), /supported tokenizer/);
  model.set("genre_cozy", true);
  assert.ok(model.countTokens().count > baseline);
  model.reset();
  assert.equal(model.countTokens().count, baseline);
  model.set("psd_echo", false);
  assert.ok(model.countTokens().count < baseline);
});

test("every setup choice has stored counts without shipping a runtime tokenizer", async () => {
  const { source, prompts } = await fixture();
  const model = createCustomization(source, prompts);
  for (const step of model.steps) for (const group of step.groups) for (const option of group.options) {
    model.reset();
    if (group.required && group.mode === "single" && model.selected(option.id)) continue;
    if (group.mode === "three" && !model.selected(option.id))
      model.set(group.options.find(item => model.selected(item.id)).id, false);
    assert.equal(model.set(option.id, !model.selected(option.id)), null);
    for (const tokenizer of ["claude", "o200k_base", "cl100k_base"])
      assert.ok(model.countTokens(tokenizer).count > 0, option.id);
    assert.ok(model.resolvedPreview().every(block => block.parts.join("") === block.text), option.id);
  }
});
test("custom export changes only selected order flags and preserves all source fields", async () => {
  const { source, prompts } = await fixture();
  source.futureExtension = { unknown: ["preserve", "verbatim value"] };
  source.prompts[0].futurePromptField = { keep: true };
  const before = structuredClone(source),
    model = createCustomization(source, prompts);
  model.set("mq_board_patient", false);
  model.set("mq_board_naturalist", true);
  model.set("mq_board_disp_fond", true);
  model.set("genre_cozy", true);
  model.set("mq_tense_past", true);
  model.set("mq_tense_present", true);
  model.set("mq_clearance_heavy", true);
  model.set("mq_clearance_light", true);
  const output = model.export(),
    expected = structuredClone(before);
  const changes = new Map([
    ["mq_board_patient", false],
    ["mq_board_naturalist", true],
    ["mq_board_disp_exacting", false],
    ["mq_board_disp_fond", true],
    ["genre_cozy", true],
    ["mq_tense_present", true],
    ["mq_clearance_light", true],
  ]);
  for (const entry of expected.prompt_order[0].order)
    if (changes.has(entry.identifier))
      entry.enabled = changes.get(entry.identifier);
  assert.deepEqual(output, expected);
  assert.deepEqual(source, before);
  model.reset();
  assert.deepEqual(model.export(), before);
});
test("Board limits, fixed infrastructure and mismatched sources reject unsafe exports", async () => {
  const { source, prompts } = await fixture(),
    model = createCustomization(source, prompts);
  assert.match(model.set("mq_board_fatalist", true), /three minds/i);
  assert.equal(model.selected("mq_board_fatalist"), false);
  model.set("mq_board_patient", false);
  assert.throws(() => model.export(), /exactly three/i);
  model.set("mq_board_fatalist", true);
  assert.throws(
    () => model.set("mq_var_cleanup", false),
    /Unknown setup option/,
  );
  assert.throws(() => model.set("toString", true), /Unknown setup option/);
  assert.match(
    model.set("mq_board_disp_exacting", false),
    /Choose a disposition/,
  );
  const altered = structuredClone(prompts);
  altered[1].content += "changed";
  assert.throws(() => createCustomization(source, altered), /does not match/);
  const duplicateMetadata = structuredClone(prompts);
  duplicateMetadata[1] = duplicateMetadata[0];
  assert.throws(
    () => createCustomization(source, duplicateMetadata),
    /identifiers do not match/,
  );
  const duplicate = structuredClone(source);
  duplicate.prompt_order[0].order.push(duplicate.prompt_order[0].order[0]);
  assert.throws(
    () => createCustomization(duplicate, prompts),
    /invalid prompt order/,
  );
});
