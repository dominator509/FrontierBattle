// Tests for tools/era_zones/check_era_layers.mjs (ops-hub #394, PR 1).
// Runs under both Vitest (npm test) and Node's built-in test runner (node --test).
const { test } = process.env.VITEST ? await import("vitest") : await import("node:test");
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import {
  validateEraLayers,
  loadValidWorldIds,
  DEFAULT_FIXTURE,
  SCHEMA_PATH,
} from "./check_era_layers.mjs";

const CHECKER = fileURLToPath(new URL("./check_era_layers.mjs", import.meta.url));

function loadFixture() {
  return JSON.parse(readFileSync(DEFAULT_FIXTURE, "utf8"));
}
const validIds = loadValidWorldIds();

function expectRejected(data, pattern) {
  const result = validateEraLayers(data, validIds);
  assert.equal(result.ok, false, "expected validation to fail");
  assert.ok(
    result.errors.some((e) => pattern.test(e)),
    `expected an error matching ${pattern}, got:\n${result.errors.join("\n")}`,
  );
  return result;
}

test("canon package yields the 16 Parallax-approved non-dev worlds", () => {
  assert.equal(validIds.length, 16);
  assert.ok(!validIds.includes("dev_world_01"));
  assert.ok(validIds.includes("alpha_primus"));
  assert.ok(validIds.includes("machine_forge_synthetic_network"));
});

test("real era_layers_v0 fixture passes", () => {
  const data = loadFixture();
  const result = validateEraLayers(data, validIds);
  assert.deepEqual(result.errors, []);
  assert.equal(result.ok, true);
  assert.equal(data.layers.length, 32);
  assert.equal(result.worldCount, 16);
});

test("fixture uses the shared layer_id contract (one past and one future per world)", () => {
  const data = loadFixture();
  const ids = new Set(data.layers.map((l) => l.layer_id));
  for (const expected of [
    "alpha_primus__past_origin_citadel",
    "alpha_primus__future_ascendant_spire",
    "nibiru__past_ekur_founding",
    "sirius__future_gravitic_sanctuary",
    "machine_forge_synthetic_network__past_substrate_zero",
    "machine_forge_synthetic_network__future_autonomous_mesh",
  ]) {
    assert.ok(ids.has(expected), `missing ${expected}`);
  }
  for (const l of data.layers) {
    assert.equal(l.status, "proposed");
    assert.equal(l.grants_unique_reward, false);
    assert.equal(l.rewrites_core_canon, false);
  }
});

test("schema file is valid JSON and declares the Parallax rules", () => {
  const schema = JSON.parse(readFileSync(SCHEMA_PATH, "utf8"));
  const rules = schema.properties.parallax_collider_rules;
  assert.equal(rules.properties.approved_content_records_only.const, true);
  assert.equal(rules.properties.paradox_managed_time_travel.const, true);
  assert.equal(rules.properties.rewrites_core_canon.const, false);
});

test("rejects an unknown world id", () => {
  const data = loadFixture();
  data.layers[0].world_id = "atlantis_unknown";
  expectRejected(data, /unknown world_id "atlantis_unknown"/);
});

test("rejects the dev world, which is not a Parallax-approved destination", () => {
  const data = loadFixture();
  data.layers[0].world_id = "dev_world_01";
  expectRejected(data, /unknown world_id "dev_world_01"/);
});

test("rejects a duplicate layer id", () => {
  const data = loadFixture();
  data.layers[1].layer_id = data.layers[0].layer_id;
  expectRejected(data, /duplicate layer_id/);
});

test("rejects a layer that grants a unique reward", () => {
  const data = loadFixture();
  data.layers[2].grants_unique_reward = true;
  expectRejected(data, /grants_unique_reward/);
});

test("rejects a reward entry marked unique or one-of-a-kind", () => {
  const a = loadFixture();
  a.layers[3].rewards = [{ reward_id: "holy_lance_true", unique: true }];
  expectRejected(a, /unique\/one-of-a-kind/);

  const b = loadFixture();
  b.layers[4].rewards = [{ reward_id: "some_spear", rarity: "one_of_a_kind" }];
  expectRejected(b, /unique\/one-of-a-kind/);
});

test("rejects unique reward duplication through loops", () => {
  const data = loadFixture();
  data.layers[5].unique_reward_duplication_allowed = true;
  expectRejected(data, /unique_reward_duplication_allowed/);
});

test("rejects rewriting core canon", () => {
  const data = loadFixture();
  data.layers[6].rewrites_core_canon = true;
  expectRejected(data, /rewrites_core_canon/);

  const root = loadFixture();
  root.parallax_collider_rules.rewrites_core_canon = true;
  expectRejected(root, /rewrites_core_canon/);
});

test("rejects approved_content_records_only or paradox_managed_time_travel not true", () => {
  const a = loadFixture();
  a.parallax_collider_rules.approved_content_records_only = false;
  expectRejected(a, /approved_content_records_only must be true/);

  const b = loadFixture();
  b.layers[7].paradox_managed_time_travel = false;
  expectRejected(b, /paradox_managed_time_travel must be true/);
});

test("rejects missing required fields", () => {
  const a = loadFixture();
  delete a.layers[8].layer_id;
  expectRejected(a, /missing required field "layer_id"/);

  const b = loadFixture();
  delete b.parallax_collider_rules;
  expectRejected(b, /missing required field "parallax_collider_rules"/);

  const c = loadFixture();
  delete c.layers;
  expectRejected(c, /missing required field "layers"/);

  const d = loadFixture();
  delete d.layers[9].late_game_unlock;
  expectRejected(d, /missing required field "late_game_unlock"/);
});

test("rejects forbidden NFT/chain/minting fields", () => {
  const data = loadFixture();
  data.layers[10].nft_token_id = "1";
  expectRejected(data, /forbidden NFT\/chain\/minting field/);

  const b = loadFixture();
  b.layers[11].minting = { enabled: true };
  expectRejected(b, /forbidden NFT\/chain\/minting field/);
});

test("rejects a world missing its future layer", () => {
  const data = loadFixture();
  data.layers = data.layers.filter((l) => l.layer_id !== "sirius__future_gravitic_sanctuary");
  expectRejected(data, /world "sirius": expected exactly 1 past and 1 future layer/);
});

test("CLI exits 0 on the real fixture and non-zero on invalid input", () => {
  const ok = spawnSync(process.execPath, [CHECKER], { encoding: "utf8" });
  assert.equal(ok.status, 0, ok.stderr);
  assert.match(ok.stdout, /era_layers check ok: 32 layers across 16 worlds/);

  const dir = mkdtempSync(join(tmpdir(), "era-layers-"));
  try {
    const bad = loadFixture();
    bad.layers[0].world_id = "nowhere";
    const badPath = join(dir, "bad.json");
    writeFileSync(badPath, JSON.stringify(bad));
    const res = spawnSync(process.execPath, [CHECKER, badPath], { encoding: "utf8" });
    assert.notEqual(res.status, 0);
    assert.match(res.stderr, /unknown world_id "nowhere"/);

    const missing = spawnSync(process.execPath, [CHECKER, join(dir, "missing.json")], { encoding: "utf8" });
    assert.notEqual(missing.status, 0);
    assert.match(missing.stderr, /cannot read fixture/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
