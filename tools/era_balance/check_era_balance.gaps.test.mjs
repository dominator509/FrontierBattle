// Invalid game data that check_era_balance.mjs should reject but currently accepts.
//
// Each case changes a copy of the real fixtures and expects a rejection.
// A rejection is an InputError (CLI exit 1). Outlier findings are reports, not
// rejections, so they do not count.
// Default runs stay green: each gap is an expected failure (vitest `test.fails`,
// node:test `todo`). STRICT_GAPS=1 runs them as normal tests, so they fail.
// Once a gap is fixed, turn its case into a normal test.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import { analyze } from "./check_era_balance.mjs";

const inVitest = Boolean(process.env.VITEST);
const { test } = inVitest ? await import("vitest") : await import("node:test");

const load = (path) => JSON.parse(readFileSync(new URL(`../../content/${path}`, import.meta.url), "utf8"));
const make = () => ({
  enemies: load("enemy-fixtures/era_enemies_v0.json"),
  items: load("item-fixtures/era_items_v0.json"),
});
function check({ enemies, items }) {
  try {
    analyze(enemies, items);
    return [];
  } catch (error) {
    if (error.name !== "InputError") throw error;
    return [error.message];
  }
}
const enemy = (d) => d.enemies.enemies.find((e) => e.layer_id !== null);
const item = (d) => d.items.items.find((i) => i.era_layer_ids.length > 0);

const gaps = [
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
    change: (d) => { enemy(d).stats.hp = -50; },
  },
  {
    name: "an item's crit_chance is 5 (500%)",
    change: (d) => { item(d).stats.crit_chance = 5; },
  },
  {
    name: "an enemy has an unknown tier",
    change: (d) => { enemy(d).tier = "legendary"; },
  },
  {
    name: "an item has no rarity",
    change: (d) => { delete item(d).rarity; },
  },
  {
    name: "an enemy's era is neither past nor future",
    change: (d) => { enemy(d).era = "present"; },
  },
  {
    name: "an enemy's world_id does not match its layer",
    change: (d) => { enemy(d).world_id = "atlantis"; },
  },
  {
    name: "an item's world_id does not match its layer",
    change: (d) => { item(d).world_id = "atlantis"; },
  },
  {
    name: "an item's layer id has no past or future, so it silently drops out of its pocket",
    change: (d) => { item(d).era_layer_ids = ["alpha_primus__nowhere"]; },
  },
  {
    name: "an item's era_layer_ids is a string, not a list",
    change: (d) => { item(d).era_layer_ids = item(d).era_layer_ids[0]; },
  },
  {
    name: "an item lists the same layer twice and is counted twice",
    change: (d) => { const i = item(d); i.era_layer_ids = [i.era_layer_ids[0], i.era_layer_ids[0]]; },
  },
];

function errorsFor({ change }) {
  const data = make();
  change(data);
  return check(data);
}

test("control: the unchanged fixtures pass", () => {
  assert.deepEqual(check(make()), []);
});

// An expected failure would also swallow a crash, so rule that out here.
test("control: every gap input runs through the checker without crashing", () => {
  for (const gap of gaps) assert.doesNotThrow(() => errorsFor(gap), gap.name);
});

for (const gap of gaps) {
  const title = `GAP: ${gap.name}`;
  const body = () => assert.ok(errorsFor(gap).length > 0, `checker accepted invalid data: ${gap.name}`);
  if (process.env.STRICT_GAPS === "1") test(title, body);
  else if (inVitest) test.fails(title, body);
  else test(title, { todo: "known gap: the checker accepts this input" }, body);
}
