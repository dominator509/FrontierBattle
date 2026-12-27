import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const { test } = process.env.VITEST ? await import("vitest") : await import("node:test");
const { validateEraItems, validateEraLore, validateAll } = await import("./check_era_items.mjs");

const itemsPath = new URL("../../content/item-fixtures/era_items_v0.json", import.meta.url);
const lorePath = new URL("../../content/lore-fixtures/era_lore_v0.json", import.meta.url);

function loadItems() {
  return JSON.parse(readFileSync(itemsPath, "utf8"));
}
function loadLore() {
  return JSON.parse(readFileSync(lorePath, "utf8"));
}
function itemById(doc, id) {
  const item = doc.items.find((entry) => entry.item_id === id);
  assert.ok(item, `missing item ${id}`);
  return item;
}
function has(errors, pattern) {
  return errors.some((error) => pattern.test(error));
}

test("real era item and lore fixtures pass", () => {
  const items = loadItems();
  const lore = loadLore();
  assert.deepEqual(validateEraItems(items), []);
  assert.deepEqual(validateEraLore(lore), []);
  assert.deepEqual(validateAll(items, lore), []);
});

test("true lance is the only one-of-a-kind item and decoys carry proposed stats", () => {
  const items = loadItems();
  const unique = items.items.filter((item) => item.one_of_a_kind === true);
  assert.deepEqual(unique.map((item) => item.item_id), ["holy_lance_true"]);
  const truth = itemById(items, "holy_lance_true");
  assert.equal(truth.repeatable, false);
  assert.equal(truth.respawns, false);
  assert.equal(truth.role, "original");
  assert.equal(truth.spawn.chance, null);
  assert.equal(truth.spawn.status, "undecided");
  assert.equal(truth.spawn.design_intent, "Near impossible spawn rate.");
  assert.equal(truth.boss_framing.holder, "undead Longinus-style boss");
  assert.equal(truth.boss_framing.status, "proposed");

  const profiles = new Set();
  for (const id of ["holy_lance_jerusalem", "holy_lance_antioch", "holy_lance_vatican", "holy_lance_vienna"]) {
    const decoy = itemById(items, id);
    assert.equal(decoy.role, "decoy");
    assert.equal(decoy.one_of_a_kind, false);
    assert.equal(decoy.repeatable, true);
    assert.equal(decoy.respawns, true);
    assert.equal(decoy.rarity, "rare");
    assert.equal(decoy.stats.status, "proposed");
    assert.ok(decoy.history.sources.length > 0);
    profiles.add(`${decoy.stats.attack}/${decoy.stats.defense}/${decoy.stats.crit_chance}/${decoy.stats.special_effect}`);
  }
  assert.equal(profiles.size, 4);
});

test("rejects a second one-of-a-kind item", () => {
  const items = loadItems();
  const extra = structuredClone(itemById(items, "classical_agora_ostrakon"));
  extra.item_id = "second_unique_relic";
  extra.one_of_a_kind = true;
  items.items.push(extra);
  const errors = validateEraItems(items);
  assert.ok(has(errors, /one-of-a-kind|one_of_a_kind/), errors.join("\n"));
});

test("rejects a non-repeatable decoy", () => {
  const items = loadItems();
  itemById(items, "holy_lance_antioch").repeatable = false;
  const errors = validateEraItems(items);
  assert.ok(has(errors, /repeatable/), errors.join("\n"));
});

test("rejects a second item with rarity unique", () => {
  const items = loadItems();
  const other = items.items.find((item) => item.item_id !== "holy_lance_true");
  other.rarity = "unique";
  const errors = validateEraItems(items);
  assert.ok(has(errors, /rarity unique/), errors.join("\n"));
});

test("rejects a decoy marked one_of_a_kind", () => {
  const items = loadItems();
  itemById(items, "holy_lance_vienna").one_of_a_kind = true;
  const errors = validateEraItems(items);
  assert.ok(has(errors, /one_of_a_kind|one-of-a-kind/), errors.join("\n"));
});

test("rejects a missing decoy relic", () => {
  const items = loadItems();
  items.items = items.items.filter((item) => item.item_id !== "holy_lance_jerusalem");
  const errors = validateEraItems(items);
  assert.ok(has(errors, /missing decoy relic holy_lance_jerusalem/), errors.join("\n"));
});

test("rejects item history text with no sources", () => {
  const items = loadItems();
  delete itemById(items, "holy_lance_jerusalem").history.sources;
  const errors = validateEraItems(items);
  assert.ok(has(errors, /sources/), errors.join("\n"));
});

test("rejects lore history text with no sources", () => {
  const lore = loadLore();
  const entry = lore.entries.find((item) => item.lore_id === "holy_lance_jerusalem_tradition");
  assert.ok(entry);
  entry.history.sources = [];
  const errors = validateEraLore(lore);
  assert.ok(has(errors, /sources/), errors.join("\n"));
});

test("rejects a non-https source URL in items and lore", () => {
  const items = loadItems();
  itemById(items, "holy_lance_vatican").history.sources = ["http://example.com/holy-lance"];
  assert.ok(has(validateEraItems(items), /sources|https/), "item http source should fail");

  const lore = loadLore();
  const entry = lore.entries.find((item) => item.lore_id === "holy_lance_antioch_tradition");
  entry.history.sources = ["http://example.com/antioch"];
  assert.ok(has(validateEraLore(lore), /sources|https/), "lore http source should fail");
});

test("rejects duplicate item ids and duplicate lore ids", () => {
  const items = loadItems();
  items.items.push(structuredClone(itemById(items, "holy_lance_vienna")));
  assert.ok(has(validateEraItems(items), /duplicate item_id holy_lance_vienna/));

  const lore = loadLore();
  lore.entries.push(structuredClone(lore.entries[0]));
  assert.ok(has(validateEraLore(lore), /duplicate lore_id/));
});

test("rejects NFT, chain and minting fields", () => {
  const items = loadItems();
  itemById(items, "holy_lance_true").nft_token_id = "1";
  assert.ok(has(validateEraItems(items), /NFT|unknown field|nft/i));

  const lore = loadLore();
  lore.entries[0].minting = true;
  assert.ok(has(validateEraLore(lore), /mint|unknown field/i));
});

test("CLI exits 0 on the real fixtures", () => {
  const script = fileURLToPath(new URL("./check_era_items.mjs", import.meta.url));
  const result = spawnSync(process.execPath, [script], { encoding: "utf8" });
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /ok: content\/item-fixtures\/era_items_v0.json/);
  assert.match(result.stdout, /ok: content\/lore-fixtures\/era_lore_v0.json/);
});
