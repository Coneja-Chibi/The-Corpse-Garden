import { readFileSync } from "node:fs";
import { get_encoding, Tiktoken } from "tiktoken";
import { tokenizers } from "../site/js/domain/tokenizers.js";
import { promptLiterals } from "../site/js/domain/prompt-preview.js";
import { createCustomization } from "../site/js/domain/customization.js";

export function addTokenCounts(source, prompts) {
  const claude = JSON.parse(readFileSync(new URL("../content/tokenizers/claude.json", import.meta.url), "utf8"));
  const encoders = tokenizers.map(({ id }) => id === "claude"
    ? new Tiktoken(claude.bpe_ranks, claude.special_tokens, claude.pat_str)
    : get_encoding(id));
  const cache = new Map();
  const count = (text) => {
    if (!cache.has(text)) cache.set(text, encoders.map((encoder, i) =>
      encoder.encode(i === 0 ? text.normalize("NFKC") : text, i === 0 ? "all" : [], []).length));
    return [text, ...cache.get(text)];
  };
  try {
    const defaults = new Map(createCustomization(source, prompts).resolvedPreview().map(block => [block.id, block.text]));
    for (const prompt of prompts) {
      const pieces = new Set(promptLiterals(prompt.content).flatMap(text => [text, text.trimStart(), text.trimEnd(), text.trim()]));
      if (defaults.has(prompt.id)) pieces.add(defaults.get(prompt.id));
      prompt.tokenCounts = [...pieces].map(count);
    }
  } finally {
    for (const encoder of encoders) encoder.free();
  }
}
