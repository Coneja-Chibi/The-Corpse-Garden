import { createHash } from "node:crypto";
import explanations from "../content/option-explanations.mjs";
import introductions from "../content/setup-introductions.mjs";
import sectionBadges from "../content/section-badges.mjs";
import { optionDisplayExample, displayDocument } from "./display-preview.mjs";
import { addTokenCounts } from "./token-counts.mjs";

const cleanName = (name) => name.replace(/^[^\p{L}\p{N}]+/u, "").trim();
const hash = (bytes) => createHash("sha256").update(bytes).digest("hex");
export function derivePreset(meta, presetBytes, regexBytes) {
  if (!/^[a-z][a-z0-9-]*$/.test(meta.id)) throw Error("Invalid preset slug");
  const preset = JSON.parse(presetBytes.toString("utf8"));
  const regex = JSON.parse(regexBytes.toString("utf8"));
  if (
    !Array.isArray(preset.prompts) ||
    !Array.isArray(preset.prompt_order) ||
    !Array.isArray(regex)
  )
    throw Error("Invalid preset or regex collection");
  if (preset.prompts.length > 2000 || regex.length > 2000)
    throw Error("Source collection exceeds supported size");
  const order = preset.prompt_order.find(
    (o) => o.character_id === 100001,
  )?.order;
  if (!Array.isArray(order)) throw Error("Missing preset prompt order");
  const enabled = new Map(order.map((p) => [p.identifier, p.enabled === true]));
  let section = "General",
    group = "";
  const displayPreviews = [];
  const prompts = preset.prompts.map((p) => {
    if (
      typeof p.identifier !== "string" ||
      typeof p.name !== "string" ||
      (p.content !== undefined && typeof p.content !== "string")
    )
      throw Error("Invalid prompt block");
    const kind = p.name.startsWith("===")
      ? "section"
      : /^<.*>$/.test(p.name) && !p.content
        ? "group"
        : "option";
    if (kind === "section") {
      section = cleanName(p.name.replaceAll("=", ""));
      group = "";
    }
    if (kind === "group") group = cleanName(p.name.slice(1, -1));
    let displayExample = null;
    if (explanations[p.identifier]) {
      const example = optionDisplayExample(p, regex);
      if (example) {
        if (!/^[a-zA-Z0-9_-]+$/.test(p.identifier)) throw Error("Unsafe display preview identifier.");
        const previewHtml = displayDocument(example.html);
        const url = `previews/${meta.id}/${p.identifier}-${hash(previewHtml)}.html`;
        displayExample = { raw: example.raw, url };
        displayPreviews.push({ url, html: previewHtml });
      }
    }
    return {
      id: p.identifier,
      name: cleanName(p.name),
      section,
      group,
      kind,
      explanation: explanations[p.identifier] || null,
      introduction: introductions[p.identifier] || null,
      badges: kind === "section" ? sectionBadges[section]?.labels || [] : [],
      badgeTone: kind === "section" ? sectionBadges[section]?.tone || "notes" : null,
      enabled: enabled.get(p.identifier) ?? false,
      content: p.content ?? "",
      displayExample,
    };
  });
  const personalities = prompts
    .filter((p) =>
      /^mq_board_(patient|adversary|absurdist|naturalist|romantic|machinist|heretic|archivist|opportunist|fatalist|voyeur|humanist)$/.test(
        p.id,
      ),
    )
    .map((p) => ({
      id: p.id,
      name: p.name.replace(/^The /, ""),
      enabled: p.enabled,
    }));
  if (personalities.length !== 12)
    throw Error("Unexpected Board personality set; review the preset page");
  const dispositions = prompts
    .filter(
      (p) =>
        /mq_board_disposition::/.test(p.content) && p.content.length < 1200,
    )
    .map((p) => ({ id: p.id, name: p.name, enabled: p.enabled }));
  addTokenCounts(preset, prompts);
  const slug = meta.id;
  const { source, regexSource, quickRepliesSource, gallery, ingredients, additionalEditions, ...editorial } = meta;
  const entry = {
    ...editorial,
    ingredients: ingredients.map(({ match, ...i }) => ({
      ...i,
      sourceIds: prompts
        .filter((p) =>
          match && `${p.name} ${p.content}`.toLowerCase().includes(match.toLowerCase()),
        )
        .map((p) => p.id),
    })),
    personalities,
    dispositions,
    promptCount: prompts.length,
    regexCount: regex.length,
    activeRegexCount: regex.filter((r) => !r.disabled).length,
    settings: {
      temperature: preset.temperature,
      topP: preset.top_p,
      maxOutput: preset.openai_max_tokens,
    },
    downloads: {
      preset: {
        url: `downloads/${slug}.json`,
        bytes: presetBytes.length,
        sha256: hash(presetBytes),
      },
      regex: {
        url: `downloads/${slug}-regex.json`,
        bytes: regexBytes.length,
        sha256: hash(regexBytes),
      },
    },
    sourceUrl: `data/${slug}-prompts-${hash(JSON.stringify(prompts))}.json`,
    gallery: gallery.map(([file, title, alt]) => ({
      url: `gallery/${slug}/${file}`,
      title,
      alt,
    })),
  };
  return { entry, prompts, displayPreviews };
}
