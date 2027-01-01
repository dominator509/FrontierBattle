#!/usr/bin/env node
// Frontier Battle era balance checker (ops-hub #398).
// Reads the era enemy and era item fixtures WITHOUT modifying them and reports,
// per world and era, outliers in enemy strength and item power.
// Node built-ins only. Report mode exits 0 even when outliers are found.
//
// OUTLIER RULE (see RULE_TEXT below, printed in every report):
//   Entry level: peers are enemies of the same tier, or items of the same rarity
//   within the same placement class (era-linked vs unplaced/global).
//   An entry is an outlier when its peer group has >= 4 scored members AND
//   (|modified z| >= 3.5, when MAD > 0) OR (score outside the Tukey fence
//   [Q1 - 1.5*IQR, Q3 + 1.5*IQR]) AND |score - peer median| / |peer median| >= 0.10.
//   Pocket level: each (world_id, era) pocket's mean enemy strength and mean item
//   power is compared with the same rule against all pockets that have that metric.

import { readFileSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import path from "node:path";

export const CHECKER_VERSION = "era_balance.v0";

export const ENEMY_STRENGTH_WEIGHTS = Object.freeze({
  hp: 1,
  attack: 3,
  defense: 2,
  move: 1,
  range: 1.5,
  initiative: 1,
});

export const ITEM_POWER_WEIGHTS = Object.freeze({
  attack: 1,
  defense: 1,
  crit_chance: 20,
});

export const OUTLIER_RULE = Object.freeze({
  min_peer_group_size: 4,
  modified_z_threshold: 3.5,
  modified_z_constant: 0.6745,
  iqr_multiplier: 1.5,
  min_relative_deviation: 0.1,
  quartile_method: "linear interpolation at index (n-1)*p on the sorted values (R/NumPy type 7)",
});

export const RULE_TEXT = [
  "Enemy strength = 1*hp + 3*attack + 2*defense + 1*move + 1.5*range + 1*initiative (stats.*).",
  "Item power = 1*attack + 1*defense + 20*crit_chance (stats.*). special_effect is prose and is not scored.",
  "Entry peers: enemies of the same tier; items of the same rarity within the same placement class (era-linked vs unplaced/global).",
  "Pocket = one (world_id, era). Pocket enemy strength = mean enemy strength in the pocket; pocket item power = mean item power of era-linked items placed in the pocket.",
  "Outlier rule (entries vs peers, and pocket means vs all pockets with that metric): the comparison group has at least 4 values AND",
  "  (modified z-score |0.6745 * (x - median) / MAD| >= 3.5, evaluated only when MAD > 0)",
  "  OR (x < Q1 - 1.5*IQR or x > Q3 + 1.5*IQR, quartiles by linear interpolation at index (n-1)*p)",
  "  AND |x - median| / |median| >= 0.10 (practical-significance gate, so tiny gaps inside a tightly clustered group are not flagged).",
  "Direction: high when x > median, low when x < median. Severity = |x - median| / |median|.",
  "Within a single (world_id, era) pocket, entries are also compared with each other by the same rule, but only when that pocket holds at least 4 entries of that kind.",
  "Unplaced entries (no world_id/era, or items with no era_layer_ids, e.g. global relics) are scored and compared within their peer group, listed separately, and excluded from pocket means.",
].join("\n");

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const REPO_ROOT = path.resolve(HERE, "..", "..");
export const DEFAULT_ENEMIES_PATH = path.join(REPO_ROOT, "content", "enemy-fixtures", "era_enemies_v0.json");
export const DEFAULT_ITEMS_PATH = path.join(REPO_ROOT, "content", "item-fixtures", "era_items_v0.json");

export class InputError extends Error {
  constructor(message) {
    super(message);
    this.name = "InputError";
  }
}

const round = (x, d = 4) => (x === null || x === undefined || !Number.isFinite(x) ? null : Number(x.toFixed(d)));

export function median(values) {
  if (!values.length) return null;
  const s = [...values].sort((a, b) => a - b);
  const n = s.length;
  return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2;
}

export function quantile(values, p) {
  if (!values.length) return null;
  const s = [...values].sort((a, b) => a - b);
  const idx = (s.length - 1) * p;
  const lo = Math.floor(idx);
  const hi = Math.ceil(idx);
  return s[lo] + (s[hi] - s[lo]) * (idx - lo);
}

export function describeGroup(values) {
  const med = median(values);
  const mad = med === null ? null : median(values.map((v) => Math.abs(v - med)));
  const q1 = quantile(values, 0.25);
  const q3 = quantile(values, 0.75);
  const iqr = q1 === null ? null : q3 - q1;
  return {
    n: values.length,
    median: med,
    mad,
    q1,
    q3,
    iqr,
    lower_fence: iqr === null ? null : q1 - OUTLIER_RULE.iqr_multiplier * iqr,
    upper_fence: iqr === null ? null : q3 + OUTLIER_RULE.iqr_multiplier * iqr,
  };
}

// Evaluate one value against a comparison group. Returns the statistics and the verdict.
export function evaluate(value, groupValues) {
  const g = describeGroup(groupValues);
  const result = {
    group_n: g.n,
    group_median: round(g.median),
    group_mad: round(g.mad),
    lower_fence: round(g.lower_fence),
    upper_fence: round(g.upper_fence),
    modified_z: null,
    relative_deviation: null,
    triggered_by: [],
    outlier: false,
    direction: null,
    evaluated: g.n >= OUTLIER_RULE.min_peer_group_size,
  };
  if (g.median === null) return result;
  if (g.mad !== null && g.mad > 0) {
    result.modified_z = round((OUTLIER_RULE.modified_z_constant * (value - g.median)) / g.mad);
  }
  const denom = Math.abs(g.median);
  result.relative_deviation = denom > 0 ? round((value - g.median) / denom) : value === g.median ? 0 : null;
  if (!result.evaluated) return result;
  const mzHit = result.modified_z !== null && Math.abs(result.modified_z) >= OUTLIER_RULE.modified_z_threshold;
  const iqrHit = value < g.lower_fence || value > g.upper_fence;
  const relHit =
    result.relative_deviation === null
      ? value !== g.median
      : Math.abs(result.relative_deviation) >= OUTLIER_RULE.min_relative_deviation;
  if (mzHit) result.triggered_by.push("modified_z");
  if (iqrHit) result.triggered_by.push("iqr_fence");
  if ((mzHit || iqrHit) && relHit && value !== g.median) {
    result.outlier = true;
    result.direction = value > g.median ? "high" : "low";
  } else {
    result.triggered_by = [];
  }
  return result;
}

function isFiniteNumber(v) {
  return typeof v === "number" && Number.isFinite(v);
}

function readJson(file, label) {
  let text;
  try {
    text = readFileSync(file, "utf8");
  } catch (err) {
    throw new InputError(`cannot read ${label} file ${file}: ${err.code || err.message}`);
  }
  try {
    return JSON.parse(text);
  } catch (err) {
    throw new InputError(`${label} file ${file} is not valid JSON: ${err.message}`);
  }
}

function requireArray(doc, key, label) {
  if (Array.isArray(doc)) return doc;
  if (doc && typeof doc === "object" && Array.isArray(doc[key])) return doc[key];
  throw new InputError(`${label} fixture must be an array or an object with a "${key}" array`);
}

function requireStats(entry, fields, label, id) {
  const stats = entry.stats;
  if (!stats || typeof stats !== "object" || Array.isArray(stats)) {
    throw new InputError(`${label} ${id} has no stats object`);
  }
  for (const f of fields) {
    if (!isFiniteNumber(stats[f])) {
      throw new InputError(`${label} ${id} stats.${f} must be a finite number (got ${JSON.stringify(stats[f])})`);
    }
  }
}

function weighted(stats, weights) {
  let total = 0;
  for (const [k, w] of Object.entries(weights)) total += w * stats[k];
  return total;
}

export function enemyStrength(stats) {
  return weighted(stats, ENEMY_STRENGTH_WEIGHTS);
}

export function itemPower(stats) {
  return weighted(stats, ITEM_POWER_WEIGHTS);
}

const ERA_IN_LAYER = /__(past|future)(?:_|$)/;

export function eraFromLayerId(layerId) {
  if (typeof layerId !== "string") return null;
  const m = ERA_IN_LAYER.exec(layerId);
  return m ? m[1] : null;
}

function worldFromLayerId(layerId) {
  if (typeof layerId !== "string") return null;
  const i = layerId.indexOf("__");
  return i > 0 ? layerId.slice(0, i) : null;
}

export const ENEMY_TIERS = Object.freeze(["standard", "elite", "boss"]);
export const ERAS = Object.freeze(["past", "future"]);
export const ITEM_RARITIES = Object.freeze(["unique", "rare", "uncommon", "common"]);

function nonEmptyString(v) {
  return typeof v === "string" && v.trim() !== "" ? v : null;
}

export function normalizeEnemies(doc) {
  const list = requireArray(doc, "enemies", "enemy");
  if (list.length === 0) throw new InputError("enemy fixture has an empty enemies list");
  const seen = new Set();
  return list.map((e, i) => {
    if (!e || typeof e !== "object" || Array.isArray(e)) throw new InputError(`enemy at index ${i} is not an object`);
    const id = nonEmptyString(e.enemy_id);
    if (!id) throw new InputError(`enemy at index ${i} has no enemy_id`);
    if (seen.has(id)) throw new InputError(`duplicate enemy_id ${id}`);
    seen.add(id);
    requireStats(e, Object.keys(ENEMY_STRENGTH_WEIGHTS), "enemy", id);
    for (const f of Object.keys(ENEMY_STRENGTH_WEIGHTS)) {
      if (e.stats[f] < 0) throw new InputError(`enemy ${id} stats.${f} is negative (${e.stats[f]})`);
    }
    const tier = nonEmptyString(e.tier);
    if (!tier) throw new InputError(`enemy ${id} has no tier`);
    if (!ENEMY_TIERS.includes(tier)) throw new InputError(`enemy ${id} has unknown tier ${JSON.stringify(tier)} (expected one of ${ENEMY_TIERS.join(", ")})`);
    let world = nonEmptyString(e.world_id);
    let era = nonEmptyString(e.era);
    const layer = nonEmptyString(e.layer_id);
    if (era && !ERAS.includes(era)) throw new InputError(`enemy ${id} era ${JSON.stringify(era)} is neither past nor future`);
    if (!era && layer) era = eraFromLayerId(layer);
    if (!world && layer) world = worldFromLayerId(layer);
    const layerWorld = layer ? worldFromLayerId(layer) : null;
    if (world && layerWorld && world !== layerWorld) {
      throw new InputError(`enemy ${id} world_id ${JSON.stringify(world)} does not match layer ${layer}`);
    }
    const placed = Boolean(world && era);
    return {
      enemy_id: id,
      tier,
      role: nonEmptyString(e.role),
      world_id: placed ? world : null,
      era: placed ? era : null,
      layer_id: layer,
      placed,
      score: enemyStrength(e.stats),
    };
  });
}

export function normalizeItems(doc) {
  const list = requireArray(doc, "items", "item");
  if (list.length === 0) throw new InputError("item fixture has an empty items list");
  const seen = new Set();
  return list.map((it, i) => {
    if (!it || typeof it !== "object" || Array.isArray(it)) throw new InputError(`item at index ${i} is not an object`);
    const id = nonEmptyString(it.item_id);
    if (!id) throw new InputError(`item at index ${i} has no item_id`);
    if (seen.has(id)) throw new InputError(`duplicate item_id ${id}`);
    seen.add(id);
    requireStats(it, Object.keys(ITEM_POWER_WEIGHTS), "item", id);
    const crit = it.stats.crit_chance;
    if (crit < 0 || crit > 1) throw new InputError(`item ${id} stats.crit_chance must be between 0 and 1 (got ${crit})`);
    const rarity = nonEmptyString(it.rarity);
    if (!rarity) throw new InputError(`item ${id} has no rarity`);
    if (!ITEM_RARITIES.includes(rarity)) throw new InputError(`item ${id} has unknown rarity ${JSON.stringify(rarity)} (expected one of ${ITEM_RARITIES.join(", ")})`);
    if (it.era_layer_ids !== undefined && it.era_layer_ids !== null && !Array.isArray(it.era_layer_ids)) {
      throw new InputError(`item ${id} era_layer_ids must be an array (got ${JSON.stringify(it.era_layer_ids)})`);
    }
    const layers = Array.isArray(it.era_layer_ids) ? it.era_layer_ids : [];
    const seenLayers = new Set();
    for (const layer of layers) {
      if (typeof layer !== "string" || layer.trim() === "") throw new InputError(`item ${id} has an invalid era layer id ${JSON.stringify(layer)}`);
      if (seenLayers.has(layer)) throw new InputError(`item ${id} lists era layer ${layer} more than once`);
      seenLayers.add(layer);
    }
    const placements = [];
    const unparsed_layers = [];
    for (const layer of layers) {
      const era = eraFromLayerId(layer);
      if (!era) throw new InputError(`item ${id} era layer ${layer} names neither past nor future`);
      const layerWorld = worldFromLayerId(layer);
      const itemWorld = nonEmptyString(it.world_id);
      if (itemWorld && layerWorld && itemWorld !== layerWorld) {
        throw new InputError(`item ${id} world_id ${JSON.stringify(itemWorld)} does not match layer ${layer}`);
      }
      const world = itemWorld || layerWorld;
      if (world) placements.push({ world_id: world, era, layer_id: layer });
      else unparsed_layers.push(layer);
    }
    // Items with no era layer (global/relic items) or whose layers carry no readable era are unplaced.
    const placed = placements.length > 0;
    return {
      item_id: id,
      rarity,
      item_kind: nonEmptyString(it.item_kind),
      role: nonEmptyString(it.role),
      world_id: nonEmptyString(it.world_id),
      placements,
      unparsed_layers,
      placement_class: placed ? "era_linked" : "unplaced",
      placed,
      score: itemPower(it.stats),
    };
  });
}

function pocketKey(world, era) {
  return `${world}/${era}`;
}

function mean(values) {
  return values.reduce((s, v) => s + v, 0) / values.length;
}

function groupBy(rows, keyFn) {
  const m = new Map();
  for (const r of rows) {
    const k = keyFn(r);
    if (!m.has(k)) m.set(k, []);
    m.get(k).push(r);
  }
  return m;
}

function entryRecord(row, idKey, verdict, extra = {}) {
  return {
    [idKey]: row[idKey],
    score: round(row.score),
    ...extra,
    ...verdict,
  };
}

export function analyze(enemyDoc, itemDoc, sources = {}) {
  const enemies = normalizeEnemies(enemyDoc);
  const items = normalizeItems(itemDoc);

  // Entry-level peer comparison.
  const enemyPeers = groupBy(enemies, (e) => e.tier);
  const enemyEntries = enemies.map((e) => {
    const verdict = evaluate(e.score, enemyPeers.get(e.tier).map((p) => p.score));
    return entryRecord(e, "enemy_id", verdict, {
      tier: e.tier,
      role: e.role,
      world_id: e.world_id,
      era: e.era,
      placed: e.placed,
      peer_group: `tier=${e.tier}`,
    });
  });

  const itemPeers = groupBy(items, (it) => `${it.placement_class}|${it.rarity}`);
  const classGroups = groupBy(items, (it) => it.placement_class);
  const itemEntries = items.map((it) => {
    let peers = itemPeers.get(`${it.placement_class}|${it.rarity}`);
    let peerLabel = `placement=${it.placement_class}, rarity=${it.rarity}`;
    let fallback = false;
    if (peers.length < OUTLIER_RULE.min_peer_group_size) {
      const wider = classGroups.get(it.placement_class);
      if (wider.length >= OUTLIER_RULE.min_peer_group_size) {
        peers = wider;
        peerLabel = `placement=${it.placement_class}, all rarities (rarity group smaller than ${OUTLIER_RULE.min_peer_group_size})`;
        fallback = true;
      }
    }
    const verdict = evaluate(it.score, peers.map((p) => p.score));
    return entryRecord(it, "item_id", verdict, {
      rarity: it.rarity,
      item_kind: it.item_kind,
      role: it.role,
      placement_class: it.placement_class,
      placed: it.placed,
      placements: it.placements.map((p) => pocketKey(p.world_id, p.era)),
      unparsed_layers: it.unparsed_layers,
      peer_group: peerLabel,
      peer_group_fallback: fallback,
    });
  });

  // Pockets.
  const pockets = new Map();
  const pocket = (world, era) => {
    const k = pocketKey(world, era);
    if (!pockets.has(k)) pockets.set(k, { pocket: k, world_id: world, era, enemies: [], items: [] });
    return pockets.get(k);
  };
  for (const e of enemyEntries) if (e.placed) pocket(e.world_id, e.era).enemies.push(e);
  for (const it of itemEntries) {
    const src = items.find((x) => x.item_id === it.item_id);
    for (const p of src.placements) pocket(p.world_id, p.era).items.push(it);
  }

  const pocketList = [...pockets.values()].sort((a, b) => a.pocket.localeCompare(b.pocket));
  for (const p of pocketList) {
    p.enemy_mean = p.enemies.length ? mean(p.enemies.map((e) => e.score)) : null;
    p.item_mean = p.items.length ? mean(p.items.map((i) => i.score)) : null;
  }
  const enemyMeans = pocketList.filter((p) => p.enemy_mean !== null).map((p) => p.enemy_mean);
  const itemMeans = pocketList.filter((p) => p.item_mean !== null).map((p) => p.item_mean);

  const pocketReports = pocketList.map((p) => {
    const enemyPocket = p.enemy_mean === null ? null : evaluate(p.enemy_mean, enemyMeans);
    const itemPocket = p.item_mean === null ? null : evaluate(p.item_mean, itemMeans);
    const withinEnemies = p.enemies.map((e) => ({
      enemy_id: e.enemy_id,
      ...evaluate(e.score, p.enemies.map((x) => x.score)),
    }));
    const withinItems = p.items.map((it) => ({
      item_id: it.item_id,
      ...evaluate(it.score, p.items.map((x) => x.score)),
    }));
    return {
      pocket: p.pocket,
      world_id: p.world_id,
      era: p.era,
      enemy_count: p.enemies.length,
      item_count: p.items.length,
      enemy_mean: round(p.enemy_mean),
      item_mean: round(p.item_mean),
      enemy_pocket_verdict: enemyPocket,
      item_pocket_verdict: itemPocket,
      enemies: p.enemies
        .map((e) => ({
          enemy_id: e.enemy_id,
          tier: e.tier,
          role: e.role,
          score: e.score,
          outlier: e.outlier,
          direction: e.direction,
          modified_z: e.modified_z,
          relative_deviation: e.relative_deviation,
          peer_group: e.peer_group,
        }))
        .sort((a, b) => b.score - a.score || a.enemy_id.localeCompare(b.enemy_id)),
      items: p.items
        .map((it) => ({
          item_id: it.item_id,
          rarity: it.rarity,
          item_kind: it.item_kind,
          score: it.score,
          outlier: it.outlier,
          direction: it.direction,
          modified_z: it.modified_z,
          relative_deviation: it.relative_deviation,
          peer_group: it.peer_group,
        }))
        .sort((a, b) => b.score - a.score || a.item_id.localeCompare(b.item_id)),
      within_pocket_enemy_outliers: withinEnemies.filter((w) => w.outlier).map((w) => w.enemy_id),
      within_pocket_item_outliers: withinItems.filter((w) => w.outlier).map((w) => w.item_id),
      within_pocket_evaluated: p.enemies.length >= OUTLIER_RULE.min_peer_group_size || p.items.length >= OUTLIER_RULE.min_peer_group_size,
    };
  });

  const bySeverity = (a, b) =>
    Math.abs(b.relative_deviation ?? 0) - Math.abs(a.relative_deviation ?? 0) ||
    String(a.enemy_id ?? a.item_id ?? a.pocket).localeCompare(String(b.enemy_id ?? b.item_id ?? b.pocket));

  const enemyOutliers = enemyEntries.filter((e) => e.outlier).sort(bySeverity);
  const itemOutliers = itemEntries.filter((it) => it.outlier).sort(bySeverity);
  const enemyPocketOutliers = pocketReports
    .filter((p) => p.enemy_pocket_verdict && p.enemy_pocket_verdict.outlier)
    .map((p) => ({
      pocket: p.pocket,
      mean: p.enemy_mean,
      enemy_ids: p.enemies.map((e) => e.enemy_id),
      ...p.enemy_pocket_verdict,
    }))
    .sort(bySeverity);
  const itemPocketOutliers = pocketReports
    .filter((p) => p.item_pocket_verdict && p.item_pocket_verdict.outlier)
    .map((p) => ({
      pocket: p.pocket,
      mean: p.item_mean,
      item_ids: p.items.map((i) => i.item_id),
      ...p.item_pocket_verdict,
    }))
    .sort(bySeverity);
  const withinPocket = [];
  for (const p of pocketReports) {
    for (const id of p.within_pocket_enemy_outliers) withinPocket.push({ pocket: p.pocket, kind: "enemy", id });
    for (const id of p.within_pocket_item_outliers) withinPocket.push({ pocket: p.pocket, kind: "item", id });
  }

  const outlierCount =
    enemyOutliers.length + itemOutliers.length + enemyPocketOutliers.length + itemPocketOutliers.length + withinPocket.length;

  return {
    checker: CHECKER_VERSION,
    sources: {
      enemies: sources.enemies ?? DEFAULT_ENEMIES_PATH,
      items: sources.items ?? DEFAULT_ITEMS_PATH,
    },
    rule: RULE_TEXT,
    scoring: {
      enemy_strength_weights: ENEMY_STRENGTH_WEIGHTS,
      item_power_weights: ITEM_POWER_WEIGHTS,
      outlier_rule: OUTLIER_RULE,
    },
    counts: {
      enemies: enemies.length,
      enemies_placed: enemies.filter((e) => e.placed).length,
      enemies_unplaced: enemies.filter((e) => !e.placed).length,
      items: items.length,
      items_era_linked: items.filter((i) => i.placed).length,
      items_unplaced: items.filter((i) => !i.placed).length,
      pockets: pocketReports.length,
      outliers_total: outlierCount,
    },
    worst_findings: {
      enemy_strength_outliers: enemyOutliers.map(summarizeEnemy),
      item_power_outliers: itemOutliers.map(summarizeItem),
      enemy_strength_pocket_outliers: enemyPocketOutliers,
      item_power_pocket_outliers: itemPocketOutliers,
      within_pocket_outliers: withinPocket,
    },
    pockets: pocketReports,
    unplaced: {
      enemies: enemyEntries.filter((e) => !e.placed).map(summarizeEnemy),
      items: itemEntries.filter((i) => !i.placed).map(summarizeItem),
    },
    entries: {
      enemies: enemyEntries.map(summarizeEnemy),
      items: itemEntries.map(summarizeItem),
    },
  };
}

function summarizeEnemy(e) {
  return {
    enemy_id: e.enemy_id,
    world_id: e.world_id,
    era: e.era,
    tier: e.tier,
    role: e.role,
    score: e.score,
    peer_group: e.peer_group,
    group_n: e.group_n,
    group_median: e.group_median,
    modified_z: e.modified_z,
    relative_deviation: e.relative_deviation,
    triggered_by: e.triggered_by,
    outlier: e.outlier,
    direction: e.direction,
    evaluated: e.evaluated,
  };
}

function summarizeItem(it) {
  return {
    item_id: it.item_id,
    placements: it.placements,
    placement_class: it.placement_class,
    rarity: it.rarity,
    item_kind: it.item_kind,
    role: it.role,
    score: it.score,
    peer_group: it.peer_group,
    peer_group_fallback: it.peer_group_fallback,
    group_n: it.group_n,
    group_median: it.group_median,
    modified_z: it.modified_z,
    relative_deviation: it.relative_deviation,
    triggered_by: it.triggered_by,
    outlier: it.outlier,
    direction: it.direction,
    evaluated: it.evaluated,
  };
}

export function loadAndAnalyze(enemiesPath = DEFAULT_ENEMIES_PATH, itemsPath = DEFAULT_ITEMS_PATH) {
  const enemyDoc = readJson(enemiesPath, "enemy");
  const itemDoc = readJson(itemsPath, "item");
  return analyze(enemyDoc, itemDoc, { enemies: enemiesPath, items: itemsPath });
}

const fmt = (v, d = 2) => (v === null || v === undefined ? "n/a" : typeof v === "number" ? v.toFixed(d) : String(v));
const pct = (v) => (v === null || v === undefined ? "n/a" : `${(v * 100).toFixed(1)}%`);
const flagText = (v) => (v && v.outlier ? `OUTLIER ${v.direction.toUpperCase()} (${v.triggered_by.join("+")})` : "");

export function formatReport(report) {
  const L = [];
  L.push(`Frontier Battle era balance report (${report.checker})`);
  L.push(`enemies: ${report.sources.enemies}`);
  L.push(`items:   ${report.sources.items}`);
  L.push("");
  L.push("Outlier rule:");
  for (const line of report.rule.split("\n")) L.push(`  ${line}`);
  L.push("");
  const c = report.counts;
  L.push(
    `Counts: enemies ${c.enemies} (placed ${c.enemies_placed}, unplaced ${c.enemies_unplaced}); items ${c.items} (era-linked ${c.items_era_linked}, unplaced ${c.items_unplaced}); world/era pockets ${c.pockets}; outliers total ${c.outliers_total}`,
  );
  L.push("");
  L.push("Worst findings (sorted by severity = |relative deviation from peer median|):");
  const w = report.worst_findings;
  L.push(`  Enemy strength outliers (${w.enemy_strength_outliers.length}):`);
  for (const e of w.enemy_strength_outliers) {
    L.push(
      `    ${e.direction.toUpperCase().padEnd(4)} ${e.enemy_id} [${e.world_id ?? "unplaced"}/${e.era ?? "-"}] tier=${e.tier} role=${e.role ?? "-"} strength=${fmt(e.score)} peer median=${fmt(e.group_median)} (n=${e.group_n}) mz=${fmt(e.modified_z)} dev=${pct(e.relative_deviation)} via ${e.triggered_by.join("+")}`,
    );
  }
  L.push(`  Item power outliers (${w.item_power_outliers.length}):`);
  for (const it of w.item_power_outliers) {
    L.push(
      `    ${it.direction.toUpperCase().padEnd(4)} ${it.item_id} [${it.placements.length ? it.placements.join(", ") : "unplaced"}] rarity=${it.rarity} kind=${it.item_kind ?? "-"} power=${fmt(it.score)} peer median=${fmt(it.group_median)} (n=${it.group_n}) mz=${fmt(it.modified_z)} dev=${pct(it.relative_deviation)} via ${it.triggered_by.join("+")}`,
    );
  }
  L.push(`  World/era pockets with outlier mean enemy strength (${w.enemy_strength_pocket_outliers.length}):`);
  for (const p of w.enemy_strength_pocket_outliers) {
    L.push(
      `    ${p.direction.toUpperCase().padEnd(4)} ${p.pocket} mean strength=${fmt(p.mean)} pocket median=${fmt(p.group_median)} mz=${fmt(p.modified_z)} dev=${pct(p.relative_deviation)} via ${p.triggered_by.join("+")} enemies: ${p.enemy_ids.join(", ")}`,
    );
  }
  L.push(`  World/era pockets with outlier mean item power (${w.item_power_pocket_outliers.length}):`);
  for (const p of w.item_power_pocket_outliers) {
    L.push(
      `    ${p.direction.toUpperCase().padEnd(4)} ${p.pocket} mean power=${fmt(p.mean)} pocket median=${fmt(p.group_median)} mz=${fmt(p.modified_z)} dev=${pct(p.relative_deviation)} via ${p.triggered_by.join("+")} items: ${p.item_ids.join(", ")}`,
    );
  }
  L.push(`  Within-pocket entry outliers (${w.within_pocket_outliers.length}):`);
  for (const x of w.within_pocket_outliers) L.push(`    ${x.pocket} ${x.kind} ${x.id}`);
  L.push("");
  L.push("Per world and era:");
  for (const p of report.pockets) {
    const ef = flagText(p.enemy_pocket_verdict);
    const itf = flagText(p.item_pocket_verdict);
    L.push(
      `  ${p.pocket}: enemy mean=${fmt(p.enemy_mean)} (n=${p.enemy_count})${ef ? " " + ef : ""}; item mean=${fmt(p.item_mean)} (n=${p.item_count})${itf ? " " + itf : ""}`,
    );
    for (const e of p.enemies) {
      L.push(
        `      enemy ${e.enemy_id} tier=${e.tier} strength=${fmt(e.score)} mz=${fmt(e.modified_z)} dev=${pct(e.relative_deviation)}${e.outlier ? " OUTLIER " + e.direction.toUpperCase() : ""}`,
      );
    }
    for (const it of p.items) {
      L.push(
        `      item  ${it.item_id} rarity=${it.rarity} power=${fmt(it.score)} mz=${fmt(it.modified_z)} dev=${pct(it.relative_deviation)}${it.outlier ? " OUTLIER " + it.direction.toUpperCase() : ""}`,
      );
    }
  }
  L.push("");
  L.push("Unplaced entries (no world/era; scored against peers, excluded from pocket means):");
  for (const e of report.unplaced.enemies) {
    L.push(
      `  enemy ${e.enemy_id} tier=${e.tier} strength=${fmt(e.score)} peer median=${fmt(e.group_median)} (n=${e.group_n})${e.evaluated ? "" : " not evaluated: peer group too small"}${e.outlier ? " OUTLIER " + e.direction.toUpperCase() : ""}`,
    );
  }
  for (const it of report.unplaced.items) {
    L.push(
      `  item  ${it.item_id} rarity=${it.rarity} power=${fmt(it.score)} peers: ${it.peer_group}; median=${fmt(it.group_median)} (n=${it.group_n}) mz=${fmt(it.modified_z)} dev=${pct(it.relative_deviation)}${it.evaluated ? "" : " not evaluated: peer group too small"}${it.outlier ? " OUTLIER " + it.direction.toUpperCase() : ""}`,
    );
  }
  L.push("");
  L.push("Report only. Fixtures are read, never written.");
  return L.join("\n") + "\n";
}

export function parseArgs(argv) {
  const opts = { json: false, failOnOutliers: false, help: false, enemies: DEFAULT_ENEMIES_PATH, items: DEFAULT_ITEMS_PATH };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--json") opts.json = true;
    else if (a === "--fail-on-outliers") opts.failOnOutliers = true;
    else if (a === "--help" || a === "-h") opts.help = true;
    else if (a === "--enemies" || a === "--items") {
      const v = argv[++i];
      if (!v) throw new InputError(`${a} requires a path`);
      if (a === "--enemies") opts.enemies = path.resolve(v);
      else opts.items = path.resolve(v);
    } else if (a.startsWith("--enemies=")) opts.enemies = path.resolve(a.slice("--enemies=".length));
    else if (a.startsWith("--items=")) opts.items = path.resolve(a.slice("--items=".length));
    else throw new InputError(`unknown argument ${a}`);
  }
  return opts;
}

export const HELP_TEXT = `Usage: node tools/era_balance/check_era_balance.mjs [--json] [--fail-on-outliers] [--enemies PATH] [--items PATH]

Reports enemy-strength and item-power outliers per world and era from the era fixtures (read only).
  --json               machine-readable JSON report
  --fail-on-outliers   exit 2 when any outlier is found (default: exit 0 for a completed report)
  --enemies PATH       enemy fixture (default content/enemy-fixtures/era_enemies_v0.json)
  --items PATH         item fixture (default content/item-fixtures/era_items_v0.json)
Exit codes: 0 report completed; 1 unreadable/malformed input or bad arguments; 2 outliers found with --fail-on-outliers.
`;

export function main(argv = process.argv.slice(2), io = { out: (s) => process.stdout.write(s), err: (s) => process.stderr.write(s) }) {
  let opts;
  try {
    opts = parseArgs(argv);
  } catch (err) {
    io.err(`error: ${err.message}\n`);
    return 1;
  }
  if (opts.help) {
    io.out(HELP_TEXT);
    return 0;
  }
  let report;
  try {
    report = loadAndAnalyze(opts.enemies, opts.items);
  } catch (err) {
    if (err instanceof InputError) {
      io.err(`error: ${err.message}\n`);
      return 1;
    }
    throw err;
  }
  io.out(opts.json ? JSON.stringify(report, null, 2) + "\n" : formatReport(report));
  if (opts.failOnOutliers && report.counts.outliers_total > 0) return 2;
  return 0;
}

const invokedDirectly = process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url;
if (invokedDirectly) {
  process.exitCode = main();
}
