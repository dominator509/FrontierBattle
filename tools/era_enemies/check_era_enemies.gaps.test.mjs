// Invalid game data that check_era_enemies.mjs should reject but currently accepts.
//
// Each case changes a copy of the real fixture and expects at least one error.
// Default runs stay green: each gap is an expected failure (vitest `test.fails`,
// node:test `todo`). STRICT_GAPS=1 runs them as normal tests, so they fail.
// Once a gap is fixed, turn its case into a normal test.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import { resolveLayerIds, validateEraEnemies } from "./check_era_enemies.mjs";

const inVitest = Boolean(process.env.VITEST);
const { test } = inVitest ? await import("vitest") : await import("node:test");

const load = (path) => JSON.parse(readFileSync(new URL(`../../content/${path}`, import.meta.url), "utf8"));
const enemies = () => load("enemy-fixtures/era_enemies_v0.json");
const layerIds = resolveLayerIds().ids;
const check = (data) => validateEraEnemies(data, layerIds).errors;
const boss = (data) => data.enemies.find((e) => e.enemy_id === "boss_undead_longinus_proposed");

const gaps = [
  {
    name: "an ordinary enemy drops the true lance",
    make: enemies,
    check: check,
    change: (d) => { d.enemies[0].drops = [{ item_id: "holy_lance_true", chance: 1 }]; },
  },
  {
    name: "an ordinary enemy has a second true lance encounter",
    make: enemies,
    check: check,
    change: (d) => { d.enemies[0].encounter = { ...boss(d).encounter }; },
  },
  {
    name: "the lance boss gets a 100% chance field beside spawn_chance \"undecided\"",
    make: enemies,
    check: check,
    change: (d) => { boss(d).encounter.chance = 1; },
  },
  {
    name: "a placed enemy has world_id null",
    make: enemies,
    check: check,
    change: (d) => { d.enemies[0].world_id = null; },
  },
  {
    name: "a placed enemy has era null",
    make: enemies,
    check: check,
    change: (d) => { d.enemies[0].era = null; },
  },
  {
    name: "an NFT key written as NFTMetadata",
    make: enemies,
    check: check,
    change: (d) => { d.enemies[0].NFTMetadata = {}; },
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
  const title = `GAP: ${gap.name}`;
  const body = () => assert.ok(errorsFor(gap).length > 0, `checker accepted invalid data: ${gap.name}`);
  if (process.env.STRICT_GAPS === "1") test(title, body);
  else if (inVitest) test.fails(title, body);
  else test(title, { todo: "known gap: the checker accepts this input" }, body);
}
