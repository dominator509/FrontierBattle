// Invalid game data that check_era_items.mjs should reject but currently accepts.
//
// Each case changes a copy of the real fixture and expects at least one error.
// Default runs stay green: each gap is an expected failure (vitest `test.fails`,
// node:test `todo`). STRICT_GAPS=1 runs them as normal tests, so they fail.
// Once a gap is fixed, turn its case into a normal test.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import { validateAll } from "./check_era_items.mjs";

const inVitest = Boolean(process.env.VITEST);
const { test } = inVitest ? await import("vitest") : await import("node:test");

const load = (path) => JSON.parse(readFileSync(new URL(`../../content/${path}`, import.meta.url), "utf8"));
const items = () => load("item-fixtures/era_items_v0.json");
const lore = () => load("lore-fixtures/era_lore_v0.json");
const checkItems = (data) => validateAll(data, lore());
const checkLore = (data) => validateAll(items(), data);
const byId = (data, id) => data.items.find((item) => item.item_id === id);
const eraItem = (data) => data.items.find((item) => item.role === "era_item");
const decoyIds = ["holy_lance_jerusalem", "holy_lance_antioch", "holy_lance_vatican", "holy_lance_vienna"];

const gaps = [
  {
    name: "the true lance is placed in an era layer",
    make: items,
    check: checkItems,
    change: (d) => { const lance = byId(d, "holy_lance_true"); lance.world_id = "alpha_primus"; lance.era_layer_ids = ["alpha_primus__past_origin_citadel"]; },
  },
  {
    name: "a decoy also has a boss holding it as the lance",
    make: items,
    check: checkItems,
    change: (d) => { byId(d, decoyIds[0]).boss_framing = { ...byId(d, "holy_lance_true").boss_framing }; },
  },
  {
    name: "an item uses a layer that only its own reference list knows",
    make: items,
    check: checkItems,
    change: (d) => { d.era_layer_ids_ref.layer_ids.push("atlantis__past_nowhere"); Object.assign(eraItem(d), { world_id: "atlantis", era_layer_ids: ["atlantis__past_nowhere"] }); },
  },
  {
    name: "an item's world_id does not match its layer",
    make: items,
    check: checkItems,
    change: (d) => { eraItem(d).world_id = "sirius"; },
  },
  {
    name: "all four decoys have identical stats",
    make: items,
    check: checkItems,
    change: (d) => { for (const id of decoyIds) byId(d, id).stats = { ...byId(d, decoyIds[0]).stats }; },
  },
  {
    name: "an item history summary is only spaces",
    make: items,
    check: checkItems,
    change: (d) => { byId(d, decoyIds[0]).history.summary = "   "; },
  },
  {
    name: "a lore entry names a world that does not exist",
    make: lore,
    check: checkLore,
    change: (d) => { d.entries[0].world_ids = ["atlantis"]; },
  },
  {
    name: "a lore history summary is only spaces",
    make: lore,
    check: checkLore,
    change: (d) => { d.entries.find((e) => e.history).history.summary = "   "; },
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
