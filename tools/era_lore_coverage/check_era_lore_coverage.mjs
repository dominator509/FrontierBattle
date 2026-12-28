#!/usr/bin/env node
// Read-only, offline checker for the proposed era lore drafts.
// Usage: node tools/era_lore_coverage/check_era_lore_coverage.mjs
// Exit 0 clean, 1 fixture errors, 2 input could not be read.
import { readFileSync, realpathSync } from "node:fs";
import { fileURLToPath } from "node:url";

const content = (path) => new URL(`../../content/${path}`, import.meta.url);
const PATHS = {
  drafts: content("lore-fixtures/era_lore_coverage_v0.json"),
  lore: content("lore-fixtures/era_lore_v0.json"),
  layers: content("world-fixtures/era_layers_v0.json"),
  items: content("item-fixtures/era_items_v0.json"),
};

export const WORLDS = Object.freeze(["alpha_primus", "omega_ultimus", "astral_plane", "machine_forge_synthetic_network"]);

const TOP = {
  schema_version: "era_lore_coverage.v0",
  fixture_id: "era_lore_coverage_v0",
  status: "proposed",
  authority: "PROPOSED_ERA_LORE_DATA_NOT_CANONICAL",
  canonical_authority: false,
};
const TOP_KEYS = [...Object.keys(TOP), "description", "source_refs", "entries"];
const ENTRY_KEYS = ["lore_id", "title", "topic", "content_kind", "world_ids", "era_layer_ids", "game_fiction", "status"];

const object = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
const text = (v) => typeof v === "string" && v.trim().length > 0;
const list = (v) => (Array.isArray(v) ? v : []);
const onlyKeys = (v, keys) => object(v) && Object.keys(v).every((k) => keys.includes(k));

export function loadEraLoreCoverage() {
  return Object.fromEntries(Object.entries(PATHS).map(([name, url]) => [name, JSON.parse(readFileSync(url, "utf8"))]));
}

export function checkEraLoreCoverage({ drafts, lore, layers, items }) {
  const errors = [];
  const fail = (where, message) => errors.push(`${where}: ${message}`);

  // The wanted layers come from the era fixtures, not from a copy kept here.
  const worldOf = new Map(list(layers?.layers).filter((l) => WORLDS.includes(l?.world_id)).map((l) => [l.layer_id, l.world_id]));
  const itemLayers = new Set(list(items?.era_layer_ids_ref?.layer_ids));
  for (const world of WORLDS) {
    const mine = [...worldOf].filter(([, w]) => w === world).map(([id]) => id);
    if (mine.filter((id) => id.includes("__past_")).length !== 1 || mine.filter((id) => id.includes("__future_")).length !== 1) {
      fail("layers", `${world} needs one past and one future layer`);
    }
  }
  for (const id of worldOf.keys()) if (!itemLayers.has(id)) fail("items", `${id} is not listed in the item fixture`);

  if (!object(drafts)) {
    fail("drafts", "expected object");
    return { ok: false, errors };
  }
  for (const k of Object.keys(drafts)) if (!TOP_KEYS.includes(k)) fail("drafts", `unexpected ${k}`);
  for (const [k, v] of Object.entries(TOP)) if (drafts[k] !== v) fail(`drafts.${k}`, `must be ${JSON.stringify(v)}`);
  if (!text(drafts.description)) fail("drafts.description", "must be nonblank text");
  if (/longinus/i.test(JSON.stringify(drafts))) fail("drafts", "must not name Longinus");

  const taken = new Set(list(lore?.entries).map((e) => e?.lore_id));
  const covered = new Set();
  for (const [i, entry] of list(drafts.entries).entries()) {
    const where = `entries[${i}]`;
    if (!object(entry)) {
      fail(where, "expected object");
      continue;
    }
    // An exact key list keeps out history blocks, sources, zones and rewards.
    for (const k of Object.keys(entry)) if (!ENTRY_KEYS.includes(k)) fail(where, `unexpected ${k}`);
    if (!text(entry.lore_id) || taken.has(entry.lore_id)) fail(`${where}.lore_id`, "must be a new, unique ID");
    taken.add(entry.lore_id);
    for (const k of ["title", "topic"]) if (!text(entry[k])) fail(`${where}.${k}`, "must be nonblank text");
    if (entry.content_kind !== "game_fiction") fail(`${where}.content_kind`, 'must be "game_fiction"');
    if (entry.status !== "proposed") fail(`${where}.status`, 'must be "proposed"');

    const [layer, ...extra] = list(entry.era_layer_ids);
    if (extra.length > 0 || !worldOf.has(layer)) fail(`${where}.era_layer_ids`, "must name exactly one of the eight layers");
    else if (covered.has(layer)) fail(`${where}.era_layer_ids`, `${layer} already has a draft`);
    else {
      covered.add(layer);
      if (list(entry.world_ids).length !== 1 || entry.world_ids[0] !== worldOf.get(layer)) {
        fail(`${where}.world_ids`, `must be ["${worldOf.get(layer)}"]`);
      }
    }

    const body = entry.game_fiction;
    if (!onlyKeys(body, ["text"]) || !text(body.text)) fail(`${where}.game_fiction`, "must hold only nonblank text");
    // Dates, counts and links are how a draft would start reading as history.
    else if (/\d|https?:/i.test(body.text)) fail(`${where}.game_fiction.text`, "no numbers or links");
  }
  for (const id of worldOf.keys()) if (!covered.has(id)) fail("entries", `no draft for ${id}`);
  return { ok: errors.length === 0, errors, layerCount: covered.size };
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const result = checkEraLoreCoverage(loadEraLoreCoverage());
    console.log(JSON.stringify(result, null, 2));
    process.exitCode = result.ok ? 0 : 1;
  } catch (error) {
    console.error(`era lore coverage check: ${error.message}`);
    process.exitCode = 2;
  }
}
