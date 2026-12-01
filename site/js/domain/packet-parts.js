const asset = (label, file) => ({
  label,
  src: `assets/packet-kit/${file}.png`,
});
export const packetParts = {
  paper: {
    cream: asset("Cream parchment", "paper-cream-v2"),
    lavender: asset("Lavender lace", "paper-lavender"),
    sage: asset("Sage stationery", "paper-sage"),
  },
  backdrop: {
    night: asset("Moonlit garden", "background-night"),
    dawn: asset("Rose dawn", "background-dawn"),
    woodland: asset("Sage woodland", "background-woodland"),
  },
  frame: {
    floral: asset("Pressed flowers", "frame-floral"),
    celestial: asset("Moon and stars", "frame-celestial"),
    woodland: asset("Ivy and mushrooms", "frame-woodland"),
  },
};
export function packetAsset(category, id) {
  if (
    !Object.hasOwn(packetParts, category) ||
    !Object.hasOwn(packetParts[category], id)
  )
    throw Error("Unknown packet layer");
  return packetParts[category][id].src;
}
