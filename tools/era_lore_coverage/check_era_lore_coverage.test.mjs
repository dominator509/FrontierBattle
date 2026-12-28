import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

import { checkEraLoreCoverage, loadEraLoreCoverage } from "./check_era_lore_coverage.mjs";

const { test } = process.env.VITEST ? await import("vitest") : await import("node:test");

const CLI = fileURLToPath(new URL("./check_era_lore_coverage.mjs", import.meta.url));

// Errors after one change to a copy of the real fixtures.
function errorsAfter(change) {
  const docs = loadEraLoreCoverage();
  change(docs.drafts, docs);
  return checkEraLoreCoverage(docs).errors.join("\n");
}
const first = (d) => d.entries[0];

test("real fixtures pass and cover eight layers", () => {
  const result = checkEraLoreCoverage(loadEraLoreCoverage());
  assert.deepEqual(result.errors, []);
  assert.equal(result.layerCount, 8);
});

test("requires each of the eight layers exactly once", () => {
  assert.match(errorsAfter((d) => { d.entries.pop(); }), /no draft for machine_forge/);
  assert.match(errorsAfter((d) => { d.entries[1].era_layer_ids = [...first(d).era_layer_ids]; }), /already has a draft/);
  assert.match(errorsAfter((d) => { first(d).era_layer_ids = ["alpha_primus__past_new_zone"]; }), /eight layers/);
  assert.match(errorsAfter((d) => { first(d).era_layer_ids = ["nibiru__past_ekur_founding"]; }), /eight layers/);
  assert.match(errorsAfter((d) => { first(d).era_layer_ids.push(d.entries[1].era_layer_ids[0]); }), /exactly one/);
  assert.match(errorsAfter((d) => { first(d).world_ids = ["omega_ultimus"]; }), /world_ids/);
});

test("follows the layer IDs in the era fixtures", () => {
  assert.match(errorsAfter((d, docs) => { docs.items.era_layer_ids_ref.layer_ids = []; }), /not listed in the item fixture/);
  assert.match(errorsAfter((d, docs) => { docs.layers.layers = []; }), /needs one past and one future/);
});

test("keeps drafts proposed, fictional and free of historical claims", () => {
  assert.match(errorsAfter((d) => { d.status = "approved"; }), /drafts.status/);
  assert.match(errorsAfter((d) => { d.canonical_authority = true; }), /canonical_authority/);
  assert.match(errorsAfter((d) => { first(d).status = "approved"; }), /proposed/);
  assert.match(errorsAfter((d) => { first(d).content_kind = "historical"; }), /game_fiction/);
  assert.match(errorsAfter((d) => { first(d).history = { summary: "s" }; }), /unexpected history/);
  assert.match(errorsAfter((d) => { first(d).zone_id = "new_zone"; }), /unexpected zone_id/);
  assert.match(errorsAfter((d) => { first(d).game_fiction.sources = []; }), /only nonblank text/);
  assert.match(errorsAfter((d) => { first(d).game_fiction.text = "Raised in the year 900."; }), /no numbers/);
  assert.match(errorsAfter((d) => { first(d).game_fiction.text = "Longinus waits here."; }), /Longinus/);
  assert.match(errorsAfter((d) => { first(d).title = "The tomb of LONGINUS"; }), /Longinus/);
});

test("rejects reused IDs and malformed entries", () => {
  assert.match(errorsAfter((d, docs) => { first(d).lore_id = docs.lore.entries[0].lore_id; }), /new, unique/);
  assert.match(errorsAfter((d) => { d.entries[1].lore_id = first(d).lore_id; }), /new, unique/);
  assert.match(errorsAfter((d) => { d.entries[0] = null; }), /expected object/);
  assert.match(errorsAfter((d) => { first(d).game_fiction = null; }), /only nonblank text/);
  assert.equal(checkEraLoreCoverage({}).ok, false);
});

test("command exits 0 on the real fixtures", () => {
  const run = spawnSync(process.execPath, [CLI], { encoding: "utf8" });
  assert.equal(run.status, 0, run.stderr);
  assert.equal(JSON.parse(run.stdout).ok, true);
});
