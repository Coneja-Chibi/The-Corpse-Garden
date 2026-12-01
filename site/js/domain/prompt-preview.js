// A value-only preview of this preset's macro subset, never a script runtime.
function tokens(text) {
  if (text.length > 200000) throw Error("Prompt preview is too large.");
  const output = [];
  let start = 0;
  while (start < text.length) {
    const open = text.indexOf("{{", start);
    if (open < 0) {
      output.push({ text: text.slice(start) });
      break;
    }
    if (open > start) output.push({ text: text.slice(start, open) });
    let cursor = open + 2,
      depth = 1;
    while (cursor < text.length && depth) {
      if (text.startsWith("{{", cursor)) {
        if (++depth > 40) throw Error("Prompt nesting is too deep.");
        cursor += 2;
      } else if (text.startsWith("}}", cursor)) {
        depth--;
        cursor += 2;
      } else cursor++;
    }
    if (depth) throw Error("Unclosed prompt macro.");
    output.push({ macro: text.slice(open + 2, cursor - 2).trim() });
    if (output.length > 10000) throw Error("Too many prompt macros.");
    start = cursor;
  }
  return output;
}

export function resolvePrompt(text, variables = new Map(), depth = 0) {
  if (depth > 40) throw Error("Prompt nesting is too deep.");
  const stack = [];
  let output = "",
    active = true;
  const append = (value) => {
    if (output.length + value.length > 200000) throw Error("Resolved preview is too large.");
    output += value;
  };
  for (const token of tokens(text)) {
    if (token.text !== undefined) {
      if (active) append(token.text);
      continue;
    }
    const macro = token.macro;
    if (macro.startsWith("//")) continue;
    if (macro.startsWith("if ")) {
      let expression = macro.slice(3).trim();
      if (expression.startsWith("{{") && expression.endsWith("}}"))
        expression = expression.slice(2, -2).trim();
      const match = /^\.([a-zA-Z0-9_]+)(?:\s*==\s*([^{}]+))?$/.exec(expression);
      if (!match && !["personality", "scenario", "mesExamples"].includes(expression))
        throw Error(`Unsupported preview condition: ${expression}`);
      const value = match ? variables.get(match[1]) || "" : "";
      const condition =
        !match || match[2] === undefined ? Boolean(value) : value === match[2].trim();
      stack.push({ parent: active, condition, alternate: false });
      active = active && condition;
      continue;
    }
    if (macro === "else") {
      const frame = stack.at(-1);
      if (!frame || frame.alternate) throw Error("Invalid preview branch.");
      frame.alternate = true;
      active = frame.parent && !frame.condition;
      continue;
    }
    if (macro === "/if") {
      const frame = stack.pop();
      if (!frame) throw Error("Invalid preview closing branch.");
      active = frame.parent;
      continue;
    }
    if (!active) continue;
    if (macro === "trim") continue;
    if (["description", "persona", "personality", "scenario", "mesExamples"].includes(macro)) continue;
    if (macro === "user" || macro === "char") {
      append(macro === "user" ? "[player name]" : "[character name]");
      continue;
    }
    const [command, key, ...parts] = macro.split("::");
    if (command === "setvar" && key && parts.length) {
      variables.set(key, resolvePrompt(parts.join("::"), variables, depth + 1));
      continue;
    }
    if (command === "deletevar" && key && !parts.length) {
      variables.delete(key);
      continue;
    }
    if (command === "getvar" && key && !parts.length) {
      append(variables.get(key) || "");
      continue;
    }
    if (command === "random" && key) {
      const choices = [key, ...parts];
      append(`[random choice: ${choices.slice(0, 4).join(" / ")}${choices.length > 4 ? ` / ${choices.length - 4} more` : ""}]`);
      continue;
    }
    throw Error(`Unsupported preview macro: ${command}`);
  }
  if (stack.length) throw Error("Unclosed preview condition.");
  return output.trim();
}

export function resolvedPresetPreview(prompts, selected) {
  if (prompts.length > 2000) throw Error("Too many preview blocks.");
  const variables = new Map(), blocks = [];
  let inputLength = 0, outputLength = 0;
  for (const prompt of prompts) {
    if (!selected(prompt.id)) continue;
    inputLength += prompt.content.length;
    if (inputLength > 200000) throw Error("Prompt preview is too large.");
    const text = resolvePrompt(prompt.content, variables);
    outputLength += text.length;
    if (outputLength > 200000) throw Error("Resolved preview is too large.");
    if (text) blocks.push({ id: prompt.id, name: prompt.name, section: prompt.section, text });
  }
  return blocks;
}

export function optionPromptPreview(prompts, option, selected) {
  const variables = new Map(),
    byId = new Map(prompts.map((item) => [item.id, item]));
  const render = (item) => resolvePrompt(item?.content || "", variables);
  render(byId.get("mq_var_cleanup"));
  const parameterGroup = (id) =>
    /^(mq_tense_|mq_pov_|mq_len_|mq_bias_)/.exec(id)?.[0];
  for (const item of prompts) {
    if (!selected(item.id) || item.id === option.id) continue;
    if (item.id === "mq_control_user" || parameterGroup(item.id)) {
      if (
        !parameterGroup(option.id) ||
        parameterGroup(item.id) !== parameterGroup(option.id)
      )
        render(item);
    }
  }
  if (option.id.startsWith("mq_board_")) {
    // Preview one personality, or the selected personalities with one disposition.
    for (const item of prompts) {
      const personality = /^mq_board_(?!disp_|resolver)/.test(item.id);
      const disposition = item.id.startsWith("mq_board_disp_");
      if (
        selected(item.id) &&
        item.id !== option.id &&
        (option.id.startsWith("mq_board_disp_") ? personality : disposition)
      )
        render(item);
    }
  }
  const direct = render(option);
  // Keep disposition instructions inspectable while the required minds are being edited.
  if (option.id.startsWith("mq_board_disp_"))
    variables.set("mq_board_any", "on");
  const resolver = option.id.startsWith("mq_board_")
    ? "mq_board_resolver"
    : option.id.startsWith("genre_")
      ? "mq_genre_resolver"
      : option.id.startsWith("mq_sc_")
        ? "mq_sc_resolver"
        : parameterGroup(option.id) || option.id === "mq_control_user"
          ? "mq_resolver"
          : null;
  const resolved = resolver ? render(byId.get(resolver)) : "";
  const text = [direct, resolved].filter(Boolean).join("\n\n");
  if (!text) throw Error(`No resolved prompt is available for ${option.name}.`);
  return text;
}
