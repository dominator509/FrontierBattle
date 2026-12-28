#!/usr/bin/env node
// Era layer (zone) checker for Frontier Battle ops-hub #394, PR 1.
// Node built-ins only. Validates content/world-fixtures/era_layers_v0.json
// against tools/era_zones/era_layers.schema.json plus cross-record rules.
//
// Usage:
//   node tools/era_zones/check_era_layers.mjs [fixture.json] [--canon <canon-package.json>]

import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
export const REPO_ROOT = resolve(HERE, "..", "..");
export const DEFAULT_FIXTURE = resolve(REPO_ROOT, "content/world-fixtures/era_layers_v0.json");
export const DEFAULT_CANON = resolve(REPO_ROOT, "content/canon-packages/dev/dev_seed_universe_package.json");
export const SCHEMA_PATH = resolve(HERE, "era_layers.schema.json");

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

/** Minimal JSON Schema (draft 2020-12 subset) validator for the keywords used by era_layers.schema.json. */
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
      errors.push(`${path}: must be of type ${types.join("|")}`);
      return errors;
    }
  }
  if (schema.not) {
    const sub = [];
    validateAgainstSchema(value, schema.not, root, path, sub);
    if (sub.length === 0) errors.push(`${path}: must not match forbidden schema (${JSON.stringify(value)})`);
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
    if (schema.additionalProperties !== undefined && schema.additionalProperties !== true) {
      for (const key of Object.keys(value)) {
        if (schema.properties && key in schema.properties) continue;
        if (schema.additionalProperties === false) errors.push(`${path}: unexpected field "${key}"`);
        else validateAgainstSchema(value[key], schema.additionalProperties, root, `${path}.${key}`, errors);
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

function checkRewardFlags(obj, path, errors) {
  if (!isObject(obj)) return;
  if (obj.grants_unique_reward === true) errors.push(`${path}: grants_unique_reward must not be true (era layers cannot grant unique rewards)`);
  if (obj.unique_reward_duplication_allowed === true) errors.push(`${path}: unique_reward_duplication_allowed must not be true`);
  if (obj.rewrites_core_canon === true) errors.push(`${path}: rewrites_core_canon must not be true (time travel cannot rewrite core canon)`);
}

export const TRUE_LANCE_ID = "holy_lance_true";
export const FULL_TIME_TRAVEL_RULE = "paradox_managed_late_game_only";

function isBlank(value) {
  return typeof value === "string" && value.trim() === "";
}

/** Find every place the one-of-a-kind true lance id appears (as a value or a key). */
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

function rewardIsUnique(reward) {
  if (!isObject(reward)) return false;
  if (reward.unique === true || reward.one_of_a_kind === true || reward.is_unique === true) return true;
  if (reward.repeatable === false && (reward.unique !== false)) {
    // a non-repeatable reward is treated as one-of-a-kind unless explicitly marked not unique
    if (reward.rarity === "unique" || reward.rarity === "one_of_a_kind" || reward.kind === "unique") return true;
  }
  for (const key of ["rarity", "kind", "type", "uniqueness"]) {
    if (typeof reward[key] === "string" && /^(unique|one_of_a_kind|one-of-a-kind)$/i.test(reward[key])) return true;
  }
  return false;
}

/**
 * Validate era layer data.
 * @param {unknown} data parsed era_layers fixture
 * @param {Iterable<string>} validWorldIds world ids allowed (Parallax-approved ids from the canon package)
 * @param {{schema?: object, canonWorldIds?: Iterable<string>}} [options]
 * @returns {{ok: boolean, errors: string[], layerCount: number, worldCount: number}}
 */
export function validateEraLayers(data, validWorldIds, options = {}) {
  const errors = [];
  const schema = options.schema ?? JSON.parse(readFileSync(SCHEMA_PATH, "utf8"));
  const valid = new Set(validWorldIds ?? []);
  if (valid.size === 0) errors.push("no valid world ids supplied (canon package missing approved destinations?)");

  if (!isObject(data)) {
    errors.push("$: fixture must be a JSON object");
    return { ok: false, errors, layerCount: 0, worldCount: 0 };
  }

  validateAgainstSchema(data, schema, schema, "$", errors);
  scanForbiddenKeys(data, "$", errors);
  checkRewardFlags(data, "$", errors);
  checkRewardFlags(data.parallax_collider_rules, "$.parallax_collider_rules", errors);
  checkRewardFlags(data.reward_validation_policy, "$.reward_validation_policy", errors);

  const rules = data.parallax_collider_rules;
  if (isObject(rules)) {
    if (rules.approved_content_records_only !== true) errors.push("$.parallax_collider_rules: approved_content_records_only must be true");
    if (rules.paradox_managed_time_travel !== true) errors.push("$.parallax_collider_rules: paradox_managed_time_travel must be true");
    if (rules.rewrites_core_canon !== false) errors.push("$.parallax_collider_rules: rewrites_core_canon must be false");
  }
  // Required unconditionally: a missing rules object, a deleted/missing rule, a non-string, or a wrong value all fail.
  if (!isObject(rules) || rules.full_time_travel_rule !== FULL_TIME_TRAVEL_RULE) {
    const got = isObject(rules) ? rules.full_time_travel_rule : undefined;
    errors.push(`$.parallax_collider_rules.full_time_travel_rule: must be present and equal ${JSON.stringify(FULL_TIME_TRAVEL_RULE)} (full time travel stays late game only), got ${isObject(rules) && !("full_time_travel_rule" in rules) ? "missing" : JSON.stringify(got)}`);
  }

  // Era layers may never hand out the one-of-a-kind true lance, through rewards or any extra field (e.g. drops).
  for (const hit of findTrueLanceRefs(data, "$", [])) {
    errors.push(`${hit}: references ${TRUE_LANCE_ID}; era layers cannot grant or drop the one-of-a-kind true lance`);
  }

  const layers = Array.isArray(data.layers) ? data.layers : [];
  const seen = new Map();
  const layerIds = new Set();
  const byWorld = new Map();

  layers.forEach((layer, i) => {
    const path = `$.layers[${i}]`;
    if (!isObject(layer)) { errors.push(`${path}: layer must be an object`); return; }
    const id = layer.layer_id;
    const label = typeof id === "string" ? `${path} (${id})` : path;
    if (typeof id === "string") {
      if (seen.has(id)) errors.push(`${label}: duplicate layer_id (first seen at $.layers[${seen.get(id)}])`);
      else seen.set(id, i);
      layerIds.add(id);
    }
    if (typeof layer.world_id === "string" && !valid.has(layer.world_id)) {
      errors.push(`${label}: unknown world_id "${layer.world_id}" (not a Parallax-approved world in the canon package)`);
    }
    if (typeof id === "string" && typeof layer.world_id === "string") {
      const m = /^(.+)__(past|future)_[a-z0-9_]+$/.exec(id);
      if (m && m[1] !== layer.world_id) errors.push(`${label}: layer_id prefix "${m[1]}" does not match world_id "${layer.world_id}"`);
      if (m && typeof layer.era_direction === "string" && m[2] !== layer.era_direction) {
        errors.push(`${label}: layer_id era "${m[2]}" does not match era_direction "${layer.era_direction}"`);
      }
    }
    if (isBlank(layer.display_name)) errors.push(`${label}.display_name: must not be blank (whitespace only)`);
    checkRewardFlags(layer, label, errors);
    if (layer.approved_content_records_only !== true) errors.push(`${label}: approved_content_records_only must be true`);
    if (layer.paradox_managed_time_travel !== true) errors.push(`${label}: paradox_managed_time_travel must be true`);
    if (layer.rewrites_core_canon !== false) errors.push(`${label}: rewrites_core_canon must be false`);
    if (layer.grants_unique_reward !== false) errors.push(`${label}: grants_unique_reward must be false`);
    if (Array.isArray(layer.rewards)) {
      layer.rewards.forEach((reward, j) => {
        if (rewardIsUnique(reward)) errors.push(`${label}.rewards[${j}]: reward is marked unique/one-of-a-kind; era layers cannot grant unique rewards`);
        checkRewardFlags(reward, `${label}.rewards[${j}]`, errors);
      });
    }
    if (typeof layer.world_id === "string") {
      if (!byWorld.has(layer.world_id)) byWorld.set(layer.world_id, []);
      byWorld.get(layer.world_id).push(layer);
    }
  });

  const worlds = Array.isArray(data.worlds) ? data.worlds : [];
  const declaredWorlds = new Set();
  worlds.forEach((w, i) => {
    const path = `$.worlds[${i}]`;
    if (!isObject(w)) { errors.push(`${path}: world entry must be an object`); return; }
    if (typeof w.world_id === "string") {
      if (!valid.has(w.world_id)) errors.push(`${path}: unknown world_id "${w.world_id}" (not a Parallax-approved world in the canon package)`);
      if (declaredWorlds.has(w.world_id)) errors.push(`${path}: duplicate world entry "${w.world_id}"`);
      declaredWorlds.add(w.world_id);
    }
    if (Array.isArray(w.layer_ids)) {
      const listed = new Set();
      for (const lid of w.layer_ids) {
        if (!layerIds.has(lid)) errors.push(`${path}: layer_ids references missing layer "${lid}"`);
        if (listed.has(lid)) errors.push(`${path}: layer_ids lists "${lid}" more than once`);
        listed.add(lid);
        const owner = layers.find((l) => isObject(l) && l.layer_id === lid);
        if (owner && typeof w.world_id === "string" && typeof owner.world_id === "string" && owner.world_id !== w.world_id) {
          errors.push(`${path}: layer_ids lists "${lid}", which belongs to world "${owner.world_id}", not "${w.world_id}"`);
        }
      }
      if (typeof w.world_id === "string") {
        for (const layer of byWorld.get(w.world_id) ?? []) {
          if (typeof layer.layer_id === "string" && !listed.has(layer.layer_id)) {
            errors.push(`${path}: layer_ids omits "${layer.layer_id}", which belongs to world "${w.world_id}"`);
          }
        }
      }
    }
  });

  // Coverage: every approved world gets exactly one past and one future layer (proposed contract for PR 2 / PR 3).
  for (const wid of valid) {
    const ls = byWorld.get(wid) ?? [];
    const past = ls.filter((l) => l.era_direction === "past").length;
    const future = ls.filter((l) => l.era_direction === "future").length;
    if (past !== 1 || future !== 1) {
      errors.push(`world "${wid}": expected exactly 1 past and 1 future layer (found ${past} past, ${future} future)`);
    }
    if (!declaredWorlds.has(wid)) errors.push(`world "${wid}": missing from $.worlds`);
  }

  return { ok: errors.length === 0, errors, layerCount: layers.length, worldCount: byWorld.size };
}

/** Load Parallax-approved world ids from the canon package (falls back to non-dev world ids). */
export function loadValidWorldIds(canonPath = DEFAULT_CANON) {
  const canon = JSON.parse(readFileSync(canonPath, "utf8"));
  const worldIds = new Set((Array.isArray(canon.worlds) ? canon.worlds : []).map((w) => w?.id).filter((id) => typeof id === "string"));
  const approved = canon.parallax_collider?.approved_destination_ids;
  if (Array.isArray(approved) && approved.length > 0) {
    return approved.filter((id) => worldIds.has(id));
  }
  return [...worldIds].filter((id) => id !== "dev_world_01");
}

export function readJson(path) {
  return JSON.parse(readFileSync(path, "utf8"));
}

function main(argv) {
  let fixture = DEFAULT_FIXTURE;
  let canon = DEFAULT_CANON;
  const positional = [];
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--canon") canon = resolve(argv[++i]);
    else positional.push(argv[i]);
  }
  if (positional[0]) fixture = resolve(positional[0]);

  let data;
  let validIds;
  try {
    data = readJson(fixture);
  } catch (err) {
    console.error(`era_layers check FAILED: cannot read fixture ${fixture}: ${err.message}`);
    return 1;
  }
  try {
    validIds = loadValidWorldIds(canon);
  } catch (err) {
    console.error(`era_layers check FAILED: cannot read canon package ${canon}: ${err.message}`);
    return 1;
  }
  const result = validateEraLayers(data, validIds);
  if (!result.ok) {
    console.error(`era_layers check FAILED (${result.errors.length} error${result.errors.length === 1 ? "" : "s"}): ${fixture}`);
    for (const e of result.errors) console.error(`  - ${e}`);
    return 1;
  }
  console.log(`era_layers check ok: ${result.layerCount} layers across ${result.worldCount} worlds (${validIds.length} Parallax-approved canon worlds)`);
  return 0;
}

const invokedDirectly = process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href;
if (invokedDirectly) {
  process.exitCode = main(process.argv.slice(2));
}
