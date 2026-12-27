import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { checkRelicSet } from "./check_relic_set.mjs";

// `npm test` (vitest) also collects this file, so use whichever runner is active.
const { test } = process.env.VITEST ? await import("vitest") : await import("node:test");

const checker = fileURLToPath(new URL("./check_relic_set.mjs", import.meta.url));
const fixture = fileURLToPath(new URL("../../content/relic-fixtures/holy_lance_v0.json", import.meta.url));

const load = () => JSON.parse(readFileSync(fixture, "utf8"));
const original = (set) => set.relics.find((relic) => relic.role === "original");
const firstDecoy = (set) => set.relics.find((relic) => relic.role === "decoy");

function rejects(mutate, expected) {
  const set = load();
  mutate(set);
  const errors = checkRelicSet(set).join("\n");
  assert.match(errors, expected);
}

test("accepts the Holy Lance fixture", () => {
  const set = load();
  assert.deepEqual(checkRelicSet(set), []);
  assert.equal(original(set).spawn.chance, null);
  assert.equal(set.relics.filter((relic) => relic.role === "decoy").length, 4);
});

test("command exits 0 for the fixture and non-zero for a bad input", () => {
  assert.equal(spawnSync(process.execPath, [checker, fixture]).status, 0);
  assert.equal(spawnSync(process.execPath, [checker, checker]).status, 1);
});

test("rejects a second one-of-a-kind relic", () => {
  rejects((set) => { firstDecoy(set).one_of_a_kind = true; }, /one_of_a_kind.*allowed 1 to 1/);
  rejects((set) => { set.relics.push({ ...original(set), relic_id: "holy_lance_second" }); }, /found 2 item/);
});

test("rejects a respawning original", () => {
  rejects((set) => { original(set).respawns = true; }, /respawns: must be false/);
});

test("rejects a non-repeatable decoy", () => {
  rejects((set) => { firstDecoy(set).repeatable = false; }, /repeatable: must be true/);
});

test("rejects a decoy with no source", () => {
  rejects((set) => { firstDecoy(set).history.sources = []; }, /sources: needs at least 1/);
  rejects((set) => { delete firstDecoy(set).history.sources; }, /missing sources/);
});

test("rejects a decided spawn chance", () => {
  rejects((set) => { original(set).spawn.chance = 0.001; }, /chance: must be null/);
});

test("rejects NFT, chain, and minting fields", () => {
  for (const field of ["nft", "chain_id", "mint"]) {
    rejects((set) => { original(set)[field] = true; }, new RegExp(`unknown field ${field}`));
  }
});
