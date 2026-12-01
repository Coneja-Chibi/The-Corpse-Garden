import test from "node:test";
import assert from "node:assert/strict";
import { access } from "node:fs/promises";
import { packetParts, packetAsset } from "../site/js/domain/packet-parts.js";
import { packet } from "../site/js/components/packet.js";

test("packet layer catalogue has three real assets per category and rejects unknown selections", async () => {
  for (const [category, parts] of Object.entries(packetParts)) {
    assert.equal(Object.keys(parts).length, 3);
    for (const id of Object.keys(parts))
      await access(
        new URL(`../site/${packetAsset(category, id)}`, import.meta.url),
      );
  }
  for (const [category, id] of [
    ["paper", "unknown"],
    ["paper", "toString"],
    ["__proto__", "cream"],
  ])
    assert.throws(() => packetAsset(category, id), /Unknown packet layer/);
});

test("every packet combination keeps editable text escaped and its image layers independent", () => {
  const preset = {
    name: "<script>bad()</script>",
    plot: "01",
    sprite: "flower",
  };
  for (const paper of Object.keys(packetParts.paper))
    for (const backdrop of Object.keys(packetParts.backdrop))
      for (const frame of Object.keys(packetParts.frame)) {
        const html = packet(preset, {
          paper,
          backdrop,
          frame,
          caption: "<img onerror=bad()>",
        });
        assert.ok(html.includes(packetAsset("paper", paper)));
        assert.ok(html.includes(packetAsset("backdrop", backdrop)));
        assert.ok(html.includes(packetAsset("frame", frame)));
        assert.ok(!html.includes("<script>"));
        assert.ok(html.includes("&lt;img onerror=bad()&gt;"));
      }
});
