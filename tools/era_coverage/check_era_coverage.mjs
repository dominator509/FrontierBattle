#!/usr/bin/env node
// Era layer coverage report: enemies, items and lore per era layer.
// Read-only, Node built-ins only.
//
// Usage: node tools/era_coverage/check_era_coverage.mjs [--json]
//
// Exits 0 whenever the report can be built, including when layers have no lore.
// Exits 1 when a fixture cannot be read or has the wrong shape.
import { readFileSync, realpathSync } from "node:fs";
import { fileURLToPath } from "node:url";

const fixture = (path) => fileURLToPath(new URL(`../../content/${path}`, import.meta.url));

export const DEFAULT_PATHS = Object.freeze({
  layers: fixture("world-fixtures/era_layers_v0.json"),
  enemies: fixture("enemy-fixtures/era_enemies_v0.json"),
  items: fixture("item-fixtures/era_items_v0.json"),
  lore: fixture("lore-fixtures/era_lore_v0.json"),
});

function records(doc, key, label) {
  const list = doc?.[key];
  if (!Array.isArray(list) || list.some((entry) => entry === null || typeof entry !== "object")) {
    throw new Error(`${label} must have a "${key}" array of objects`);
  }
  return list;
}

// Layer ids a record points at. A repeated id on one record counts once.
function layerRefs(record, field, label) {
  const value = record[field];
  if (field === "layer_id") {
    if (value === null) return [];
    if (typeof value === "string") return [value];
  } else if (Array.isArray(value) && value.every((id) => typeof id === "string")) {
    return [...new Set(value)];
  }
  throw new Error(`${label}: ${field} is missing or has the wrong type`);
}

export function buildCoverage({ layers, enemies, items, lore }) {
  const rows = new Map();
  for (const layer of records(layers, "layers", "layers fixture")) {
    const id = layer.layer_id;
    if (typeof id !== "string" || rows.has(id)) throw new Error(`bad or duplicate layer_id: ${JSON.stringify(id)}`);
    rows.set(id, { layer_id: id, enemies: 0, items: 0, lore: 0 });
  }

  const unlinked = { enemies: [], items: [], lore: [] };
  const unknown = [];
  const sources = [
    ["enemies", records(enemies, "enemies", "enemy fixture"), "enemy_id", "layer_id"],
    ["items", records(items, "items", "item fixture"), "item_id", "era_layer_ids"],
    ["lore", records(lore, "entries", "lore fixture"), "lore_id", "era_layer_ids"],
  ];
  const totals = {};
  for (const [kind, list, idField, refField] of sources) {
    totals[kind] = list.length;
    for (const record of list) {
      const refs = layerRefs(record, refField, `${kind} ${record[idField]}`);
      if (refs.length === 0) unlinked[kind].push(record[idField]);
      for (const ref of refs) {
        if (rows.has(ref)) rows.get(ref)[kind] += 1;
        else unknown.push({ kind, id: record[idField], layer_id: ref });
      }
    }
  }

  const layerRows = [...rows.values()];
  const without = (kind) => layerRows.filter((row) => row[kind] === 0).map((row) => row.layer_id);
  return {
    layer_count: layerRows.length,
    totals,
    layers: layerRows,
    layers_without_lore: without("lore"),
    layers_without_enemies: without("enemies"),
    layers_without_items: without("items"),
    unlinked,
    unknown_layer_refs: unknown,
  };
}

export function formatCoverage(report) {
  const width = Math.max(5, ...report.layers.map((row) => row.layer_id.length));
  const line = (a, b, c, d) => `${a.padEnd(width)}  ${String(b).padStart(7)}  ${String(c).padStart(5)}  ${String(d).padStart(4)}`;
  const section = (title, ids) => [`${title} (${ids.length}):`, ...ids.map((id) => `  ${id}`)];
  const { totals, unlinked } = report;
  return [
    `Era layer coverage: ${report.layer_count} layers`,
    "",
    line("layer", "enemies", "items", "lore"),
    ...report.layers.map((row) => line(row.layer_id, row.enemies, row.items, row.lore)),
    "",
    ...section("Layers with no lore", report.layers_without_lore),
    ...section("Layers with no enemies", report.layers_without_enemies),
    ...section("Layers with no items", report.layers_without_items),
    "",
    "Records not linked to any layer (not counted above):",
    ...["enemies", "items", "lore"].map(
      (kind) => `  ${kind}: ${unlinked[kind].length} of ${totals[kind]}${unlinked[kind].length ? ` (${unlinked[kind].join(", ")})` : ""}`,
    ),
    ...section("References to unknown layers", report.unknown_layer_refs.map((r) => `${r.kind} ${r.id} -> ${r.layer_id}`)),
  ].join("\n");
}

export function loadFixtures(paths = DEFAULT_PATHS) {
  return Object.fromEntries(
    Object.entries(paths).map(([name, path]) => [name, JSON.parse(readFileSync(path, "utf8"))]),
  );
}

function main(args) {
  if (args.some((arg) => arg !== "--json")) {
    console.error("usage: node tools/era_coverage/check_era_coverage.mjs [--json]");
    return 1;
  }
  try {
    const report = buildCoverage(loadFixtures());
    console.log(args.includes("--json") ? JSON.stringify(report, null, 2) : formatCoverage(report));
    return 0;
  } catch (error) {
    console.error(`era_coverage FAILED: ${error.message}`);
    return 1;
  }
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = main(process.argv.slice(2));
}
