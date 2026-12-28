#!/usr/bin/env node
// Era enemy checker for Frontier Battle ops-hub #394, PR 2.
// Node built-ins only. Validates content/enemy-fixtures/era_enemies_v0.json
// against tools/era_enemies/era_enemies.schema.json plus cross-record rules.
//
// Layer ids: if --layers <path> is given, or content/world-fixtures/era_layers_v0.json
// exists (PR 1), the valid layer_id set is read from that file. Otherwise the
// canonical 32-layer allowlist in tools/era_enemies/era_enemies.schema.json is used,
// so this check passes standalone on main and against PR 1 once it is merged.
//
// Usage:
//   node tools/era_enemies/check_era_enemies.mjs [fixture.json] [--layers <era_layers.json>]

import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
export const REPO_ROOT = resolve(HERE, "..", "..");
export const DEFAULT_FIXTURE = resolve(REPO_ROOT, "content/enemy-fixtures/era_enemies_v0.json");
export const DEFAULT_LAYERS = resolve(REPO_ROOT, "content/world-fixtures/era_layers_v0.json");
export const SCHEMA_PATH = resolve(HERE, "era_enemies.schema.json");

export const STAT_FIELDS = ["hp", "attack", "defense", "move", "range", "initiative"];
export const TIERS = ["standard", "elite", "boss"];
export const PROPOSED_BOSS_ID = "boss_undead_cursed_thief_proposed";

const FORBIDDEN_KEY = /(^|_)(nfts?|mint|minted|minting|mints|blockchain|chain|chains|onchain|on_chain|token_id|contract_address|erc_?721|erc_?1155|smart_contract)(_|$)/i;

function isObject(v) {
  return v !== null && typeof v === "object" && !Array.isArray(v);
}

function typeMatches(value, type) {
  switch (type) {
    case "object": return isObject(value);
    case "array": return Array.isArray(value);
    case "string": return typeof value === "string";
    case "boolean": return typeof value === "boolean";
    case "integer": return Number.isInteger(value);
    case "number": return typeof value === "number";
    case "null": return value === null;
    default: return true;
  }
}

function deepEqual(a, b) {
  return JSON.stringify(a) === JSON.stringify(b);
}

/** Minimal JSON Schema (draft 2020-12 subset) validator for the keywords used by era_enemies.schema.json. */
export function validateAgainstSchema(value, schema, root = schema, path = "$", errors = []) {
  if (schema === true || schema === undefined) return errors;
  if (schema === false) { errors.push(`${path}: not allowed`); return errors; }
  if (schema.$ref) {
    const parts = schema.$ref.replace(/^#\//, "").split("/");
    let target = root;
    for (const p of parts) target = target?.[p];
    if (!target) { errors.push(`${path}: unresolvable $ref ${schema.$ref}`); return errors; }
    return validateAgainstSchema(value, target, root, path, errors);
  }
  if ("const" in schema && !deepEqual(value, schema.const)) {
    errors.push(`${path}: must equal ${JSON.stringify(schema.const)} (got ${JSON.stringify(value)})`);
  }
  if (schema.enum && !schema.enum.some((e) => deepEqual(value, e))) {
    errors.push(`${path}: must be one of ${JSON.stringify(schema.enum)} (got ${JSON.stringify(value)})`);
  }
  if (schema.type) {
    const types = Array.isArray(schema.type) ? schema.type : [schema.type];
    if (!types.some((t) => typeMatches(value, t))) {
      errors.push(`${path}: must be of type ${types.join("|")} (got ${JSON.stringify(value)})`);
      return errors;
    }
  }
  if (typeof value === "string") {
    if (schema.minLength !== undefined && value.length < schema.minLength) errors.push(`${path}: shorter than ${schema.minLength}`);
    if (schema.pattern && !new RegExp(schema.pattern).test(value)) errors.push(`${path}: ${JSON.stringify(value)} does not match ${schema.pattern}`);
  }
  if (typeof value === "number" && schema.minimum !== undefined && value < schema.minimum) {
    errors.push(`${path}: must be >= ${schema.minimum}`);
  }
  if (Array.isArray(value)) {
    if (schema.minItems !== undefined && value.length < schema.minItems) errors.push(`${path}: needs at least ${schema.minItems} items`);
    if (schema.items) value.forEach((item, i) => validateAgainstSchema(item, schema.items, root, `${path}[${i}]`, errors));
  }
  if (isObject(value)) {
    for (const key of schema.required ?? []) {
      if (!(key in value)) errors.push(`${path}: missing required field "${key}"`);
    }
    for (const [key, sub] of Object.entries(schema.properties ?? {})) {
      if (key in value) validateAgainstSchema(value[key], sub, root, `${path}.${key}`, errors);
    }
    if (schema.additionalProperties === false) {
      for (const key of Object.keys(value)) {
        if (!(schema.properties && key in schema.properties)) errors.push(`${path}: unexpected field "${key}"`);
      }
    }
  }
  return errors;
}

function scanForbiddenKeys(value, path, errors) {
  if (Array.isArray(value)) {
    value.forEach((v, i) => scanForbiddenKeys(v, `${path}[${i}]`, errors));
  } else if (isObject(value)) {
    for (const [k, v] of Object.entries(value)) {
      // Split camelCase and acronym boundaries (NFTMetadata -> NFT_Metadata) before matching.
      const normalized = k
        .replace(/([a-z0-9])([A-Z])/g, "$1_$2")
        .replace(/([A-Z]+)([A-Z][a-z])/g, "$1_$2");
      if (FORBIDDEN_KEY.test(normalized)) errors.push(`${path}.${k}: forbidden NFT/chain/minting field`);
      scanForbiddenKeys(v, `${path}.${k}`, errors);
    }
  }
}

export function readJson(path) {
  return JSON.parse(readFileSync(path, "utf8"));
}

export function loadSchema(schemaPath = SCHEMA_PATH) {
  return readJson(schemaPath);
}

/** Canonical 32-layer allowlist stored in the schema (matches PR 1). */
export function canonicalLayerIds(schema = loadSchema()) {
  const ids = schema.canonical_layer_ids;
  if (!Array.isArray(ids) || ids.length === 0) throw new Error("schema has no canonical_layer_ids");
  return ids.filter((id) => typeof id === "string");
}

/** Collect layer_id values from a PR 1 era_layers fixture (layers[].layer_id, plus worlds[].layer_ids). */
export function extractLayerIds(layersDoc) {
  const ids = new Set();
  if (isObject(layersDoc) && Array.isArray(layersDoc.layers)) {
    for (const layer of layersDoc.layers) {
      if (isObject(layer) && typeof layer.layer_id === "string") ids.add(layer.layer_id);
    }
  } else if (Array.isArray(layersDoc)) {
    for (const layer of layersDoc) {
      if (typeof layer === "string") ids.add(layer);
      else if (isObject(layer) && typeof layer.layer_id === "string") ids.add(layer.layer_id);
    }
  }
  if (ids.size === 0 && isObject(layersDoc) && Array.isArray(layersDoc.worlds)) {
    for (const world of layersDoc.worlds) {
      if (isObject(world) && Array.isArray(world.layer_ids)) {
        for (const id of world.layer_ids) if (typeof id === "string") ids.add(id);
      }
    }
  }
  return [...ids];
}

/**
 * Resolve the valid layer id set.
 * @returns {{ ids: string[], source: string }}
 */
export function resolveLayerIds(options = {}) {
  if (options.layersPath) {
    const doc = readJson(options.layersPath);
    const ids = extractLayerIds(doc);
    if (ids.length === 0) throw new Error(`no layer_id values found in ${options.layersPath}`);
    return { ids, source: `layers file ${options.layersPath}` };
  }
  const defaultLayers = options.defaultLayersPath ?? DEFAULT_LAYERS;
  if (existsSync(defaultLayers)) {
    const doc = readJson(defaultLayers);
    const ids = extractLayerIds(doc);
    if (ids.length === 0) throw new Error(`no layer_id values found in ${defaultLayers}`);
    return { ids, source: `PR 1 fixture ${defaultLayers}` };
  }
  return { ids: canonicalLayerIds(options.schema ?? loadSchema()), source: "canonical allowlist in tools/era_enemies/era_enemies.schema.json" };
}

export const TRUE_LANCE_ID = "holy_lance_true";
const BOSS_ENCOUNTER_KEYS = new Set(["relic_id", "status", "spawn_chance", "note"]);

/** Exact true-lance id references inside a value (lore prose that mentions the id is not an exact match). */
function findTrueLanceRefs(value, path, hits) {
  if (typeof value === "string") {
    if (value.trim() === TRUE_LANCE_ID) hits.push(path);
  } else if (Array.isArray(value)) {
    value.forEach((v, i) => findTrueLanceRefs(v, `${path}[${i}]`, hits));
  } else if (isObject(value)) {
    for (const [k, v] of Object.entries(value)) {
      if (k.trim() === TRUE_LANCE_ID) hits.push(`${path}.${k}`);
      findTrueLanceRefs(v, `${path}.${k}`, hits);
    }
  }
  return hits;
}

function checkStatRanges(ranges, errors) {
  if (!isObject(ranges)) return;
  for (const tier of TIERS) {
    const tierRanges = ranges[tier];
    if (!isObject(tierRanges)) continue;
    for (const stat of STAT_FIELDS) {
      const bound = tierRanges[stat];
      if (!isObject(bound)) continue;
      if (Number.isInteger(bound.min) && Number.isInteger(bound.max) && bound.min > bound.max) {
        errors.push(`$.stat_ranges.${tier}.${stat}: min ${bound.min} is greater than max ${bound.max}`);
      }
    }
  }
}

function checkEnemyStats(enemy, path, ranges, errors) {
  const tier = enemy.tier;
  if (typeof tier !== "string" || !TIERS.includes(tier)) {
    errors.push(`${path}.tier: unknown tier ${JSON.stringify(tier)} (expected one of ${TIERS.join(", ")})`);
    return;
  }
  const tierRanges = isObject(ranges) ? ranges[tier] : undefined;
  if (!isObject(tierRanges)) {
    errors.push(`${path}: fixture states no stat_ranges for tier "${tier}"`);
    return;
  }
  if (!isObject(enemy.stats)) {
    errors.push(`${path}.stats: missing stats`);
    return;
  }
  for (const stat of STAT_FIELDS) {
    const label = `${path}.stats.${stat}`;
    if (!(stat in enemy.stats)) {
      errors.push(`${label}: missing stat`);
      continue;
    }
    const value = enemy.stats[stat];
    if (typeof value !== "number" || !Number.isFinite(value)) {
      errors.push(`${label}: non-numeric stat ${JSON.stringify(value)}`);
      continue;
    }
    if (!Number.isInteger(value)) {
      errors.push(`${label}: stat must be an integer (got ${value})`);
      continue;
    }
    if (value < 0) {
      errors.push(`${label}: negative stat ${value}`);
      continue;
    }
    const bound = tierRanges[stat];
    if (!isObject(bound) || !Number.isInteger(bound.min) || !Number.isInteger(bound.max)) {
      errors.push(`${label}: fixture states no valid range for ${stat} at tier "${tier}"`);
      continue;
    }
    if (value < bound.min) errors.push(`${label}: ${value} is below the ${tier} range ${bound.min}-${bound.max}`);
    else if (value > bound.max) errors.push(`${label}: ${value} is above the ${tier} range ${bound.min}-${bound.max}`);
  }
}

/**
 * Validate era enemy data.
 * @param {unknown} data parsed era_enemies fixture
 * @param {Iterable<string>} validLayerIds layer ids allowed (PR 1 layer set or canonical allowlist)
 * @param {{ schema?: object }} [options]
 */
export function validateEraEnemies(data, validLayerIds, options = {}) {
  const errors = [];
  const schema = options.schema ?? loadSchema();
  const layerSet = new Set(validLayerIds ?? []);
  if (layerSet.size === 0) errors.push("no valid layer ids supplied");

  if (!isObject(data)) {
    errors.push("$: fixture must be an object");
    return { ok: false, errors, enemyCount: 0, coveredLayerCount: 0 };
  }

  validateAgainstSchema(data, schema, schema, "$", errors);
  scanForbiddenKeys(data, "$", errors);
  checkStatRanges(data.stat_ranges, errors);

  const enemies = Array.isArray(data.enemies) ? data.enemies : [];
  const seen = new Map();
  const covered = new Set();

  enemies.forEach((enemy, i) => {
    const path = `$.enemies[${i}]`;
    if (!isObject(enemy)) {
      errors.push(`${path}: enemy must be an object`);
      return;
    }
    const id = enemy.enemy_id;
    const label = typeof id === "string" ? `${path} (${id})` : path;
    if (typeof id === "string") {
      if (seen.has(id)) errors.push(`${label}: duplicate enemy_id (first seen at $.enemies[${seen.get(id)}])`);
      else seen.set(id, i);
    }
    if (id === PROPOSED_BOSS_ID) {
      // Unplaced on purpose: a layer may not hold a unique reward, and where he lives is undecided.
      if (enemy.layer_id !== null || (enemy.world_id ?? null) !== null || (enemy.era ?? null) !== null) {
        errors.push(`${label}: must stay unplaced (layer_id, world_id and era null)`);
      }
    } else if (typeof enemy.layer_id !== "string") {
      errors.push(`${label}: missing layer_id`);
    } else if (!layerSet.has(enemy.layer_id)) {
      errors.push(`${label}: layer_id ${JSON.stringify(enemy.layer_id)} is not in the PR 1 era layer set`);
    } else {
      covered.add(enemy.layer_id);
      const eraInLayer = enemy.layer_id.split("__")[1]?.split("_")[0];
      if (typeof enemy.era === "string" && eraInLayer && enemy.era !== eraInLayer) {
        errors.push(`${label}: era ${JSON.stringify(enemy.era)} does not match layer ${enemy.layer_id}`);
      }
      if (typeof enemy.world_id === "string" && !enemy.layer_id.startsWith(`${enemy.world_id}__`)) {
        errors.push(`${label}: world_id ${JSON.stringify(enemy.world_id)} does not match layer ${enemy.layer_id}`);
      }
    }
    if (id !== PROPOSED_BOSS_ID) {
      // Placed enemies must name their world and era; null is only for the unplaced proposed boss.
      if (typeof enemy.world_id !== "string" || enemy.world_id === "") {
        errors.push(`${label}: placed enemy must have a world_id string (got ${JSON.stringify(enemy.world_id)})`);
      }
      if (typeof enemy.era !== "string" || enemy.era === "") {
        errors.push(`${label}: placed enemy must have an era string (got ${JSON.stringify(enemy.era)})`);
      }
      // Only the proposed boss may carry the true lance encounter or drop the true lance.
      if (enemy.encounter !== undefined) {
        errors.push(`${label}: only ${PROPOSED_BOSS_ID} may have a true lance encounter`);
      }
      for (const hit of findTrueLanceRefs(enemy, label, [])) {
        errors.push(`${hit}: references ${TRUE_LANCE_ID}; only ${PROPOSED_BOSS_ID} may be tied to the true lance`);
      }
    }
    checkEnemyStats(enemy, label, data.stat_ranges, errors);
  });

  for (const layerId of layerSet) {
    if (!covered.has(layerId)) errors.push(`era layer ${layerId} has no enemy`);
  }

  const boss = enemies.find((e) => isObject(e) && e.enemy_id === PROPOSED_BOSS_ID);
  if (!boss) {
    errors.push(`missing proposed boss ${PROPOSED_BOSS_ID}`);
  } else {
    if (boss.status !== "proposed" || boss.boss_framing !== "proposed") {
      errors.push(`${PROPOSED_BOSS_ID}: boss framing must stay "proposed"`);
    }
    if (boss.tier !== "boss") errors.push(`${PROPOSED_BOSS_ID}: tier must be "boss"`);
    const encounter = boss.encounter;
    if (!isObject(encounter) || encounter.relic_id !== "holy_lance_true") {
      errors.push(`${PROPOSED_BOSS_ID}: encounter must be tied to relic holy_lance_true`);
    } else {
      if (encounter.status !== "proposed") errors.push(`${PROPOSED_BOSS_ID}: encounter status must be "proposed"`);
      if (encounter.spawn_chance !== "undecided") errors.push(`${PROPOSED_BOSS_ID}: spawn_chance must be "undecided"`);
      // No second chance/probability field may decide the spawn beside spawn_chance "undecided".
      for (const key of Object.keys(encounter)) {
        if (!BOSS_ENCOUNTER_KEYS.has(key)) {
          errors.push(`${PROPOSED_BOSS_ID}.encounter: unexpected field "${key}"; spawn_chance must stay "undecided"`);
        }
      }
    }
  }

  return { ok: errors.length === 0, errors, enemyCount: enemies.length, coveredLayerCount: covered.size };
}

function main(argv) {
  let fixture = DEFAULT_FIXTURE;
  let layersPath;
  const positional = [];
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--layers") {
      const next = argv[++i];
      if (!next) {
        console.error("era_enemies check FAILED: --layers needs a path");
        return 1;
      }
      layersPath = resolve(next);
    } else positional.push(argv[i]);
  }
  if (positional[0]) fixture = resolve(positional[0]);

  let data;
  try {
    data = readJson(fixture);
  } catch (err) {
    console.error(`era_enemies check FAILED: cannot read fixture ${fixture}: ${err.message}`);
    return 1;
  }
  let layers;
  try {
    layers = resolveLayerIds({ layersPath });
  } catch (err) {
    console.error(`era_enemies check FAILED: cannot read layer ids: ${err.message}`);
    return 1;
  }
  const result = validateEraEnemies(data, layers.ids);
  if (!result.ok) {
    console.error(`era_enemies check FAILED (${result.errors.length} error${result.errors.length === 1 ? "" : "s"}): ${fixture}`);
    for (const e of result.errors) console.error(`  - ${e}`);
    return 1;
  }
  console.log(`era_enemies check ok: ${result.enemyCount} enemies covering ${result.coveredLayerCount}/${layers.ids.length} era layers (layer ids from ${layers.source})`);
  return 0;
}

const invokedDirectly = process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href;
if (invokedDirectly) {
  process.exitCode = main(process.argv.slice(2));
}
