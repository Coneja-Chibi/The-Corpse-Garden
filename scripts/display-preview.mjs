import { resolvePrompt } from "../site/js/domain/prompt-preview.js";
import examples from "../content/display-examples.mjs";

// Supported subset checked against SillyTavern's regex/engine.js. No scripts run.
export function applyDisplayRegex(raw, scripts) {
  if (raw.length > 10000 || scripts.length > 2000) throw Error("Display fixture is too large.");
  let result = raw;
  for (const script of scripts) {
    if (script.disabled || !script.placement.includes(2) || !script.markdownOnly) continue;
    if (script.substituteRegex !== 0 || script.trimStrings.length ||
        script.minDepth !== null || script.maxDepth !== null ||
        script.replaceString.includes("{{"))
      throw Error(`Unsupported display fixture rule: ${script.scriptName}`);
    const end = script.findRegex.lastIndexOf("/");
    if (!script.findRegex.startsWith("/") || end < 1) throw Error("Invalid display regex.");
    const regex = new RegExp(script.findRegex.slice(1, end), script.findRegex.slice(end + 1));
    result = result.replace(regex, (...captures) => script.replaceString.replace(
      /\$(\d+)|\$<([^>]+)>/g,
      (_, index, name) => (index ? captures[Number(index)] : captures.at(-1)?.[name]) || "",
    ));
    if (result.length > 200000) throw Error("Display fixture output is too large.");
  }
  return result;
}

export function optionDisplayExample(option, scripts) {
  const variables = new Map();
  resolvePrompt(option.content, variables);
  const assessment = {};
  for (const [flag, fields] of Object.entries(examples))
    if (variables.get(flag) && !(flag === "mq_eval_ensemble" && variables.get("mq_eval_chorus")))
      Object.assign(assessment, fields);
  const invocation = variables.get("mq_board_any")
    ? "<invocation>The seed / question has changed hands. We favor the unopened drawer / unfinished promise.</invocation>" : "";
  if (!invocation && !Object.keys(assessment).length) return null;
  const raw = [invocation, Object.keys(assessment).length ? `<think>${JSON.stringify(assessment)}</think>` : ""].filter(Boolean).join("\n");
  return { raw, html: applyDisplayRegex(raw, scripts) };
}

export function displayDocument(html) {
  html = html.replace(/<details(?=[\s>])/g, "<details open");
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'"><title>Egregore display example</title><style>body{margin:0;padding:12px;background:#24212b;color:#e9e4ed;font:15px/1.6 Arial,sans-serif;overflow-wrap:anywhere}summary{min-height:24px}:focus-visible{outline:2px solid #dcc7f3;outline-offset:2px}</style></head><body>${html}</body></html>`;
}
