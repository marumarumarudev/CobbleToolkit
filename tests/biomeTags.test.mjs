import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { biomeName, resolveBiomeTag } from "../src/utils/biomeTags.js";

const { tags } = JSON.parse(readFileSync(new URL("../public/data/biomeTags.json", import.meta.url)));

test("the versioned reference resolves snowy and forest biomes", () => {
  assert.ok(resolveBiomeTag("#cobblemon:is_snowy", tags).biomes.includes("minecraft:snowy_plains"));
  assert.ok(resolveBiomeTag("#minecraft:is_forest", tags).biomes.includes("minecraft:flower_forest"));
  assert.equal(biomeName("minecraft:snowy_plains"), "Snowy Plains");
});

test("nested tags deduplicate biomes and report missing or cyclic references", () => {
  const result = resolveBiomeTag("#cobblemon:root", {
    "#cobblemon:root": ["minecraft:plains", "#minecraft:nested", { id: "#mod:missing", required: false }],
    "#minecraft:nested": ["plains", "#cobblemon:root"],
  });
  assert.deepEqual(result.biomes, ["minecraft:plains"]);
  assert.deepEqual(result.included, ["#minecraft:nested", "#mod:missing"]);
  assert.deepEqual(result.unresolved, ["#cobblemon:root", "#mod:missing"]);
});
