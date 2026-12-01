export function toggleMind(current, id, allowed) {
  if (!allowed.includes(id))
    return { minds: current, error: "Unknown personality." };
  if (current.includes(id))
    return { minds: current.filter((item) => item !== id) };
  if (current.length >= 3)
    return {
      minds: current,
      error: "Your packet has three minds. Unselect one before adding another.",
    };
  return { minds: [...current, id] };
}
export function restoreMinds(value, allowed, fallback) {
  return Array.isArray(value) &&
    value.length <= 3 &&
    new Set(value).size === value.length &&
    value.every((id) => allowed.includes(id))
    ? value
    : fallback;
}
export function boardDisplay(
  preset,
  selected = (id) =>
    [...preset.personalities, ...preset.dispositions].some(
      (option) => option.id === id && option.enabled,
    ),
) {
  return {
    names: preset.personalities
      .filter((option) => selected(option.id))
      .map((option) => option.name),
    dispositionName:
      preset.dispositions.find((option) => selected(option.id))?.name || "",
  };
}
