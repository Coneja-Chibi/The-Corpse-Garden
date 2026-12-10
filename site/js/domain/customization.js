import { toggleMind } from "./board.js";
import { optionPromptPreview, resolvedPresetPreview } from "./prompt-preview.js";
import { tokenizers } from "./tokenizers.js";

const editableSections = new Set([
  "Core Controls",
  "The Board",
  "PSD Writing Competencies",
  "PSD+ · Writing Competencies",
  "PSD- · Writing Defects",
  "Specialty Systems",
  "Stackable Genres",
  "Narrative Modifiers",
  "Writing Parameters",
  "Content Settings",
]);

export function createCustomization(source, prompts) {
  if (
    !source ||
    !Array.isArray(source.prompts) ||
    !Array.isArray(source.prompt_order) ||
    !Array.isArray(prompts) ||
    prompts.length > 2000
  )
    throw Error("This preset has an unsupported structure.");
  const original = structuredClone(source);
  const order = original.prompt_order.find(
    (item) => item.character_id === 100001,
  )?.order;
  if (!Array.isArray(order)) throw Error("The preset prompt order is missing.");
  const sourcePrompts = new Map(
    original.prompts.map((prompt) => [prompt.identifier, prompt]),
  );
  if (
    sourcePrompts.size !== original.prompts.length ||
    prompts.length !== sourcePrompts.size ||
    new Set(prompts.map((prompt) => prompt.id)).size !== prompts.length
  )
    throw Error("Preset prompt identifiers do not match.");
  const enabled = new Map();
  for (const item of order) {
    if (
      !sourcePrompts.has(item.identifier) ||
      typeof item.enabled !== "boolean" ||
      enabled.has(item.identifier)
    )
      throw Error("The preset has an invalid prompt order.");
    enabled.set(item.identifier, item.enabled);
  }
  const sections = new Map(), tokenCounts = new Map();
  for (const prompt of prompts) {
    const raw = sourcePrompts.get(prompt.id);
    if (
      !raw ||
      typeof prompt.name !== "string" ||
      !["section", "group", "option"].includes(prompt.kind) ||
      (raw.content ?? "") !== prompt.content ||
      typeof prompt.section !== "string" ||
      typeof prompt.group !== "string"
    )
      throw Error("The setup catalogue does not match this preset.");
    const example = prompt.displayExample;
    if (example != null && (
      typeof example.raw !== "string" || example.raw.length > 10000 ||
      typeof example.url !== "string" ||
      !/^previews\/[a-z][a-z0-9-]*\/[a-zA-Z0-9_-]+-[a-f0-9]{64}\.html$/.test(example.url)))
      throw Error("The reply example has an unsupported format.");
    if (prompt.tokenCounts !== undefined) {
      if (!Array.isArray(prompt.tokenCounts) || prompt.tokenCounts.length > 2000)
        throw Error("Invalid stored token counts.");
      for (const row of prompt.tokenCounts) {
        if (!Array.isArray(row) || row.length !== tokenizers.length + 1 ||
            typeof row[0] !== "string" || row[0].length > 200000 ||
            row.slice(1).some(count => !Number.isSafeInteger(count) || count < 0 || count > 200000))
          throw Error("Invalid stored token counts.");
        const previous = tokenCounts.get(row[0]);
        if (previous && previous.some((count, i) => count !== row[i + 1]))
          throw Error("Conflicting stored token counts.");
        tokenCounts.set(row[0], row.slice(1));
      }
    }
    if (
      !editableSections.has(prompt.section) ||
      prompt.kind !== "option" ||
      !prompt.content ||
      prompt.id.endsWith("resolver")
    )
      continue;
    if (!enabled.has(prompt.id))
      throw Error("A setup option is missing from the prompt order.");
    if (
      typeof prompt.explanation !== "string" ||
      prompt.explanation.length < 30
    )
      throw Error(
        `A plain-language explanation is missing for ${prompt.name}.`,
      );
    if (!sections.has(prompt.section)) sections.set(prompt.section, new Map());
    const groups = sections.get(prompt.section),
      label = prompt.group || "Options";
    if (!groups.has(label)) groups.set(label, []);
    groups
      .get(label)
      .push({
        id: prompt.id,
        name: prompt.name,
        content: prompt.content,
        explanation: prompt.explanation,
        displayExample: prompt.displayExample,
      });
  }
  const steps = [...sections].flatMap(([section, groups], sectionIndex) =>
    [...groups].map(([label, options], groupIndex) => {
      const heading = prompts.find((prompt) =>
        prompt.section === section && (label === "Options"
          ? prompt.kind === "section"
          : prompt.kind === "group" && prompt.group === label));
      if (typeof heading?.introduction !== "string" ||
          heading.introduction.length < 60)
        throw Error(`A category explanation is missing for ${label === "Options" ? section : label}.`);
      const personalities = options.every((option) =>
        /^mq_board_(?!disp_)/.test(option.id),
      );
      const single =
        section === "Content Settings" ||
        (section === "The Board" && !personalities) ||
        (section === "Writing Parameters" && label !== "Optional Anchor");
      return {
        section,
        title: label === "Options" ? section : label,
        introduction: heading.introduction,
        groups: [{
          id: `group-${sectionIndex}-${groupIndex}`,
          label,
          options,
          mode: section === "The Board" && personalities
            ? "three" : single ? "single" : "multiple",
          required: section === "The Board",
        }],
      };
    }),
  );
  const byId = new Map(prompts.map(prompt => [prompt.id, prompt]));
  const orderedPrompts = order.map(item => byId.get(item.identifier));
  const editable = new Set(
    steps.flatMap((step) =>
      step.groups.flatMap((group) => group.options.map((option) => option.id)),
    ),
  );
  const findGroup = (id) =>
    steps
      .flatMap((step) => step.groups)
      .find((group) => group.options.some((option) => option.id === id));
  const model = {
    steps,
    prompts,
    selected: (id) => enabled.get(id) === true,
    resolvedPreview: () => resolvedPresetPreview(orderedPrompts, model.selected),
    countTokens(tokenizer = tokenizers[0].id) {
      const index = tokenizers.findIndex(item => item.id === tokenizer);
      if (index < 0) throw Error("Choose a supported tokenizer.");
      let count = 0, approximate = false;
      for (const block of model.resolvedPreview()) {
        const whole = tokenCounts.get(block.text);
        if (whole) count += whole[index];
        else {
          approximate = true;
          for (const part of block.parts) {
            const stored = tokenCounts.get(part);
            if (!stored) throw Error("Token data is missing. Refresh to load the latest preset.");
            count += stored[index];
          }
        }
      }
      return { count, approximate };
    },
    preview(id) {
      const group = findGroup(id),
        option = group?.options.find((item) => item.id === id);
      if (!option) throw Error("Unknown setup option.");
      return optionPromptPreview(prompts, option, model.selected);
    },
    set(id, checked) {
      const group = findGroup(id);
      if (!group || typeof checked !== "boolean")
        throw Error("Unknown setup option.");
      if (enabled.get(id) === checked) return null;
      if (group.mode === "three") {
        const allowed = group.options.map((option) => option.id);
        const result = toggleMind(
          allowed.filter((option) => enabled.get(option)),
          id,
          allowed,
        );
        if (result.error) return result.error;
        for (const option of allowed)
          enabled.set(option, result.minds.includes(option));
      } else {
        if (group.mode === "single" && checked)
          for (const option of group.options) enabled.set(option.id, false);
        if (group.required && !checked)
          return "Choose a disposition for the Board.";
        enabled.set(id, checked);
      }
      return null;
    },
    validate(step) {
      for (const group of step.groups) {
        const count = group.options.filter((option) =>
          enabled.get(option.id),
        ).length;
        if (group.mode === "three" && count !== 3)
          return "Choose exactly three Board personalities.";
        if (
          group.mode === "single" &&
          (count > 1 || (group.required && count !== 1))
        )
          return `Choose ${group.required ? "one" : "at most one"} option for ${group.label}.`;
      }
      return null;
    },
    export() {
      for (const step of steps) {
        const error = model.validate(step);
        if (error) throw Error(error);
      }
      const output = structuredClone(original);
      const target = output.prompt_order.find(
        (item) => item.character_id === 100001,
      ).order;
      for (const item of target)
        if (editable.has(item.identifier))
          item.enabled = enabled.get(item.identifier);
      return output;
    },
    reset() {
      for (const item of order) enabled.set(item.identifier, item.enabled);
    },
  };
  return model;
}
