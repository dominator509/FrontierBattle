// Invalid game data that check_era_layers.mjs must reject.
//
// Each case changes a copy of the real fixture and expects at least one error.
// Each case below was a known gap (PR #99). The gaps are closed (ops-hub #404),
// so every case now runs as a normal test and must be rejected by the checker.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import { loadValidWorldIds, validateEraLayers } from "./check_era_layers.mjs";

const inVitest = Boolean(process.env.VITEST);
const { test } = inVitest ? await import("vitest") : await import("node:test");

const load = (path) => JSON.parse(readFileSync(new URL(`../../content/${path}`, import.meta.url), "utf8"));
const zones = () => load("world-fixtures/era_layers_v0.json");
const worldIds = loadValidWorldIds();
const check = (data) => validateEraLayers(data, worldIds).errors;

const gaps = [
  {
    name: "a layer reward is the true lance (holy_lance_true)",
    make: zones,
    check: check,
    change: (d) => { d.layers[0].rewards = [{ reward_id: "holy_lance_true", repeatable: true }]; },
  },
  {
    name: "a layer drops the true lance through an extra field",
    make: zones,
    check: check,
    change: (d) => { d.layers[0].drops = [{ item_id: "holy_lance_true" }]; },
  },
  {
    name: "a world lists another world's layers",
    make: zones,
    check: check,
    change: (d) => { d.worlds[0].layer_ids = [...d.worlds[1].layer_ids]; },
  },
  {
    name: "a world lists the same layer twice and omits the other",
    make: zones,
    check: check,
    change: (d) => { d.worlds[0].layer_ids = [d.worlds[0].layer_ids[0], d.worlds[0].layer_ids[0]]; },
  },
  {
    name: "time travel is no longer limited to late game",
    make: zones,
    check: check,
    change: (d) => { d.parallax_collider_rules.full_time_travel_rule = "free_from_start"; },
  },
  {
    name: "an NFT key written as NFTMetadata",
    make: zones,
    check: check,
    change: (d) => { d.layers[0].NFTMetadata = { id: 1 }; },
  },
  {
    name: "a layer display name is only spaces",
    make: zones,
    check: check,
    change: (d) => { d.layers[0].display_name = " "; },
  },
];

function errorsFor({ make, change, check }) {
  const data = make();
  change(data);
  return check(data);
}

test("control: the unchanged fixtures pass", () => {
  for (const { make, check } of gaps) assert.deepEqual(check(make()), []);
});

// An expected failure would also swallow a crash, so rule that out here.
test("control: every gap input runs through the checker without throwing", () => {
  for (const gap of gaps) assert.doesNotThrow(() => errorsFor(gap), gap.name);
});

for (const gap of gaps) {
  const title = `rejects: ${gap.name}`;
  test(title, () => assert.ok(errorsFor(gap).length > 0, `checker accepted invalid data: ${gap.name}`));
}

// Regression cases for Bruno's PR #103 review (ops-hub #407): variants of the closed gaps.
test("regression (gap 5): rejects deleting parallax_collider_rules.full_time_travel_rule", () => {
  const data = zones();
  delete data.parallax_collider_rules.full_time_travel_rule;
  assert.ok(check(data).length > 0, "checker accepted a missing full_time_travel_rule");
});

test("regression (gap 5): rejects a missing parallax_collider_rules object, a non-string rule, and a wrong rule", () => {
  const missing = zones();
  delete missing.parallax_collider_rules;
  assert.ok(check(missing).length > 0, "checker accepted missing parallax_collider_rules");
  for (const bad of [null, 1, true, "", "free_from_start"]) {
    const data = zones();
    data.parallax_collider_rules.full_time_travel_rule = bad;
    assert.ok(check(data).length > 0, `checker accepted full_time_travel_rule ${JSON.stringify(bad)}`);
  }
});
