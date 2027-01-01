import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const { test } = process.env.VITEST ? await import("vitest") : await import("node:test");
const checker = await import("./check_era_balance.mjs");

const cliPath = fileURLToPath(new URL("./check_era_balance.mjs", import.meta.url));
const enemiesPath = fileURLToPath(new URL("../../content/enemy-fixtures/era_enemies_v0.json", import.meta.url));
const itemsPath = fileURLToPath(new URL("../../content/item-fixtures/era_items_v0.json", import.meta.url));

const sha = (p) => createHash("sha256").update(readFileSync(p)).digest("hex");

function runCli(args) {
  return spawnSync(process.execPath, [cliPath, ...args], { encoding: "utf8" });
}

function withTempFixtures(enemies, items, fn) {
  const dir = mkdtempSync(join(tmpdir(), "era-balance-"));
  try {
    const ep = join(dir, "enemies.json");
    const ip = join(dir, "items.json");
    writeFileSync(ep, typeof enemies === "string" ? enemies : JSON.stringify(enemies));
    writeFileSync(ip, typeof items === "string" ? items : JSON.stringify(items));
    return fn(ep, ip, dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

// Synthetic builders -------------------------------------------------------

function enemy(id, world, era, tier, stats) {
  return {
    enemy_id: id,
    display_name: id,
    layer_id: world && era ? `${world}__${era}_layer` : null,
    world_id: world,
    era,
    tier,
    role: "synthetic",
    status: "proposed",
    stats: { move: 2, range: 1, initiative: 4, ...stats },
    terrain_affinity: [],
    lore_note: "synthetic",
  };
}

function item(id, world, layers, rarity, stats, extra = {}) {
  return {
    item_id: id,
    display_name: id,
    item_kind: "trinket",
    role: layers.length ? "era_item" : "decoy",
    rarity,
    world_id: world,
    era_layer_ids: layers,
    stats: { status: "proposed", special_effect: "Proposed: synthetic.", ...stats },
    status: "proposed",
    ...extra,
  };
}

// Baseline standard enemy strength: hp 10 + 3*3 + 2*2 + 2 + 1.5 + 4 = 30.5
const baseEnemyStats = { hp: 10, attack: 3, defense: 2 };

function syntheticEnemies() {
  const worlds = ["w1", "w2", "w3", "w4"];
  const list = [];
  for (const w of worlds) {
    for (const era of ["past", "future"]) {
      list.push(enemy(`${w}_${era}_a`, w, era, "standard", baseEnemyStats));
      list.push(enemy(`${w}_${era}_b`, w, era, "standard", { hp: 11, attack: 3, defense: 2 }));
    }
  }
  return { schema_version: "synthetic", enemies: list };
}

function syntheticItems() {
  const worlds = ["w1", "w2", "w3", "w4"];
  const list = [];
  for (const w of worlds) {
    list.push(item(`${w}_past_item`, w, [`${w}__past_layer`], "uncommon", { attack: 3, defense: 3, crit_chance: 0.02 }));
    list.push(item(`${w}_future_item`, w, [`${w}__future_layer`], "uncommon", { attack: 4, defense: 3, crit_chance: 0.02 }));
  }
  return { schema_version: "synthetic", items: list };
}

const ids = (rows, key) => rows.map((r) => r[key]).sort();

// Real fixtures --------------------------------------------------------------

test("real unedited fixtures: report runs, reads both fixtures, and leaves them byte-identical", () => {
  const before = [sha(enemiesPath), sha(itemsPath)];
  const report = checker.loadAndAnalyze();
  assert.equal(report.counts.enemies, 65);
  assert.equal(report.counts.items, 39);
  assert.equal(report.counts.pockets, 32);
  assert.equal(report.counts.enemies_unplaced, 1);
  assert.equal(report.counts.items_unplaced, 5);
  assert.deepEqual([sha(enemiesPath), sha(itemsPath)], before);

  const cli = runCli([]);
  assert.equal(cli.status, 0, cli.stderr);
  assert.match(cli.stdout, /Outlier rule:/);
  assert.match(cli.stdout, /modified z-score/);
  assert.match(cli.stdout, /1\.5\*IQR/);
  assert.deepEqual([sha(enemiesPath), sha(itemsPath)], before);
});

test("real unedited fixtures: worst findings carry the expected entry ids", () => {
  const report = checker.loadAndAnalyze();
  const w = report.worst_findings;
  assert.deepEqual(ids(w.item_power_outliers, "item_id"), [
    "dreadnought_foundry_hull_plate",
    "holy_lance_true",
  ]);
  assert.ok(w.item_power_outliers.every((x) => x.direction === "high"));
  assert.deepEqual(
    w.enemy_strength_pocket_outliers.map((p) => [p.pocket, p.direction]),
    [["alpha_draconis_thuban/future", "high"]],
  );
  assert.deepEqual(w.enemy_strength_pocket_outliers[0].enemy_ids.slice().sort(), [
    "era_dreadnought_foundry_marshal",
    "era_foundry_assembly_drone",
  ]);
  const enemyIds = ids(w.enemy_strength_outliers, "enemy_id");
  assert.equal(enemyIds.length, 20);
  assert.ok(enemyIds.includes("era_obsidian_forge_legionary"));
  assert.ok(enemyIds.includes("era_decay_swarm"));
  assert.ok(w.enemy_strength_outliers.some((x) => x.direction === "low"));
  assert.ok(w.enemy_strength_outliers.some((x) => x.direction === "high"));
  // Global relics and the unplaced boss are listed separately, not dropped.
  assert.deepEqual(ids(report.unplaced.items, "item_id"), [
    "holy_lance_antioch",
    "holy_lance_jerusalem",
    "holy_lance_true",
    "holy_lance_vatican",
    "holy_lance_vienna",
  ]);
  assert.deepEqual(ids(report.unplaced.enemies, "enemy_id"), ["boss_undead_cursed_thief_proposed"]);
});

test("real fixtures: --json emits parseable JSON with the rule and per world/era pockets", () => {
  const cli = runCli(["--json"]);
  assert.equal(cli.status, 0, cli.stderr);
  const parsed = JSON.parse(cli.stdout);
  assert.equal(parsed.checker, "era_balance.v0");
  assert.match(parsed.rule, /Enemy strength = 1\*hp/);
  assert.equal(parsed.pockets.length, 32);
  for (const p of parsed.pockets) {
    assert.ok(typeof p.world_id === "string" && (p.era === "past" || p.era === "future"), p.pocket);
  }
  const strict = runCli(["--json", "--fail-on-outliers"]);
  assert.equal(strict.status, 2);
  JSON.parse(strict.stdout);
});

// Scoring --------------------------------------------------------------------

test("composite scores use the documented weights", () => {
  assert.equal(checker.enemyStrength({ hp: 10, attack: 3, defense: 2, move: 2, range: 1, initiative: 4 }), 30.5);
  assert.equal(checker.itemPower({ attack: 14, defense: 4, crit_chance: 0.05 }), 19);
  assert.equal(checker.eraFromLayerId("earth_ancient_greece__past_classical_agora"), "past");
  assert.equal(checker.eraFromLayerId("sirius__future_gravitic_sanctuary"), "future");
  assert.equal(checker.eraFromLayerId("no_era_here"), null);
});

test("median, quartiles and modified z-score are deterministic", () => {
  assert.equal(checker.median([3, 1, 2]), 2);
  assert.equal(checker.median([4, 1, 2, 3]), 2.5);
  assert.equal(checker.quantile([1, 2, 3, 4], 0.25), 1.75);
  const v = checker.evaluate(100, [10, 10, 11, 9, 10, 10]);
  assert.equal(v.outlier, true);
  assert.equal(v.direction, "high");
  const small = checker.evaluate(100, [10, 11, 9]);
  assert.equal(small.evaluated, false);
  assert.equal(small.outlier, false);
});

// Synthetic outlier detection ------------------------------------------------

test("synthetic: flags high and low enemy strength outliers against same-tier peers", () => {
  const enemies = syntheticEnemies();
  enemies.enemies.push(enemy("synth_enemy_high", "w1", "past", "standard", { hp: 60, attack: 12, defense: 8 }));
  enemies.enemies.push(enemy("synth_enemy_low", "w2", "future", "standard", { hp: 1, attack: 0, defense: 0, move: 1, initiative: 1 }));
  // An elite with ordinary elite stats must not be compared against standard peers.
  for (const w of ["w1", "w2", "w3", "w4"]) enemies.enemies.push(enemy(`${w}_elite`, w, "future", "elite", { hp: 20, attack: 5, defense: 5 }));
  const report = checker.analyze(enemies, syntheticItems());
  const out = report.worst_findings.enemy_strength_outliers;
  const high = out.find((x) => x.enemy_id === "synth_enemy_high");
  const low = out.find((x) => x.enemy_id === "synth_enemy_low");
  assert.ok(high, "high enemy outlier not flagged");
  assert.equal(high.direction, "high");
  assert.equal(high.peer_group, "tier=standard");
  assert.ok(low, "low enemy outlier not flagged");
  assert.equal(low.direction, "low");
  assert.ok(!out.some((x) => x.tier === "elite"), "elite peers should not be flagged");
  const pocket = report.pockets.find((p) => p.pocket === "w1/past");
  assert.ok(pocket.enemies.some((e) => e.enemy_id === "synth_enemy_high" && e.outlier));
});

test("synthetic: flags high and low item power outliers against same-rarity era-linked peers", () => {
  const items = syntheticItems();
  items.items.push(item("synth_item_high", "w3", ["w3__past_layer"], "uncommon", { attack: 30, defense: 20, crit_chance: 0.2 }));
  items.items.push(item("synth_item_low", "w4", ["w4__future_layer"], "uncommon", { attack: 0, defense: 0, crit_chance: 0 }));
  const report = checker.analyze(syntheticEnemies(), items);
  const out = report.worst_findings.item_power_outliers;
  const high = out.find((x) => x.item_id === "synth_item_high");
  const low = out.find((x) => x.item_id === "synth_item_low");
  assert.ok(high, "high item outlier not flagged");
  assert.equal(high.direction, "high");
  assert.deepEqual(high.placements, ["w3/past"]);
  assert.ok(low, "low item outlier not flagged");
  assert.equal(low.direction, "low");
  assert.deepEqual(low.placements, ["w4/future"]);
});

test("synthetic: per world/era grouping flags pockets whose mean strength or power is unusually high or low", () => {
  const enemies = syntheticEnemies();
  // w1/past becomes a strong pocket; w2/past becomes a weak pocket.
  for (const e of enemies.enemies) {
    if (e.world_id === "w1" && e.era === "past") e.stats.hp += 40;
    if (e.world_id === "w2" && e.era === "past") e.stats = { ...e.stats, hp: 1, attack: 0, defense: 0 };
  }
  const items = syntheticItems();
  for (const it of items.items) {
    if (it.item_id === "w3_future_item") it.stats = { ...it.stats, attack: 40, defense: 30 };
    if (it.item_id === "w4_past_item") it.stats = { ...it.stats, attack: 0, defense: 0, crit_chance: 0 };
  }
  // Extra pockets so the pocket comparison group is large enough and mostly uniform.
  for (const w of ["w5", "w6", "w7"]) {
    for (const era of ["past", "future"]) {
      enemies.enemies.push(enemy(`${w}_${era}_a`, w, era, "standard", baseEnemyStats));
      enemies.enemies.push(enemy(`${w}_${era}_b`, w, era, "standard", { hp: 11, attack: 3, defense: 2 }));
      items.items.push(item(`${w}_${era}_item`, w, [`${w}__${era}_layer`], "uncommon", { attack: 3, defense: 3, crit_chance: 0.02 }));
    }
  }
  const report = checker.analyze(enemies, items);
  assert.equal(report.counts.pockets, 14);
  const ep = report.worst_findings.enemy_strength_pocket_outliers.map((p) => [p.pocket, p.direction]);
  assert.deepEqual(ep.filter((x) => x[0] === "w1/past"), [["w1/past", "high"]]);
  assert.deepEqual(ep.filter((x) => x[0] === "w2/past"), [["w2/past", "low"]]);
  const ip = report.worst_findings.item_power_pocket_outliers.map((p) => [p.pocket, p.direction]);
  assert.deepEqual(ip.filter((x) => x[0] === "w3/future"), [["w3/future", "high"]]);
  assert.deepEqual(ip.filter((x) => x[0] === "w4/past"), [["w4/past", "low"]]);
  // Pocket membership is grouped by world and era parsed from the layer id.
  const w3f = report.pockets.find((p) => p.pocket === "w3/future");
  assert.deepEqual(w3f.items.map((i) => i.item_id), ["w3_future_item"]);
  assert.equal(w3f.enemies.length, 2);
});

test("synthetic: within one world/era pocket, entries are compared with each other when the pocket has at least 4", () => {
  const enemies = syntheticEnemies();
  enemies.enemies.push(enemy("w1_past_c", "w1", "past", "standard", baseEnemyStats));
  enemies.enemies.push(enemy("w1_past_d", "w1", "past", "standard", baseEnemyStats));
  enemies.enemies.push(enemy("w1_past_spike", "w1", "past", "elite", { hp: 70, attack: 12, defense: 9 }));
  const report = checker.analyze(enemies, syntheticItems());
  const p = report.pockets.find((x) => x.pocket === "w1/past");
  assert.equal(p.enemy_count, 5);
  assert.ok(p.within_pocket_evaluated);
  assert.deepEqual(p.within_pocket_enemy_outliers, ["w1_past_spike"]);
});

test("synthetic: items without a world/era (global relics) and multi-layer items are handled", () => {
  const items = syntheticItems();
  items.items.push(item("global_relic_a", null, [], "rare", { attack: 30, defense: 15, crit_chance: 0.1 }));
  items.items.push(item("global_relic_b", null, [], "rare", { attack: 31, defense: 15, crit_chance: 0.1 }));
  items.items.push(item("global_relic_c", null, [], "rare", { attack: 30, defense: 16, crit_chance: 0.1 }));
  items.items.push(item("global_relic_d", null, [], "rare", { attack: 29, defense: 15, crit_chance: 0.1 }));
  items.items.push(item("global_relic_huge", null, [], "unique", { attack: 90, defense: 40, crit_chance: 0.3 }));
  items.items.push(item("multi_layer_item", "w2", ["w2__past_layer", "w2__future_layer"], "uncommon", { attack: 3, defense: 3, crit_chance: 0.02 }));
  items.items.push({ item_id: "no_stats_shape_ok", rarity: "common", era_layer_ids: [], world_id: null, stats: { attack: 1, defense: 1, crit_chance: 0 }, unexpected_extra_field: { nested: true } });
  const report = checker.analyze(syntheticEnemies(), items);
  assert.equal(report.counts.items_unplaced, 6);
  const unplaced = ids(report.unplaced.items, "item_id");
  assert.ok(unplaced.includes("global_relic_huge"));
  assert.ok(!unplaced.includes("multi_layer_item"));
  // The unique relic's rarity group is too small, so it falls back to all unplaced items.
  const huge = report.entries.items.find((i) => i.item_id === "global_relic_huge");
  assert.equal(huge.peer_group_fallback, true);
  assert.equal(huge.outlier, true);
  assert.equal(huge.direction, "high");
  // Global relics never enter pocket means.
  for (const p of report.pockets) assert.ok(!p.items.some((i) => i.item_id.startsWith("global_relic")));
  const multi = report.entries.items.find((i) => i.item_id === "multi_layer_item");
  assert.deepEqual(multi.placements, ["w2/past", "w2/future"]);
  assert.ok(report.pockets.find((p) => p.pocket === "w2/past").items.some((i) => i.item_id === "multi_layer_item"));
  assert.ok(report.pockets.find((p) => p.pocket === "w2/future").items.some((i) => i.item_id === "multi_layer_item"));
});

test("synthetic: unplaced enemies are scored, listed separately, and kept out of pockets", () => {
  const enemies = syntheticEnemies();
  enemies.enemies.push(enemy("unplaced_boss", null, null, "boss", { hp: 56, attack: 10, defense: 7 }));
  const report = checker.analyze(enemies, syntheticItems());
  assert.equal(report.counts.enemies_unplaced, 1);
  assert.deepEqual(ids(report.unplaced.enemies, "enemy_id"), ["unplaced_boss"]);
  assert.equal(report.counts.pockets, 8);
});

// Malformed input and exit codes ---------------------------------------------

test("malformed input exits 1 with an error message", () => {
  withTempFixtures("{not json", syntheticItems(), (ep, ip) => {
    const r = runCli(["--enemies", ep, "--items", ip]);
    assert.equal(r.status, 1);
    assert.match(r.stderr, /not valid JSON/);
  });
  withTempFixtures(syntheticEnemies(), syntheticItems(), (ep, ip, dir) => {
    const missing = runCli(["--enemies", join(dir, "does-not-exist.json"), "--items", ip]);
    assert.equal(missing.status, 1);
    assert.match(missing.stderr, /cannot read enemy file/);
  });
  const badStats = syntheticEnemies();
  badStats.enemies[0].stats.hp = "ten";
  withTempFixtures(badStats, syntheticItems(), (ep, ip) => {
    const r = runCli(["--enemies", ep, "--items", ip]);
    assert.equal(r.status, 1);
    assert.match(r.stderr, /stats\.hp must be a finite number/);
  });
  withTempFixtures(syntheticEnemies(), { schema_version: "x", items: "nope" }, (ep, ip) => {
    const r = runCli(["--enemies", ep, "--items", ip]);
    assert.equal(r.status, 1);
    assert.match(r.stderr, /"items" array/);
  });
  const noId = syntheticItems();
  delete noId.items[0].item_id;
  withTempFixtures(syntheticEnemies(), noId, (ep, ip) => {
    const r = runCli(["--enemies", ep, "--items", ip]);
    assert.equal(r.status, 1);
    assert.match(r.stderr, /no item_id/);
  });
  const unknown = runCli(["--bogus"]);
  assert.equal(unknown.status, 1);
  assert.match(unknown.stderr, /unknown argument/);
});

test("exit codes: 0 for a clean synthetic report, 2 only with --fail-on-outliers when outliers exist", () => {
  withTempFixtures(syntheticEnemies(), syntheticItems(), (ep, ip) => {
    const clean = runCli(["--enemies", ep, "--items", ip, "--fail-on-outliers"]);
    assert.equal(clean.status, 0, clean.stderr);
    assert.match(clean.stdout, /outliers total 0/);
  });
  const enemies = syntheticEnemies();
  enemies.enemies.push(enemy("synth_enemy_high", "w1", "past", "standard", { hp: 60, attack: 12, defense: 8 }));
  withTempFixtures(enemies, syntheticItems(), (ep, ip) => {
    const report = runCli(["--enemies", ep, "--items", ip]);
    assert.equal(report.status, 0, report.stderr);
    assert.match(report.stdout, /HIGH synth_enemy_high/);
    const strict = runCli(["--enemies", ep, "--items", ip, "--fail-on-outliers"]);
    assert.equal(strict.status, 2);
  });
  const help = runCli(["--help"]);
  assert.equal(help.status, 0);
  assert.match(help.stdout, /--fail-on-outliers/);
});

// Cases moved from check_era_balance.gaps.test.mjs (PR #102 gaps, closed for ops-hub #411).
// A rejection is an InputError; outlier findings are reports, not rejections.
const gapLoad = (path) => JSON.parse(readFileSync(new URL(`../../content/${path}`, import.meta.url), "utf8"));
const gapMake = () => ({
  enemies: gapLoad("enemy-fixtures/era_enemies_v0.json"),
  items: gapLoad("item-fixtures/era_items_v0.json"),
});
function gapErrors({ enemies, items }) {
  try {
    checker.analyze(enemies, items);
    return [];
  } catch (error) {
    if (error.name !== "InputError") throw error;
    return [error.message];
  }
}
const gapEnemy = (d) => d.enemies.enemies.find((e) => e.layer_id !== null);
const gapItem = (d) => d.items.items.find((i) => i.era_layer_ids.length > 0);

const closedGaps = [
  {
    name: "the enemy list is empty",
    change: (d) => { d.enemies.enemies = []; },
  },
  {
    name: "the item list is empty",
    change: (d) => { d.items.items = []; },
  },
  {
    name: "an enemy has negative hp",
    change: (d) => { gapEnemy(d).stats.hp = -50; },
  },
  {
    name: "an item's crit_chance is 5 (500%)",
    change: (d) => { gapItem(d).stats.crit_chance = 5; },
  },
  {
    name: "an enemy has an unknown tier",
    change: (d) => { gapEnemy(d).tier = "legendary"; },
  },
  {
    name: "an item has no rarity",
    change: (d) => { delete gapItem(d).rarity; },
  },
  {
    name: "an enemy's era is neither past nor future",
    change: (d) => { gapEnemy(d).era = "present"; },
  },
  {
    name: "an enemy's world_id does not match its layer",
    change: (d) => { gapEnemy(d).world_id = "atlantis"; },
  },
  {
    name: "an item's world_id does not match its layer",
    change: (d) => { gapItem(d).world_id = "atlantis"; },
  },
  {
    name: "an item's layer id has no past or future, so it silently drops out of its pocket",
    change: (d) => { gapItem(d).era_layer_ids = ["alpha_primus__nowhere"]; },
  },
  {
    name: "an item's era_layer_ids is a string, not a list",
    change: (d) => { gapItem(d).era_layer_ids = gapItem(d).era_layer_ids[0]; },
  },
  {
    name: "an item lists the same layer twice and is counted twice",
    change: (d) => { const i = gapItem(d); i.era_layer_ids = [i.era_layer_ids[0], i.era_layer_ids[0]]; },
  },
];

for (const gap of closedGaps) {
  test(`rejects: ${gap.name}`, () => {
    const data = gapMake();
    gap.change(data);
    assert.ok(gapErrors(data).length > 0, `checker accepted invalid data: ${gap.name}`);
  });
}
