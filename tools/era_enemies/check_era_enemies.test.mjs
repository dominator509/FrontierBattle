// Tests for the Frontier Battle era enemy checker (ops-hub #394, PR 2).
// Runs under vitest (npm test) or Node's test runner (node --test).
const { test } = process.env.VITEST ? await import("vitest") : await import("node:test");
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import {
  DEFAULT_FIXTURE,
  DEFAULT_LAYERS,
  canonicalLayerIds,
  extractLayerIds,
  resolveLayerIds,
  validateEraEnemies,
} from "./check_era_enemies.mjs";

const CHECKER = fileURLToPath(new URL("./check_era_enemies.mjs", import.meta.url));

function loadFixture() {
  return JSON.parse(readFileSync(DEFAULT_FIXTURE, "utf8"));
}

function layerIds() {
  return resolveLayerIds().ids;
}

function clone(value) {
  return structuredClone(value);
}

function enemyIndex(data, predicate) {
  const i = data.enemies.findIndex(predicate);
  assert.ok(i >= 0, "expected an enemy matching the test predicate");
  return i;
}

test("accepts the real era enemies fixture", () => {
  const data = loadFixture();
  const result = validateEraEnemies(data, layerIds());
  assert.deepEqual(result.errors, []);
  assert.equal(result.ok, true);
  assert.equal(result.coveredLayerCount, 32);
  const boss = data.enemies.find((e) => e.enemy_id === "boss_undead_cursed_thief_proposed");
  assert.ok(boss, "proposed undead cursed thief boss is present");
  assert.equal(boss.status, "proposed");
  assert.equal(boss.encounter.relic_id, "holy_lance_true");
  assert.equal(boss.encounter.spawn_chance, "undecided");
  for (const tier of ["standard", "elite", "boss"]) {
    assert.equal(data.stat_ranges[tier] !== undefined, true);
  }
  assert.equal(data.stat_ranges.status, "proposed");
});

test("keeps the proposed lance holder unplaced", () => {
  const data = loadFixture();
  const boss = data.enemies.find((e) => e.enemy_id === "boss_undead_cursed_thief_proposed");
  assert.equal(boss.layer_id, null);
  boss.layer_id = "earth_ancient_greece__past_classical_agora";
  const result = validateEraEnemies(data, layerIds());
  assert.ok(result.errors.some((e) => e.includes("must stay unplaced")), result.errors.join("\n"));
});

test("canonical allowlist matches PR 1 layer ids when the PR 1 fixture is present", () => {
  const canonical = canonicalLayerIds();
  assert.equal(canonical.length, 32);
  assert.equal(new Set(canonical).size, 32);
  if (existsSync(DEFAULT_LAYERS)) {
    const fromPr1 = extractLayerIds(JSON.parse(readFileSync(DEFAULT_LAYERS, "utf8")));
    assert.deepEqual([...fromPr1].sort(), [...canonical].sort());
  }
});

test("rejects an enemy pointing to a layer not in PR 1", () => {
  const data = clone(loadFixture());
  const i = enemyIndex(data, (e) => e.tier === "standard");
  data.enemies[i].layer_id = "unknown_world__past_nowhere";
  const result = validateEraEnemies(data, layerIds());
  assert.equal(result.ok, false);
  assert.ok(result.errors.some((e) => e.includes("not in the PR 1 era layer set")), result.errors.join("\n"));
});

test("rejects a duplicate enemy id", () => {
  const data = clone(loadFixture());
  data.enemies[1].enemy_id = data.enemies[0].enemy_id;
  const result = validateEraEnemies(data, layerIds());
  assert.equal(result.ok, false);
  assert.ok(result.errors.some((e) => e.includes("duplicate enemy_id")), result.errors.join("\n"));
});

test("rejects a stat below the stated range for its tier", () => {
  const data = clone(loadFixture());
  const i = enemyIndex(data, (e) => e.tier === "standard");
  data.enemies[i].stats.hp = data.stat_ranges.standard.hp.min - 1;
  const result = validateEraEnemies(data, layerIds());
  assert.equal(result.ok, false);
  assert.ok(result.errors.some((e) => e.includes("below the standard range")), result.errors.join("\n"));
});

test("rejects a stat above the stated range for its tier", () => {
  const data = clone(loadFixture());
  const i = enemyIndex(data, (e) => e.tier === "elite");
  data.enemies[i].stats.attack = data.stat_ranges.elite.attack.max + 1;
  const result = validateEraEnemies(data, layerIds());
  assert.equal(result.ok, false);
  assert.ok(result.errors.some((e) => e.includes("above the elite range")), result.errors.join("\n"));
});

test("rejects a missing stat", () => {
  const data = clone(loadFixture());
  const i = enemyIndex(data, (e) => e.tier === "boss");
  delete data.enemies[i].stats.initiative;
  const result = validateEraEnemies(data, layerIds());
  assert.equal(result.ok, false);
  assert.ok(result.errors.some((e) => e.includes("missing stat") || e.includes('missing required field "initiative"')), result.errors.join("\n"));
});

test("rejects negative, non-numeric, unknown tier, and forbidden NFT/chain/minting fields", () => {
  const base = loadFixture();
  const ids = layerIds();

  const negative = clone(base);
  negative.enemies[0].stats.defense = -1;
  const negativeResult = validateEraEnemies(negative, ids);
  assert.equal(negativeResult.ok, false);
  assert.ok(negativeResult.errors.some((e) => e.includes("negative stat")), negativeResult.errors.join("\n"));

  const nonNumeric = clone(base);
  nonNumeric.enemies[0].stats.move = "fast";
  const nonNumericResult = validateEraEnemies(nonNumeric, ids);
  assert.equal(nonNumericResult.ok, false);
  assert.ok(nonNumericResult.errors.some((e) => e.includes("non-numeric") || e.includes("must be of type integer")), nonNumericResult.errors.join("\n"));

  const unknownTier = clone(base);
  unknownTier.enemies[0].tier = "legendary";
  const tierResult = validateEraEnemies(unknownTier, ids);
  assert.equal(tierResult.ok, false);
  assert.ok(tierResult.errors.some((e) => e.includes("unknown tier") || e.includes("must be one of")), tierResult.errors.join("\n"));

  const forbidden = clone(base);
  forbidden.enemies[0].nft_token_id = "1";
  forbidden.enemies[0].minting = { chain: "none" };
  const forbiddenResult = validateEraEnemies(forbidden, ids);
  assert.equal(forbiddenResult.ok, false);
  assert.ok(forbiddenResult.errors.some((e) => e.includes("forbidden NFT/chain/minting field")), forbiddenResult.errors.join("\n"));
});

test("command exits 0 for the fixture and non-zero for bad input", () => {
  const ok = spawnSync(process.execPath, [CHECKER], { encoding: "utf8" });
  assert.equal(ok.status, 0, ok.stderr || ok.stdout);
  assert.match(ok.stdout, /era_enemies check ok/);

  const dir = mkdtempSync(join(tmpdir(), "era-enemies-"));
  const badPath = join(dir, "bad.json");
  const bad = clone(loadFixture());
  bad.enemies[0].layer_id = "not_a_pr1_layer__past_void";
  writeFileSync(badPath, JSON.stringify(bad));
  const badRun = spawnSync(process.execPath, [CHECKER, badPath], { encoding: "utf8" });
  assert.notEqual(badRun.status, 0);
  assert.match(badRun.stderr, /not in the PR 1 era layer set/);

  const layersPath = join(dir, "layers.json");
  writeFileSync(layersPath, JSON.stringify({ layers: canonicalLayerIds().map((layer_id) => ({ layer_id })) }));
  const viaFlag = spawnSync(process.execPath, [CHECKER, "--layers", layersPath], { encoding: "utf8" });
  assert.equal(viaFlag.status, 0, viaFlag.stderr || viaFlag.stdout);
  assert.match(viaFlag.stdout, /layers file/);
});
