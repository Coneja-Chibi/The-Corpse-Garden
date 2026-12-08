import { assetUrl } from './asset-url.js';
import { packet } from "./components/packet.js";
import { packetParts } from "./domain/packet-parts.js";
import { escapeHtml as h } from "./domain/html.js";

const controls = document.querySelector("#kit-controls");
const preview = document.querySelector("#packet-preview");
const status = document.querySelector("#kit-status");

async function start() {
  const response = await fetch(assetUrl("data/catalogue.json"), { cache: "no-cache" });
  if (!response.ok) throw Error("The preset catalogue could not load.");
  const catalogue = await response.json();
  const preset = catalogue[0];
  if (!preset || typeof preset.name !== "string")
    throw Error("No preset is available to preview.");
  controls.innerHTML = `<label>Packet name<input name="name" maxlength="32" value="${h(preset.name)}"></label><label>Caption<input name="caption" maxlength="80" value="a collective little consciousness"></label>${Object.entries(
    packetParts,
  )
    .map(
      ([category, parts]) =>
        `<label>${{ paper: "Paper body", backdrop: "Illustration background", frame: "Picture frame" }[category]}<select name="${category}">${Object.entries(
          parts,
        )
          .map(
            ([id, part]) => `<option value="${id}">${h(part.label)}</option>`,
          )
          .join("")}</select></label>`,
    )
    .join(
      "",
    )}<label>Packet illustration<select name="sprite">${preset.seedArt ? '<option value="egregore-seeds">Egregore seeds</option>' : ""}<option value="flower">Egregore flower</option><option value="bud">Flower bud</option><option value="sprout">Little sprout</option></select></label><button class="pixel-button" type="button" id="save-packet">Save choices</button>`;
  let selection;
  const update = () => {
    selection = Object.fromEntries(new FormData(controls));
    preview.innerHTML = packet(
      {
        ...preset,
        name: selection.name,
        sprite:
          selection.sprite === "egregore-seeds"
            ? preset.sprite
            : selection.sprite,
      },
      {
        ...selection,
        illustration:
          selection.sprite === "egregore-seeds" ? preset.seedArt : null,
      },
    );
  };
  controls.addEventListener("input", update);
  controls.addEventListener("submit", (event) => event.preventDefault());
  controls.querySelector("#save-packet").addEventListener("click", () => {
    const blob = new Blob(
      [JSON.stringify({ version: 1, ...selection }, null, 2)],
      { type: "application/json" },
    );
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "seed-packet-choices.json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    status.textContent =
      "Saved your preview choices. The garden has not changed.";
  });
  const layers = Object.values(packetParts).flatMap((parts) =>
    Object.values(parts),
  );
  layers.push({
    label: "Rose envelope flap",
    src: "assets/packet-kit/flap-rose.png",
  });
  document.querySelector("#kit-assets").innerHTML = layers
    .map(
      (part) =>
        `<article class="kit-asset"><img src="${part.src}" alt="${h(part.label)}" loading="lazy"><a href="${part.src}" download>${h(part.label)} PNG</a></article>`,
    )
    .join("");
  update();
}
start().catch((error) => {
  status.textContent = error.message;
});
