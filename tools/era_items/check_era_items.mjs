#!/usr/bin/env node
// Checks Frontier Battle era item and era lore fixtures.
// Schema: tools/era_items/era_items.schema.json. No dependencies.
import { readFileSync, realpathSync } from "node:fs";
import { fileURLToPath } from "node:url";

const SCHEMA_URL = new URL("./era_items.schema.json", import.meta.url);
const ITEMS_URL = new URL("../../content/item-fixtures/era_items_v0.json", import.meta.url);
const LORE_URL = new URL("../../content/lore-fixtures/era_lore_v0.json", import.meta.url);
const LAYERS_URL = new URL("../../content/world-fixtures/era_layers_v0.json", import.meta.url);

export const TRUE_LANCE_ID = "holy_lance_true";
export const DECOY_IDS = [
  "holy_lance_jerusalem",
  "holy_lance_antioch",
  "holy_lance_vatican",
  "holy_lance_vienna",
];

const STAT_FIELDS = ["attack", "defense", "crit_chance", "special_effect"];
const HISTORY_KEYS = new Set(["history", "historical_claim"]);
const FORBIDDEN_KEY = /(^|_)(nft|nfts|chain|chains|blockchain|mint|minting|minted|token_id|tokenid|erc721|erc1155|onchain|on_chain|smart_contract)(_|$)/i;

// Only the JSON Schema keywords this schema uses. Anything else throws,
// so a new rule in the schema cannot be skipped silently.
const KEYWORDS = new Set([
  "$schema", "$defs", "$ref", "title", "description",
  "type", "const", "enum", "minLength", "pattern",
  "minimum", "maximum",
  "required", "properties", "additionalProperties",
  "items", "minItems",
  "allOf", "anyOf", "if", "then",
  "oneOf",
]);

function typeOf(value) {
  if (value === null) return "null";
  if (Array.isArray(value)) return "array";
  if (typeof value === "number" && Number.isInteger(value)) return "integer";
  return typeof value;
}

function resolveRef(root, ref) {
  if (!ref.startsWith("#/")) throw new Error(`unsupported $ref ${ref}`);
  let node = root;
  for (const part of ref.slice(2).split("/")) {
    node = node?.[part];
  }
  if (!node || typeof node !== "object") throw new Error(`unresolved $ref ${ref}`);
  return node;
}

function validate(value, schema, path, root) {
  for (const key of Object.keys(schema)) {
    if (!KEYWORDS.has(key)) throw new Error(`unsupported schema keyword: ${key}`);
  }
  if (schema.$ref) return validate(value, resolveRef(root, schema.$ref), path, root);

  const errors = [];
  const fail = (message) => errors.push(`${path}: ${message}`);
  const type = typeOf(value);

  if (schema.type) {
    const ok = schema.type === type || (schema.type === "number" && type === "integer");
    if (!ok) return [`${path}: must be ${schema.type}`];
  }
  if ("const" in schema && value !== schema.const) fail(`must be ${JSON.stringify(schema.const)}`);
  if (schema.enum && !schema.enum.includes(value)) fail(`must be one of ${schema.enum.join(", ")}`);

  if (type === "string") {
    if (value.length < (schema.minLength ?? 0)) fail("must not be empty");
    if (schema.pattern && !new RegExp(schema.pattern, "u").test(value)) fail(`must match ${schema.pattern}`);
  }
  if (type === "integer" || type === "number") {
    if (schema.minimum !== undefined && value < schema.minimum) fail(`must be >= ${schema.minimum}`);
    if (schema.maximum !== undefined && value > schema.maximum) fail(`must be <= ${schema.maximum}`);
  }

  if (type === "object") {
    for (const key of schema.required ?? []) {
      if (!Object.hasOwn(value, key)) fail(`missing ${key}`);
    }
    for (const [key, child] of Object.entries(value)) {
      if (Object.hasOwn(schema.properties ?? {}, key)) {
        errors.push(...validate(child, schema.properties[key], `${path}.${key}`, root));
      } else if (schema.additionalProperties === false) {
        fail(`unknown field ${key}`);
      }
    }
  }

  if (type === "array") {
    if (value.length < (schema.minItems ?? 0)) fail(`needs at least ${schema.minItems} item(s)`);
    if (schema.items) {
      value.forEach((item, i) => errors.push(...validate(item, schema.items, `${path}[${i}]`, root)));
    }
  }

  for (const part of schema.allOf ?? []) errors.push(...validate(value, part, path, root));
  if (schema.anyOf) {
    const ok = schema.anyOf.some((part) => validate(value, part, path, root).length === 0);
    if (!ok) fail("must match at least one allowed shape");
  }
  if (schema.oneOf) {
    const count = schema.oneOf.filter((part) => validate(value, part, path, root).length === 0).length;
    if (count !== 1) fail("must match exactly one allowed shape");
  }
  if (schema.if && validate(value, schema.if, path, root).length === 0) {
    errors.push(...validate(value, schema.then ?? {}, path, root));
  }
  return errors;
}

function loadSchema() {
  return JSON.parse(readFileSync(SCHEMA_URL, "utf8"));
}

function isHttps(url) {
  return typeof url === "string" && /^https:\/\/[^\s]+$/.test(url);
}

function sourcesOk(sources) {
  return Array.isArray(sources) && sources.length > 0 && sources.every(isHttps);
}

function historyTextPresent(value) {
  if (typeof value === "string") return value.trim().length > 0;
  if (value && typeof value === "object" && !Array.isArray(value)) {
    const text = value.summary ?? value.text;
    return typeof text === "string" ? text.trim().length > 0 : true;
  }
  return value !== undefined && value !== null;
}

// Walk the whole document. Any history / historical_claim text needs a
// non-empty sources array of https:// URLs, on the claim itself or on its parent.
function checkHistoricalSources(node, path, parent, errors) {
  if (Array.isArray(node)) {
    node.forEach((child, i) => checkHistoricalSources(child, `${path}[${i}]`, node, errors));
    return;
  }
  if (!node || typeof node !== "object") return;

  for (const [key, child] of Object.entries(node)) {
    if (FORBIDDEN_KEY.test(key)) {
      errors.push(`${path}.${key}: forbidden NFT, chain or minting field`);
    }
    if (HISTORY_KEYS.has(key) && historyTextPresent(child)) {
      const own = child && typeof child === "object" && !Array.isArray(child) ? child.sources : undefined;
      const sibling = node.sources;
      const parentSources = parent && typeof parent === "object" && !Array.isArray(parent) ? parent.sources : undefined;
      const candidate = own ?? sibling ?? parentSources;
      if (!sourcesOk(candidate)) {
        errors.push(`${path}.${key}: historical text needs a non-empty sources array of https:// URLs`);
      }
    }
    checkHistoricalSources(child, `${path}.${key}`, node, errors);
  }
}

function duplicates(list, key, path, errors) {
  if (!Array.isArray(list)) return;
  const seen = new Set();
  for (const entry of list) {
    const id = entry?.[key];
    if (typeof id !== "string") continue;
    if (seen.has(id)) errors.push(`${path}: duplicate ${key} ${id}`);
    seen.add(id);
  }
}

function isBlank(value) {
  return typeof value === "string" && value.trim() === "";
}

// Reject history text that is only whitespace (schema minLength counts spaces).
function checkBlankHistory(node, path, errors) {
  if (Array.isArray(node)) {
    node.forEach((child, i) => checkBlankHistory(child, `${path}[${i}]`, errors));
    return;
  }
  if (!node || typeof node !== "object") return;
  for (const [key, child] of Object.entries(node)) {
    if (HISTORY_KEYS.has(key)) {
      if (isBlank(child)) errors.push(`${path}.${key}: historical text must not be blank (whitespace only)`);
      if (child && typeof child === "object" && !Array.isArray(child)) {
        for (const field of ["summary", "text"]) {
          if (isBlank(child[field])) errors.push(`${path}.${key}.${field}: historical text must not be blank (whitespace only)`);
        }
      }
    }
    checkBlankHistory(child, `${path}.${key}`, errors);
  }
}

const CATALOG_LABEL = "content/world-fixtures/era_layers_v0.json";

/**
 * Real era layer ids, world ids, and layer -> owning world from the PR 1 era layers catalog.
 * Fails CLOSED: { ok: false, problem } when the catalog is missing, unreadable, malformed, or empty.
 */
function loadRealLayers() {
  let text;
  try {
    text = readFileSync(LAYERS_URL, "utf8");
  } catch (error) {
    return { ok: false, problem: `cannot read ${CATALOG_LABEL}: ${error.code ?? error.message}` };
  }
  let doc;
  try {
    doc = JSON.parse(text);
  } catch (error) {
    return { ok: false, problem: `${CATALOG_LABEL} is not valid JSON: ${error.message}` };
  }
  if (!doc || typeof doc !== "object" || Array.isArray(doc) || !Array.isArray(doc.layers) || doc.layers.length === 0) {
    return { ok: false, problem: `${CATALOG_LABEL} is malformed or empty (no layers array with entries)` };
  }
  const layerIds = new Set();
  const layerWorld = new Map();
  const worldIds = new Set();
  for (const layer of doc.layers) {
    if (!layer || typeof layer !== "object" || typeof layer.layer_id !== "string" || layer.layer_id === "") {
      return { ok: false, problem: `${CATALOG_LABEL} is malformed (a layer has no layer_id)` };
    }
    layerIds.add(layer.layer_id);
    if (typeof layer.world_id === "string" && layer.world_id !== "") {
      layerWorld.set(layer.layer_id, layer.world_id);
      worldIds.add(layer.world_id);
    }
  }
  if (Array.isArray(doc.worlds)) {
    for (const world of doc.worlds) {
      if (typeof world?.world_id === "string" && world.world_id !== "") worldIds.add(world.world_id);
    }
  }
  if (worldIds.size === 0) return { ok: false, problem: `${CATALOG_LABEL} is malformed or empty (no world ids)` };
  return { ok: true, layerIds, worldIds, layerWorld };
}

function catalogError(real) {
  return `canonical era layers catalog unavailable, failing closed: ${real.problem}`;
}

function isDecoy(item) {
  return item?.role === "decoy" || DECOY_IDS.includes(item?.item_id);
}

function hasStats(item) {
  const stats = item?.stats;
  if (!stats || typeof stats !== "object") return false;
  return STAT_FIELDS.every((field) => Object.hasOwn(stats, field) && stats[field] !== null && stats[field] !== "");
}

export function validateEraItems(itemsData) {
  const schema = loadSchema();
  const errors = validate(itemsData, schema.$defs.era_items, "$", schema);
  checkHistoricalSources(itemsData, "$", null, errors);
  checkBlankHistory(itemsData, "$", errors);
  const real = loadRealLayers();
  if (!real.ok) errors.push(`$.era_layer_ids_ref: ${catalogError(real)}`);

  const items = Array.isArray(itemsData?.items) ? itemsData.items : [];
  duplicates(items, "item_id", "$.items", errors);

  const unique = items.filter((item) => item?.one_of_a_kind === true);
  if (unique.length > 1) {
    errors.push(`$.items: ${unique.length} one-of-a-kind items; at most one is allowed, and only ${TRUE_LANCE_ID}`);
  }
  for (const item of unique) {
    if (item?.item_id !== TRUE_LANCE_ID) {
      errors.push(`$.items: ${item?.item_id} is one_of_a_kind, but only ${TRUE_LANCE_ID} may be`);
    }
  }

  for (const item of items) {
    if (item?.rarity === "unique" && item?.item_id !== TRUE_LANCE_ID) {
      errors.push(`$.items: ${item?.item_id} has rarity unique, but only ${TRUE_LANCE_ID} may`);
    }
  }

  const originals = items.filter((item) => item?.item_id === TRUE_LANCE_ID);
  if (originals.length === 0) errors.push(`$.items: missing ${TRUE_LANCE_ID}`);
  for (const item of originals) {
    if (item.one_of_a_kind !== true) errors.push(`$.items: ${TRUE_LANCE_ID} must be one_of_a_kind true`);
    if (item.repeatable !== false) errors.push(`$.items: ${TRUE_LANCE_ID} must not be repeatable`);
    if (item.respawns !== false) errors.push(`$.items: ${TRUE_LANCE_ID} must not respawn`);
    if (item.role !== "original") errors.push(`$.items: ${TRUE_LANCE_ID} must have role original`);
  }

  for (const id of DECOY_IDS) {
    const found = items.filter((item) => item?.item_id === id);
    if (found.length === 0) {
      errors.push(`$.items: missing decoy relic ${id}`);
      continue;
    }
    for (const item of found) {
      if (!hasStats(item)) errors.push(`$.items: decoy relic ${id} is missing stats`);
      if (item.role !== "decoy") errors.push(`$.items: decoy relic ${id} must have role decoy`);
    }
  }

  // Each decoy has its own proposed stat profile.
  const decoyProfiles = new Map();
  for (const item of items) {
    if (!isDecoy(item) || !item?.stats || typeof item.stats !== "object") continue;
    const profile = JSON.stringify(STAT_FIELDS.map((field) => item.stats[field] ?? null));
    if (decoyProfiles.has(profile) && decoyProfiles.get(profile) !== item.item_id) {
      errors.push(`$.items: decoy relic ${item.item_id} has the same stats as decoy relic ${decoyProfiles.get(profile)}; decoy stats must be distinct`);
    } else if (!decoyProfiles.has(profile)) {
      decoyProfiles.set(profile, item.item_id);
    }
  }

  for (const item of items) {
    if (!isDecoy(item)) continue;
    if (item.repeatable !== true) {
      errors.push(`$.items: decoy relic ${item.item_id} must be repeatable`);
    }
    if (item.one_of_a_kind === true) {
      errors.push(`$.items: decoy relic ${item.item_id} must not be one_of_a_kind`);
    }
    if (item.respawns !== true) {
      errors.push(`$.items: decoy relic ${item.item_id} must respawn`);
    }
  }

  const knownLayers = new Set(itemsData?.era_layer_ids_ref?.layer_ids ?? []);
  // The fixture's own reference list cannot invent layers: every listed id must be a real PR 1 era layer.
  if (real.ok) {
    for (const layer of itemsData?.era_layer_ids_ref?.layer_ids ?? []) {
      if (!real.layerIds.has(layer)) {
        errors.push(`$.era_layer_ids_ref: ${layer} is not an era layer in content/world-fixtures/era_layers_v0.json`);
      }
    }
  }
  for (const item of items) {
    for (const layer of item?.era_layer_ids ?? []) {
      if (knownLayers.size > 0 && !knownLayers.has(layer)) {
        errors.push(`$.items: ${item.item_id} points to unknown era layer ${layer}`);
      }
      if (real.ok && !real.layerIds.has(layer)) {
        errors.push(`$.items: ${item.item_id} points to era layer ${layer}, which is not in content/world-fixtures/era_layers_v0.json`);
      }
      if (typeof item?.world_id === "string" && typeof layer === "string" && !layer.startsWith(`${item.world_id}__`)) {
        errors.push(`$.items: ${item.item_id} world_id ${item.world_id} does not match era layer ${layer}`);
      }
      // Catalog ownership: the layer's own world_id in the canonical catalog must be the item's world.
      const owner = real.ok && typeof layer === "string" ? real.layerWorld.get(layer) : undefined;
      if (owner !== undefined && typeof item?.world_id === "string" && item.world_id !== owner) {
        errors.push(`$.items: ${item.item_id} world_id ${item.world_id} does not own era layer ${layer} (catalog world ${owner})`);
      }
    }
    // A placed item (non-empty era_layer_ids) must name a real, non-empty world.
    if (Array.isArray(item?.era_layer_ids) && item.era_layer_ids.length > 0) {
      if (typeof item.world_id !== "string" || item.world_id.trim() === "") {
        errors.push(`$.items: ${item.item_id} is placed in era layers but has no world_id (got ${JSON.stringify(item.world_id)})`);
      }
    }
    if (real.ok && typeof item?.world_id === "string" && !real.worldIds.has(item.world_id)) {
      errors.push(`$.items: ${item.item_id} has unknown world_id ${item.world_id}`);
    }
    // The one-of-a-kind true lance is never placed in an era layer.
    if (item?.item_id === TRUE_LANCE_ID) {
      if (item.world_id !== null && item.world_id !== undefined) {
        errors.push(`$.items: ${TRUE_LANCE_ID} must stay unplaced (world_id must be null, got ${JSON.stringify(item.world_id)})`);
      }
      if (Array.isArray(item.era_layer_ids) && item.era_layer_ids.length > 0) {
        errors.push(`$.items: ${TRUE_LANCE_ID} must stay unplaced (era_layer_ids must be empty)`);
      }
    }
    // Only the true lance has the proposed boss holder.
    if (isDecoy(item) && item.boss_framing !== undefined) {
      errors.push(`$.items: decoy relic ${item.item_id} must not have boss_framing (only ${TRUE_LANCE_ID} is held by the proposed boss)`);
    }
    if (item?.role === "era_item" && (item.one_of_a_kind === true || item.repeatable !== true)) {
      errors.push(`$.items: era item ${item.item_id} must be repeatable and not one_of_a_kind`);
    }
  }
  return errors;
}

export function validateEraLore(loreData) {
  const schema = loadSchema();
  const errors = validate(loreData, schema.$defs.era_lore, "$", schema);
  checkHistoricalSources(loreData, "$", null, errors);
  checkBlankHistory(loreData, "$", errors);
  const real = loadRealLayers();
  if (!real.ok) errors.push(`$: ${catalogError(real)}`);
  if (real.ok) {
    for (const entry of Array.isArray(loreData?.entries) ? loreData.entries : []) {
      for (const world of Array.isArray(entry?.world_ids) ? entry.world_ids : []) {
        if (!real.worldIds.has(world)) {
          errors.push(`$.entries: ${entry.lore_id} names unknown world ${world}`);
        }
      }
    }
  }
  duplicates(loreData?.entries, "lore_id", "$.entries", errors);

  for (const entry of Array.isArray(loreData?.entries) ? loreData.entries : []) {
    if (entry?.content_kind === "historical" && !entry.history && !entry.historical_claim) {
      errors.push(`$.entries: ${entry.lore_id} is historical but has no history or historical_claim`);
    }
  }
  return errors;
}

export function validateAll(itemsData, loreData) {
  const errors = [
    ...validateEraItems(itemsData).map((e) => `items ${e}`),
    ...validateEraLore(loreData).map((e) => `lore ${e}`),
  ];

  const itemIds = new Set((itemsData?.items ?? []).map((item) => item?.item_id));
  const layers = new Set(itemsData?.era_layer_ids_ref?.layer_ids ?? []);
  for (const entry of loreData?.entries ?? []) {
    for (const id of entry?.related_item_ids ?? []) {
      if (!itemIds.has(id)) errors.push(`lore $.entries: ${entry.lore_id} relates to unknown item ${id}`);
    }
    for (const layer of entry?.era_layer_ids ?? []) {
      if (layers.size > 0 && !layers.has(layer)) {
        errors.push(`lore $.entries: ${entry.lore_id} points to unknown era layer ${layer}`);
      }
    }
  }
  return errors;
}

function readJson(pathOrUrl) {
  return JSON.parse(readFileSync(pathOrUrl, "utf8"));
}

function main(args) {
  if (args.length !== 0 && args.length !== 2) {
    console.error("usage: node tools/era_items/check_era_items.mjs [era_items.json era_lore.json]");
    return 2;
  }
  let errors;
  try {
    const items = readJson(args.length === 2 ? args[0] : ITEMS_URL);
    const lore = readJson(args.length === 2 ? args[1] : LORE_URL);
    errors = validateAll(items, lore);
  } catch (error) {
    errors = [error.message];
  }
  if (errors.length > 0) {
    for (const error of errors) console.error(error);
    return 1;
  }
  const itemsPath = args.length === 2 ? args[0] : "content/item-fixtures/era_items_v0.json";
  const lorePath = args.length === 2 ? args[1] : "content/lore-fixtures/era_lore_v0.json";
  console.log(`ok: ${itemsPath}`);
  console.log(`ok: ${lorePath}`);
  return 0;
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = main(process.argv.slice(2));
}
