import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { boardCards } from "../site/js/domain/calling-cards.js";
import definitions from "../content/presets.mjs";
import { derivePreset } from "../scripts/catalogue.mjs";

test("each source Board member has a separate generated business-card image", async () => {
  const source = await readFile(
    new URL("../" + definitions[0].source, import.meta.url),
  );
  const regex = await readFile(
    new URL("../" + definitions[0].regexSource, import.meta.url),
  );
  const members = derivePreset(definitions[0], source, regex).entry
    .personalities;
  assert.equal(members.length, 12);
  assert.deepEqual(
    new Set(Object.keys(boardCards)),
    new Set(members.map((member) => member.id)),
  );
  const paths = new Set(),
    hashes = new Set();
  for (const member of members) {
    const card = boardCards[member.id];
    assert.match(card.art, /^assets\/board-cards\/[a-z]+(?:-[a-z]+)*\.png$/);
    paths.add(card.art);
    const bytes = await readFile(
      new URL(`../site/${card.art}`, import.meta.url),
    );
    assert.equal(bytes.subarray(1, 4).toString(), "PNG");
    hashes.add(createHash("sha256").update(bytes).digest("hex"));
  }
  assert.equal(paths.size, 12);
  assert.equal(hashes.size, 12);
});
