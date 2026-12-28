import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { buildCoverage, DEFAULT_PATHS, formatCoverage, loadFixtures } from "./check_era_coverage.mjs";

const { test } = process.env.VITEST ? await import("vitest") : await import("node:test");

const CLI = fileURLToPath(new URL("./check_era_coverage.mjs", import.meta.url));
const run = (...args) => spawnSync(process.execPath, [CLI, ...args], { encoding: "utf8" });

const synthetic = () => ({
  layers: { layers: [{ layer_id: "a__past_one" }, { layer_id: "a__future_two" }] },
  enemies: { enemies: [{ enemy_id: "e1", layer_id: "a__past_one" }, { enemy_id: "boss", layer_id: null }] },
  items: { items: [{ item_id: "i1", era_layer_ids: ["a__past_one", "a__future_two"] }, { item_id: "relic", era_layer_ids: [] }] },
  lore: { entries: [{ lore_id: "l1", era_layer_ids: ["a__past_one", "a__past_one"] }] },
});

test("counts per layer, once per record, and lists layers with no lore", () => {
  const report = buildCoverage(synthetic());
  assert.deepEqual(report.layers, [
    { layer_id: "a__past_one", enemies: 1, items: 1, lore: 1 },
    { layer_id: "a__future_two", enemies: 0, items: 1, lore: 0 },
  ]);
  assert.deepEqual(report.layers_without_lore, ["a__future_two"]);
  assert.deepEqual(report.layers_without_enemies, ["a__future_two"]);
  assert.deepEqual(report.layers_without_items, []);
  assert.deepEqual(report.unlinked, { enemies: ["boss"], items: ["relic"], lore: [] });
});

test("reports references to unknown layers instead of dropping them", () => {
  const docs = synthetic();
  docs.lore.entries[0].era_layer_ids = ["a__past_missing"];
  const report = buildCoverage(docs);
  assert.deepEqual(report.unknown_layer_refs, [{ kind: "lore", id: "l1", layer_id: "a__past_missing" }]);
  assert.match(formatCoverage(report), /lore l1 -> a__past_missing/);
});

test("throws on the wrong shape instead of counting zero", () => {
  const cases = [
    (d) => { d.lore = {}; },
    (d) => { d.items.items[0].era_layer_ids = "a__past_one"; },
    (d) => { delete d.enemies.enemies[0].layer_id; },
    (d) => { d.layers.layers.push({ layer_id: "a__past_one" }); },
  ];
  for (const change of cases) {
    const docs = synthetic();
    change(docs);
    assert.throws(() => buildCoverage(docs));
  }
});

test("repo fixtures: 32 layers, every record accounted for", () => {
  const report = buildCoverage(loadFixtures());
  assert.equal(report.layer_count, 32);
  for (const kind of ["enemies", "items"]) {
    const linked = report.layers.reduce((sum, row) => sum + row[kind], 0);
    // ">=" because one item may sit in several layers.
    assert.ok(linked >= report.totals[kind] - report.unlinked[kind].length, kind);
  }
  assert.deepEqual(report.unknown_layer_refs, []);
  // Derived from the lore file, so adding lore later does not break this test.
  const covered = new Set(loadFixtures().lore.entries.flatMap((entry) => entry.era_layer_ids));
  assert.deepEqual(
    report.layers_without_lore,
    report.layers.map((row) => row.layer_id).filter((id) => !covered.has(id)),
  );
});

test("command prints the report, supports --json, and leaves fixtures unchanged", () => {
  const read = () => Object.values(DEFAULT_PATHS).map((path) => readFileSync(path, "utf8"));
  const before = read();
  const text = run();
  assert.equal(text.status, 0, text.stderr);
  assert.match(text.stdout, /Layers with no lore \(\d+\):/);
  const json = run("--json");
  assert.equal(json.status, 0, json.stderr);
  assert.equal(JSON.parse(json.stdout).layers.length, 32);
  assert.equal(run("--bogus").status, 1);
  assert.deepEqual(read(), before);
});
