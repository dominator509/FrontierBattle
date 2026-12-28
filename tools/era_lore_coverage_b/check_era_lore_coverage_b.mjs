#!/usr/bin/env node
// Read-only checker for the proposed era lore coverage B fixture (ops-hub #414).
// No fixture writes, no network. Validates the new lore fixture itself against
// the era layer catalog and the existing era lore fixture.
import { readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));

export const FIXTURE_PATHS = Object.freeze({
  layers: 'content/world-fixtures/era_layers_v0.json',
  existingLore: 'content/lore-fixtures/era_lore_v0.json',
  fixture: 'content/lore-fixtures/era_lore_coverage_b_v0.json',
});

// The 15 era layers this fixture owns (ops-hub #414). The other 8 uncovered
// layers belong to a parallel card and must not appear here.
export const TARGET_LAYERS = Object.freeze([
  'earth_ancient_greece__future_helios_acropolis',
  'earth_patala_naga_loka__future_bioluminescent_abyss',
  'pleiades_erra__past_luminous_grove',
  'pleiades_erra__future_harmonic_lattice',
  'pleiades_temmer__past_tidal_observatory',
  'pleiades_temmer__future_pelagic_citadel',
  'zeta_reticuli__future_neural_monolith',
  'orbus_media__past_crossroads_bazaar',
  'orbus_media__future_concord_nexus',
  'antares_khepra__past_scarab_dynasty',
  'antares_khepra__future_solar_necropolis',
  'arcturus__past_beacon_cloister',
  'arcturus__future_starlight_conduit',
  'sirius__past_binary_temple',
  'sirius__future_gravitic_sanctuary',
]);

export const EXPECTED_SCHEMA_VERSION = 'era_lore_coverage_b.v0';
export const MIN_FICTION_TEXT_LENGTH = 40;

const HISTORY_KEYS = ['history', 'historical_claim', 'historical_claims', 'history_claims', 'sources'];
const SPEAR_HOLDER_NAME = /longinus/i;

const record = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const exactId = (v) => typeof v === 'string' && v.length > 0 && v.trim() === v;
const nonEmptyText = (v) => typeof v === 'string' && v.trim().length > 0;

export function loadEraLoreCoverageB(root = ROOT) {
  const read = (key) => JSON.parse(readFileSync(resolve(root, FIXTURE_PATHS[key]), 'utf8'));
  return { layers: read('layers'), existingLore: read('existingLore'), fixture: read('fixture') };
}

function layerOwnersFrom(layersDoc, fail) {
  const owners = new Map();
  if (!record(layersDoc) || !Array.isArray(layersDoc.layers)) {
    fail('layers', 'expected layers array');
    return owners;
  }
  layersDoc.layers.forEach((row, i) => {
    if (!record(row) || !exactId(row.layer_id) || !exactId(row.world_id)) {
      fail(`layers[${i}]`, 'missing/invalid layer_id or world_id');
      return;
    }
    if (owners.has(row.layer_id)) {
      fail(`layers[${i}]`, `duplicate layer_id ${row.layer_id}`);
      return;
    }
    owners.set(row.layer_id, row.world_id);
  });
  return owners;
}

function coveredLayersByExistingLore(existingLoreDoc, fail) {
  const covered = new Set();
  if (!record(existingLoreDoc) || !Array.isArray(existingLoreDoc.entries)) {
    fail('existingLore', 'expected entries array');
    return covered;
  }
  for (const row of existingLoreDoc.entries) {
    if (!record(row) || !Array.isArray(row.era_layer_ids)) continue;
    for (const layer of row.era_layer_ids) if (exactId(layer)) covered.add(layer);
  }
  return covered;
}

export function checkEraLoreCoverageB({ layers, existingLore, fixture }) {
  const errors = [];
  const fail = (where, reason) => errors.push(`${where}: ${reason}`);
  const targetSet = new Set(TARGET_LAYERS);
  const owners = layerOwnersFrom(layers, fail);
  const existingCovered = coveredLayersByExistingLore(existingLore, fail);

  for (const layer of TARGET_LAYERS) {
    if (!owners.has(layer)) fail(`target ${layer}`, 'target layer not found in era_layers catalog');
    if (existingCovered.has(layer)) fail(`target ${layer}`, 'layer already has lore in era_lore_v0.json');
  }

  const counts = {
    entries: 0,
    target_layers: TARGET_LAYERS.length,
    layers_covered: 0,
    entries_by_world: {},
  };

  if (!record(fixture)) {
    fail('fixture', 'expected an object');
    return { ok: false, errors, counts };
  }
  if (fixture.schema_version !== EXPECTED_SCHEMA_VERSION) {
    fail('fixture.schema_version', `expected ${EXPECTED_SCHEMA_VERSION}, got ${JSON.stringify(fixture.schema_version)}`);
  }
  if (fixture.status !== 'proposed') fail('fixture.status', `expected proposed, got ${JSON.stringify(fixture.status)}`);
  if (fixture.canonical_authority !== false) fail('fixture.canonical_authority', 'expected false');

  const declaredTargets = Array.isArray(fixture.target_layers) ? fixture.target_layers : null;
  if (!declaredTargets) {
    fail('fixture.target_layers', 'expected array');
  } else {
    const declared = new Set();
    for (const t of declaredTargets) {
      if (!exactId(t)) fail('fixture.target_layers', `invalid layer id ${JSON.stringify(t)}`);
      else if (declared.has(t)) fail('fixture.target_layers', `duplicate target ${t}`);
      else declared.add(t);
    }
    for (const t of targetSet) if (!declared.has(t)) fail('fixture.target_layers', `missing target ${t}`);
    for (const t of declared) if (!targetSet.has(t)) fail('fixture.target_layers', `unexpected target ${t}`);
  }

  if (!Array.isArray(fixture.entries)) {
    fail('fixture.entries', 'expected entries array');
    return { ok: false, errors, counts };
  }

  const seenIds = new Set();
  const seenLayers = new Map();
  fixture.entries.forEach((entry, i) => {
    counts.entries++;
    const where = `entries[${i}]`;
    if (!record(entry)) { fail(where, 'expected an object'); return; }
    const id = exactId(entry.lore_id) ? entry.lore_id : null;
    const loc = id ? `${where} (${id})` : where;
    if (!id) fail(where, 'missing/invalid lore_id');
    else if (seenIds.has(id)) fail(loc, `duplicate lore_id ${id}`);
    else seenIds.add(id);
    if (!exactId(entry.lore_id) || !/^[a-z0-9_]+$/.test(entry.lore_id)) fail(loc, 'lore_id must be lowercase letters, digits and underscores');
    if (!nonEmptyText(entry.title)) fail(loc, 'missing title');
    if (!nonEmptyText(entry.topic)) fail(loc, 'missing topic');
    if (entry.content_kind !== 'game_fiction') fail(loc, `content_kind must be game_fiction, got ${JSON.stringify(entry.content_kind)}`);
    if (entry.status !== 'proposed') fail(loc, `status must be proposed, got ${JSON.stringify(entry.status)}`);
    for (const key of HISTORY_KEYS) {
      if (Object.prototype.hasOwnProperty.call(entry, key)) fail(loc, `fiction entry must not carry a ${key} field`);
    }
    if (!record(entry.game_fiction) || !nonEmptyText(entry.game_fiction.text)) {
      fail(loc, 'missing game_fiction.text');
    } else if (entry.game_fiction.text.trim().length < MIN_FICTION_TEXT_LENGTH) {
      fail(loc, `game_fiction.text shorter than ${MIN_FICTION_TEXT_LENGTH} characters`);
    }
    if (SPEAR_HOLDER_NAME.test(JSON.stringify(entry))) fail(loc, 'must not name the spear holder Longinus');

    const worlds = Array.isArray(entry.world_ids) ? entry.world_ids : null;
    const layersList = Array.isArray(entry.era_layer_ids) ? entry.era_layer_ids : null;
    if (!worlds || worlds.length !== 1 || !exactId(worlds[0])) fail(loc, 'world_ids must hold exactly one exact world id');
    if (!layersList || layersList.length !== 1 || !exactId(layersList[0])) fail(loc, 'era_layer_ids must hold exactly one exact layer id');
    if (!worlds || !layersList || worlds.length !== 1 || layersList.length !== 1) return;

    const world = worlds[0];
    const layer = layersList[0];
    if (!targetSet.has(layer)) fail(loc, `layer ${layer} is not one of this card's 15 target layers`);
    if (existingCovered.has(layer)) fail(loc, `layer ${layer} already has lore in era_lore_v0.json`);
    const owner = owners.get(layer);
    if (owner === undefined) fail(loc, `unknown layer ${layer}`);
    else if (owner !== world) fail(loc, `layer ${layer} belongs to ${owner}, not ${world}`);
    if (seenLayers.has(layer)) fail(loc, `layer ${layer} already covered by ${seenLayers.get(layer)}`);
    else seenLayers.set(layer, id ?? where);
    counts.entries_by_world[world] = (counts.entries_by_world[world] ?? 0) + 1;
  });

  counts.layers_covered = seenLayers.size;
  for (const t of TARGET_LAYERS) {
    if (!seenLayers.has(t) && owners.has(t)) fail(`target ${t}`, 'no lore entry covers this layer');
  }
  return { ok: errors.length === 0, errors, counts };
}

export const HELP_TEXT = `Usage: node tools/era_lore_coverage_b/check_era_lore_coverage_b.mjs [--json] [--help]

Validates content/lore-fixtures/era_lore_coverage_b_v0.json (read only) against
content/world-fixtures/era_layers_v0.json and content/lore-fixtures/era_lore_v0.json:
15 target layers each covered once, world/layer ownership, proposed status,
game_fiction only, no historical fields, no Longinus naming.
Exit codes: 0 ok; 1 unreadable/malformed input or validation errors.
`;

export function main(argv = process.argv.slice(2), io = { out: (s) => process.stdout.write(s), err: (s) => process.stderr.write(s) }) {
  try {
    if (argv.includes('--help') || argv.includes('-h')) { io.out(HELP_TEXT); return 0; }
    const unknown = argv.filter((a) => a !== '--json');
    if (unknown.length) { io.err(`error: unknown argument ${unknown[0]}\n`); return 1; }
    const result = checkEraLoreCoverageB(loadEraLoreCoverageB());
    io.out(JSON.stringify(result, null, 2) + '\n');
    return result.ok ? 0 : 1;
  } catch (error) {
    io.err(`error: ${error.message}\n`);
    return 1;
  }
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  process.exitCode = main();
}
