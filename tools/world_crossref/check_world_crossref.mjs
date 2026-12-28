#!/usr/bin/env node
// Referential integrity only; no fixture writes or network access.
import { readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const paths = {
  catalog: 'content/world-fixtures/era_layers_v0.json',
  enemies: 'content/enemy-fixtures/era_enemies_v0.json',
  items: 'content/item-fixtures/era_items_v0.json',
  lore: 'content/lore-fixtures/era_lore_v0.json',
};
const record = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const id = value => typeof value === 'string' && value.length > 0 && value.trim() === value;

export function loadWorldCrossref(root = ROOT) {
  return Object.fromEntries(Object.entries(paths).map(([key, path]) =>
    [key, JSON.parse(readFileSync(resolve(root, path), 'utf8'))]));
}

export function checkWorldCrossref({ catalog, enemies, items, lore }) {
  const errors = [];
  const counts = { worlds: 0, layers: 0, enemies: 0, items: 0, lore: 0, unplacedEnemies: 0, unplacedItems: 0, globalLore: 0 };
  const fail = (where, reason) => errors.push(`${where}: ${reason}`);
  const entries = (obj, key, where) => {
    if (!record(obj) || !Array.isArray(obj[key])) {
      fail(where, `expected ${key} array`);
      return [];
    }
    return obj[key];
  };
  const ids = (value, where) => {
    if (!Array.isArray(value)) {
      fail(where, 'expected ID array');
      return [];
    }
    const seen = new Set();
    value.forEach((v, i) => {
      if (!id(v)) fail(`${where}[${i}]`, 'expected non-empty exact ID');
      else if (seen.has(v)) fail(`${where}[${i}]`, `duplicate ID ${v}`);
      else seen.add(v);
    });
    return [...seen];
  };
  const worlds = new Map();
  const layers = new Map();
  const groups = (rows, key, where, target) => rows.forEach((row, i) => {
    const loc = `${where}[${i}]`;
    if (!record(row) || !id(row[key])) { fail(loc, `missing/invalid ${key}`); return; }
    if (target.has(row[key])) { fail(loc, `duplicate ${key} ${row[key]}`); return; }
    target.set(row[key], row);
  });
  groups(entries(catalog, 'worlds', 'catalog'), 'world_id', 'worlds', worlds);
  groups(entries(catalog, 'layers', 'catalog'), 'layer_id', 'layers', layers);
  counts.worlds = worlds.size;
  counts.layers = layers.size;
  const listedLayers = new Map();
  for (const [world, row] of worlds) {
    listedLayers.set(world, new Set(ids(row.layer_ids, `worlds.${world}.layer_ids`)));
  }
  for (const [layer, row] of layers) {
    if (!worlds.has(row.world_id)) fail(`layers.${layer}`, `unknown world ${JSON.stringify(row.world_id)}`);
    else if (!listedLayers.get(row.world_id).has(layer)) fail(`layers.${layer}`, `not listed by owning world ${row.world_id}`);
  }
  for (const [world, list] of listedLayers) {
    for (const layer of list) {
      if (!layers.has(layer)) fail(`worlds.${world}`, `unknown layer ${layer}`);
      else if (layers.get(layer).world_id !== world) fail(`worlds.${world}`, `layer ${layer} belongs to ${layers.get(layer).world_id}`);
    }
  }
  const worldExists = (world, where) => {
    if (!id(world) || !worlds.has(world)) { fail(where, `unknown/missing world ${JSON.stringify(world)}`); return false; }
    return true;
  };
  const owner = (layer, where) => {
    if (!id(layer) || !layers.has(layer)) { fail(where, `unknown/missing layer ${JSON.stringify(layer)}`); return undefined; }
    return layers.get(layer).world_id;
  };
  const checkRows = (doc, key, idKey, fn) => {
    const seen = new Set();
    for (const [i, row] of entries(doc, key, key).entries()) {
      counts[key === 'entries' ? 'lore' : key]++;
      const where = `${key}[${i}]`;
      if (!record(row) || !id(row[idKey])) { fail(where, `missing/invalid ${idKey}`); continue; }
      const loc = `${where} (${row[idKey]})`;
      if (seen.has(row[idKey])) fail(loc, `duplicate ${idKey}`);
      seen.add(row[idKey]);
      fn(row, loc);
    }
  };
  checkRows(enemies, 'enemies', 'enemy_id', (row, where) => {
    // Explicitly undecided placement is not a reference to an era.
    if (row.world_id === null && row.layer_id === null && row.layer_assignment_status === 'undecided') {
      counts.unplacedEnemies++;
      return;
    }
    const validWorld = worldExists(row.world_id, where);
    const layerOwner = owner(row.layer_id, where);
    if (validWorld && layerOwner !== undefined && layerOwner !== row.world_id) fail(where, `layer ${row.layer_id} belongs to ${layerOwner}, not ${row.world_id}`);
  });
  checkRows(items, 'items', 'item_id', (row, where) => {
    if (row.world_id === null && Array.isArray(row.era_layer_ids) && row.era_layer_ids.length === 0 && row.layer_placement_status === 'undecided') {
      counts.unplacedItems++;
      return;
    }
    const validWorld = worldExists(row.world_id, where);
    const list = ids(row.era_layer_ids, `${where}.era_layer_ids`);
    if (!list.length) fail(where, 'placed item needs at least one layer');
    for (const layer of list) {
      const layerOwner = owner(layer, where);
      if (validWorld && layerOwner !== undefined && layerOwner !== row.world_id) fail(where, `layer ${layer} belongs to ${layerOwner}, not ${row.world_id}`);
    }
  });
  checkRows(lore, 'entries', 'lore_id', (row, where) => {
    const declaredWorlds = ids(row.world_ids, `${where}.world_ids`);
    const declaredLayers = ids(row.era_layer_ids, `${where}.era_layer_ids`);
    if (Array.isArray(row.world_ids) && row.world_ids.length === 0 && Array.isArray(row.era_layer_ids) && row.era_layer_ids.length === 0) {
      // Global rules/traditions explicitly have no placement; do not invent one.
      if (row.topic === 'world_era_history') fail(where, 'world-era lore needs world and layer IDs');
      else counts.globalLore++;
      return;
    }
    const worldSet = new Set(declaredWorlds);
    const matched = new Set();
    for (const world of declaredWorlds) worldExists(world, where);
    for (const layer of declaredLayers) {
      const layerOwner = owner(layer, where);
      if (layerOwner === undefined) continue;
      if (!worldSet.has(layerOwner)) fail(where, `layer ${layer} belongs to undeclared world ${layerOwner}`);
      else matched.add(layerOwner);
    }
    for (const world of declaredWorlds) if (!matched.has(world)) fail(where, `world ${world} has no corresponding layer`);
    if (!declaredWorlds.length || !declaredLayers.length) fail(where, 'placed lore needs both world and layer IDs');
  });
  return { ok: errors.length === 0, errors, counts };
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  try {
    const result = checkWorldCrossref(loadWorldCrossref());
    console.log(JSON.stringify(result, null, 2));
    process.exitCode = result.ok ? 0 : 1;
  } catch (error) {
    console.error(`world cross-reference check: ${error.message}`);
    process.exitCode = 1;
  }
}
