// Invalid game data that check_era_items.mjs must reject.
//
// Each case changes a copy of the real fixture and expects at least one error.
// Each case below was a known gap (PR #99). The gaps are closed (ops-hub #404),
// so every case now runs as a normal test and must be rejected by the checker.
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
  const title = `rejects: ${gap.name}`;
  test(title, () => assert.ok(errorsFor(gap).length > 0, `checker accepted invalid data: ${gap.name}`));
}

// Regression cases for Bruno's PR #103 review (ops-hub #407): variants of the closed gaps.
import { mkdtempSync, mkdirSync, cpSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const placedItem = (data) => data.items.find((item) => item.item_id === "origin_citadel_oath_stone");

test("regression (gap 17): rejects a placed item whose world_id is null, missing, or blank", () => {
  const nulled = items();
  placedItem(nulled).world_id = null;
  assert.deepEqual(placedItem(nulled).era_layer_ids, ["alpha_primus__past_origin_citadel"]);
  assert.ok(checkItems(nulled).length > 0, "checker accepted a placed item with world_id null");

  const missing = items();
  delete placedItem(missing).world_id;
  assert.ok(checkItems(missing).length > 0, "checker accepted a placed item with no world_id");

  const blank = items();
  placedItem(blank).world_id = " ";
  assert.ok(checkItems(blank).length > 0, "checker accepted a placed item with a blank world_id");
});

test("regression (gap 17): rejects a placed item whose world_id is not the layer's owning world in the catalog", () => {
  const data = items();
  placedItem(data).world_id = "sirius";
  assert.ok(checkItems(data).length > 0, "checker accepted a placed item owned by another world");
});

// Copy the checker and its schema into a temp tree, optionally with a catalog file,
// so the canonical layers catalog can be missing, empty, or malformed without touching the repo.
async function checkerInTempTree(catalogText) {
  const dir = mkdtempSync(join(tmpdir(), "era-items-catalog-"));
  mkdirSync(join(dir, "tools", "era_items"), { recursive: true });
  const here = fileURLToPath(new URL(".", import.meta.url));
  cpSync(join(here, "check_era_items.mjs"), join(dir, "tools", "era_items", "check_era_items.mjs"));
  cpSync(join(here, "era_items.schema.json"), join(dir, "tools", "era_items", "era_items.schema.json"));
  if (catalogText !== undefined) {
    mkdirSync(join(dir, "content", "world-fixtures"), { recursive: true });
    writeFileSync(join(dir, "content", "world-fixtures", "era_layers_v0.json"), catalogText);
  }
  const mod = await import(pathToFileURL(join(dir, "tools", "era_items", "check_era_items.mjs")).href);
  return { mod, cleanup: () => rmSync(dir, { recursive: true, force: true }) };
}

function inventedLayerItems() {
  const data = items();
  data.era_layer_ids_ref.layer_ids.push("alpha_primus__past_nonexistent_review");
  Object.assign(placedItem(data), { era_layer_ids: ["alpha_primus__past_nonexistent_review"] });
  return data;
}

function inventedLoreWorld() {
  const data = lore();
  data.entries[0].world_ids = ["nonexistent_review_world"];
  return data;
}

test("regression (gaps 16/20): with the real catalog, invented layers and lore worlds are rejected", () => {
  assert.ok(checkItems(inventedLayerItems()).length > 0);
  assert.ok(checkLore(inventedLoreWorld()).length > 0);
});

for (const [label, catalogText] of [
  ["missing", undefined],
  ["empty", JSON.stringify({ layers: [], worlds: [] })],
  ["malformed (invalid JSON)", "{ not json"],
  ["malformed (no layers array)", JSON.stringify({ worlds: [] })],
]) {
  test(`regression (gaps 16/20): fails closed when the canonical layers catalog is ${label}`, async () => {
    const { mod, cleanup } = await checkerInTempTree(catalogText);
    try {
      const closed = /failing closed/;
      const realErrors = mod.validateAll(items(), lore());
      assert.ok(realErrors.some((e) => closed.test(e)), `real fixtures did not fail closed (${label}): ${JSON.stringify(realErrors)}`);
      const layerErrors = mod.validateAll(inventedLayerItems(), lore());
      assert.ok(layerErrors.some((e) => closed.test(e)), `invented layer did not fail closed (${label}): ${JSON.stringify(layerErrors)}`);
      const loreErrors = mod.validateAll(items(), inventedLoreWorld());
      assert.ok(loreErrors.some((e) => closed.test(e)), `invented lore world did not fail closed (${label}): ${JSON.stringify(loreErrors)}`);
    } finally {
      cleanup();
    }
  });
}

test("regression (gaps 16/20): a temp tree WITH the real catalog still accepts the real fixtures", async () => {
  const catalog = readFileSync(new URL("../../content/world-fixtures/era_layers_v0.json", import.meta.url), "utf8");
  const { mod, cleanup } = await checkerInTempTree(catalog);
  try {
    assert.deepEqual(mod.validateAll(items(), lore()), []);
  } finally {
    cleanup();
  }
});
