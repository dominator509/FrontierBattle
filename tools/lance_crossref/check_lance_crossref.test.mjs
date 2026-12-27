import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { checkLanceCrossref, DECOY_IDS, DEFAULT_PATHS, HOLDER_ID, TRUE_LANCE_ID } from "./check_lance_crossref.mjs";

// Runs under vitest (npm test) or node --test.
const { test } = process.env.VITEST ? await import("vitest") : await import("node:test");

const CHECKER = fileURLToPath(new URL("./check_lance_crossref.mjs", import.meta.url));

function load() {
  const [relicSet, eraItems, eraEnemies] = DEFAULT_PATHS.map((path) => JSON.parse(readFileSync(path, "utf8")));
  return { relicSet, eraItems, eraEnemies };
}
const relic = (files, id) => files.relicSet.relics.find((entry) => entry.relic_id === id);
const item = (files, id) => files.eraItems.items.find((entry) => entry.item_id === id);
const boss = (files) => files.eraEnemies.enemies.find((entry) => entry.enemy_id === HOLDER_ID);
const other = (files) => files.eraEnemies.enemies.find((entry) => entry.enemy_id !== HOLDER_ID);

function rejects(change, pattern) {
  const files = load();
  change(files);
  const { errors } = checkLanceCrossref(files.relicSet, files.eraItems, files.eraEnemies);
  assert.match(errors.join("\n"), pattern);
}

test("the current fixtures agree", () => {
  const files = load();
  const { errors, notes } = checkLanceCrossref(files.relicSet, files.eraItems, files.eraEnemies);
  assert.deepEqual(errors, []);
  assert.ok(notes.includes(`${TRUE_LANCE_ID}: spawn.design_intent is worded or listed differently`));
});

test("rejects a lance id that differs between files", () => {
  rejects((f) => { item(f, DECOY_IDS[0]).item_id = "holy_lance_zion"; }, /era items: missing holy_lance_jerusalem/);
  rejects((f) => { relic(f, DECOY_IDS[1]).relic_id = "holy_lance_syria"; }, /relic set: missing holy_lance_antioch/);
  rejects((f) => { boss(f).encounter.relic_id = "holy_lance_real"; }, /unknown lance id holy_lance_real/);
});

test("rejects a missing, repeated or extra lance", () => {
  rejects((f) => { f.relicSet.relics.pop(); }, /relic set: missing holy_lance_vienna/);
  rejects((f) => { f.eraItems.items.push({ ...item(f, TRUE_LANCE_ID) }); }, /holy_lance_true appears more than once/);
  rejects((f) => { f.relicSet.relics.push({ ...relic(f, DECOY_IDS[0]), relic_id: "holy_lance_extra" }); }, /unexpected lance/);
});

test("rejects shared fields that disagree", () => {
  rejects((f) => { item(f, DECOY_IDS[2]).display_name = "Roman Lance"; }, /holy_lance_vatican: display_name differs/);
  rejects((f) => { item(f, TRUE_LANCE_ID).respawns = true; }, /holy_lance_true: respawns differs/);
});

test("rejects a holder that does not match", () => {
  rejects((f) => { item(f, TRUE_LANCE_ID).boss_framing.holder = "Roman centurion"; }, /era items: true lance holder/);
  rejects((f) => { delete relic(f, TRUE_LANCE_ID).game_fiction.holder; }, /relic set: true lance holder/);
  rejects((f) => { boss(f).display_name = "Grave Knight"; }, /not named as the undead Longinus-style boss/);
  rejects((f) => { boss(f).encounter.relic_id = DECOY_IDS[0]; }, /encounter must hold holy_lance_true/);
  rejects((f) => { boss(f).boss_framing = "canon"; }, /must be "proposed"/);
  rejects((f) => { f.eraEnemies.enemies = f.eraEnemies.enemies.filter((e) => e.enemy_id !== HOLDER_ID); }, /found 0/);
});

test("rejects a decoy with its own holder", () => {
  rejects((f) => { item(f, DECOY_IDS[0]).boss_framing = { ...item(f, TRUE_LANCE_ID).boss_framing }; }, /must not have boss_framing/);
  rejects((f) => { relic(f, DECOY_IDS[0]).game_fiction.holder = { ...relic(f, TRUE_LANCE_ID).game_fiction.holder }; }, /must not have a holder/);
});

test("rejects another enemy that drops or holds the true lance", () => {
  const pattern = /only boss_undead_longinus_proposed encounter\.relic_id may reference/;
  rejects((f) => { other(f).drops = [{ item_id: TRUE_LANCE_ID }]; }, pattern);
  rejects((f) => { other(f).encounter = { ...boss(f).encounter }; }, pattern);
  rejects((f) => { other(f).loot_table_id = `loot_${TRUE_LANCE_ID}`; }, pattern);
  rejects((f) => { f.eraEnemies.shared_drops = { [TRUE_LANCE_ID]: 1 }; }, pattern);
});

test("rejects a second copy on the holder or odds on its spawn", () => {
  rejects((f) => { boss(f).drops = [TRUE_LANCE_ID]; }, /may reference holy_lance_true/);
  rejects((f) => { boss(f).encounter.chance = 1; }, /must not set odds/);
  rejects((f) => { boss(f).encounter.spawn_chance = 0.01; }, /spawn_chance must be "undecided"/);
  rejects((f) => { item(f, TRUE_LANCE_ID).spawn.chance = 0.01; }, /era items: true lance spawn chance/);
});

test("allows another enemy to drop a decoy", () => {
  const files = load();
  other(files).drops = [{ item_id: DECOY_IDS[0] }];
  assert.deepEqual(checkLanceCrossref(files.relicSet, files.eraItems, files.eraEnemies).errors, []);
});

test("rejects decoys with the same stat profile, even with different effect text", () => {
  rejects((f) => {
    const { attack, defense, crit_chance } = item(f, DECOY_IDS[0]).stats;
    Object.assign(item(f, DECOY_IDS[1]).stats, { attack, defense, crit_chance });
  }, /same stat profile/);
  rejects((f) => { delete item(f, DECOY_IDS[3]).stats; }, /needs numeric/);
});

test("reports errors, without crashing, on empty input", () => {
  assert.ok(checkLanceCrossref({}, null, []).errors.length > 0);
});

test("command exits 0 on the fixtures and 1 on a mismatch", () => {
  const ok = spawnSync(process.execPath, [CHECKER], { encoding: "utf8" });
  assert.equal(ok.status, 0, ok.stderr);
  const [relicPath, itemsPath] = DEFAULT_PATHS;
  const bad = spawnSync(process.execPath, [CHECKER, relicPath, itemsPath, itemsPath], { encoding: "utf8" });
  assert.equal(bad.status, 1);
});
