import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

import { checkSpearThiefRumors, loadSpearThiefRumors } from "./check_spear_thief_rumors.mjs";

const { test } = process.env.VITEST ? await import("vitest") : await import("node:test");

const CLI = fileURLToPath(new URL("./check_spear_thief_rumors.mjs", import.meta.url));

// Errors after one change to a copy of the real fixtures.
function errorsAfter(change) {
  const { fixture, quest } = loadSpearThiefRumors();
  change(fixture, quest);
  return checkSpearThiefRumors(fixture, quest).errors.join("\n");
}
const first = (f) => f.rumors[0];
const asHistory = (f, extra) => Object.assign(first(f), { content_kind: "history", text: "A sourced note.", source_url: "https://example.org/page" }, extra);

test("real fixtures pass and every rumor is fiction", () => {
  const { fixture, quest } = loadSpearThiefRumors();
  const result = checkSpearThiefRumors(fixture, quest);
  assert.deepEqual(result.errors, []);
  assert.equal(result.fictionCount, result.rumorCount);
});

test("keeps it an optional side quest with the thief as villain", () => {
  assert.match(errorsAfter((f) => { f.required_for_main_story = true; }), /required_for_main_story/);
  assert.match(errorsAfter((f) => { f.quest_type = "main_quest"; }), /quest_type/);
  assert.match(errorsAfter((f, q) => { q.boss.is_longinus = true; }), /not Longinus/);
});

test("rejects Longinus as the villain", () => {
  for (const line of [
    "Longinus rose from the tomb.",
    "The undead thief is Longinus.",
    "Beware Longinus, who took the offerings.",
    "They say it is Longinus himself.",
  ]) {
    assert.match(errorsAfter((f) => { first(f).text = line; }), /not the villain/, line);
  }
  for (const line of ["He stole the spear of Longinus.", "He fled with Longinus's spear.", "It is the thief, not Longinus."]) {
    assert.equal(errorsAfter((f) => { first(f).text = line; }), "", line);
  }
});

test("history needs an HTTPS source and stays apart from the fiction", () => {
  assert.equal(errorsAfter((f) => asHistory(f)), "");
  for (const source_url of [undefined, "", "http://example.org", "https://", "https:///page"]) {
    assert.match(errorsAfter((f) => asHistory(f, { source_url })), /HTTPS source/, String(source_url));
  }
  assert.match(errorsAfter((f) => asHistory(f, { text: "The cursed thief really lived." })), /retell/);
  assert.match(errorsAfter((f) => { first(f).source_url = "https://example.org"; }), /unexpected source_url/);
  assert.match(errorsAfter((f) => { first(f).content_kind = "legend"; }), /content_kind/);
  assert.match(errorsAfter((f) => { delete first(f).content_kind; }), /content_kind/);
});

test("rejects spawn fields and spawn numbers", () => {
  assert.match(errorsAfter((f) => { first(f).spawn_chance = 0.1; }), /unexpected spawn_chance/);
  assert.match(errorsAfter((f) => { f.spawn = {}; }), /unexpected spawn/);
  for (const line of ["It appears 1 night in 50.", "A five percent hope.", "The spear may spawn here."]) {
    assert.match(errorsAfter((f) => { first(f).text = line; }), /spawn wording/, line);
  }
  assert.match(errorsAfter((f) => { f.summary = "Chance: 5%"; }), /fixture.summary/);
});

test("rejects structural mistakes", () => {
  assert.match(errorsAfter((f) => { f.rumors[1].rumor_id = first(f).rumor_id; }), /unique/);
  assert.match(errorsAfter((f) => { first(f).leads_to_step_id = "missing_step"; }), /must name a step/);
  assert.match(errorsAfter((f) => { first(f).text = " "; }), /nonblank/);
  assert.match(errorsAfter((f) => { f.rumors = f.rumors.slice(0, 2); }), /3 to 8/);
  assert.match(errorsAfter((f) => { f.rumors[0] = null; }), /expected object/);
  assert.match(errorsAfter((f) => { f.status = "approved"; }), /fixture.status/);
  assert.equal(checkSpearThiefRumors(null, null).ok, false);
});

test("command exits 0 on the real fixtures", () => {
  const run = spawnSync(process.execPath, [CLI], { encoding: "utf8" });
  assert.equal(run.status, 0, run.stderr);
  assert.equal(JSON.parse(run.stdout).ok, true);
});
