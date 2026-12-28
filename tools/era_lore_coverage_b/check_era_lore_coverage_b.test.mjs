const { test } = process.env.VITEST ? await import('vitest') : await import('node:test');
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import {
  checkEraLoreCoverageB,
  loadEraLoreCoverageB,
  TARGET_LAYERS,
  EXPECTED_SCHEMA_VERSION,
} from './check_era_lore_coverage_b.mjs';

const paths = {
  layers: fileURLToPath(new URL('../../content/world-fixtures/era_layers_v0.json', import.meta.url)),
  existingLore: fileURLToPath(new URL('../../content/lore-fixtures/era_lore_v0.json', import.meta.url)),
  fixture: fileURLToPath(new URL('../../content/lore-fixtures/era_lore_coverage_b_v0.json', import.meta.url)),
};
const load = () => ({
  layers: JSON.parse(readFileSync(paths.layers, 'utf8')),
  existingLore: JSON.parse(readFileSync(paths.existingLore, 'utf8')),
  fixture: JSON.parse(readFileSync(paths.fixture, 'utf8')),
});
const clone = (v) => JSON.parse(JSON.stringify(v));

const sample = () => {
  const docs = load();
  const fixture = {
    schema_version: EXPECTED_SCHEMA_VERSION,
    fixture_id: 'test',
    status: 'proposed',
    canonical_authority: false,
    target_layers: [...TARGET_LAYERS],
    entries: docs.fixture.entries.map((e) => clone(e)),
  };
  return { layers: docs.layers, existingLore: docs.existingLore, fixture };
};
const expectError = (edit, pattern) => {
  const docs = sample();
  edit(docs);
  const result = checkEraLoreCoverageB(docs);
  assert.equal(result.ok, false, 'expected a failure');
  assert.match(result.errors.join('\n'), pattern);
};

test('committed fixture validates against the era layer catalog and existing lore', () => {
  const result = checkEraLoreCoverageB(loadEraLoreCoverageB());
  assert.equal(result.ok, true, result.errors.join('\n'));
  assert.deepEqual(result.errors, []);
  assert.equal(result.counts.entries, 15);
  assert.equal(result.counts.target_layers, 15);
  assert.equal(result.counts.layers_covered, 15);
  assert.deepEqual(Object.keys(result.counts.entries_by_world).sort(), [
    'antares_khepra', 'arcturus', 'earth_ancient_greece', 'earth_patala_naga_loka',
    'orbus_media', 'pleiades_erra', 'pleiades_temmer', 'sirius', 'zeta_reticuli',
  ]);
  const covered = load().fixture.entries.map((e) => e.era_layer_ids[0]).sort();
  assert.deepEqual(covered, [...TARGET_LAYERS].sort());
});

test('real fixture: all targeted layers exist in the catalog and had no prior lore', () => {
  const docs = load();
  const owners = new Map(docs.layers.layers.map((l) => [l.layer_id, l.world_id]));
  const previouslyCovered = new Set(docs.existingLore.entries.flatMap((e) => e.era_layer_ids));
  for (const layer of TARGET_LAYERS) {
    assert.ok(owners.has(layer), `${layer} missing from catalog`);
    assert.ok(!previouslyCovered.has(layer), `${layer} was already covered by era_lore_v0.json`);
  }
  const allLayerIds = new Set(owners.keys());
  const remaining = [...allLayerIds].filter((l) => !previouslyCovered.has(l) && !TARGET_LAYERS.includes(l));
  assert.equal(remaining.length, 8, 'other uncovered layers belong to the sibling card');
});

test('real fixture entries are all proposed game fiction with no historical fields or sources', () => {
  const { fixture } = load();
  for (const entry of fixture.entries) {
    assert.equal(entry.content_kind, 'game_fiction', entry.lore_id);
    assert.equal(entry.status, 'proposed', entry.lore_id);
    for (const key of ['history', 'historical_claim', 'historical_claims', 'history_claims', 'sources']) {
      assert.ok(!(key in entry), `${entry.lore_id} has ${key}`);
    }
    assert.ok(entry.game_fiction.text.length >= 40, entry.lore_id);
    assert.ok(!/longinus/i.test(JSON.stringify(entry)), entry.lore_id);
  }
});

test('a missing layer entry fails coverage', () => {
  expectError((d) => { d.fixture.entries.pop(); }, /target .*: no lore entry covers this layer/);
});

test('duplicate entry for one layer fails and leaves another uncovered', () => {
  expectError((d) => { d.fixture.entries[1] = clone(d.fixture.entries[0]); }, /layer .* already covered by/);
});

test('a layer outside the 15 targets fails', () => {
  expectError((d) => {
    d.fixture.entries[0].era_layer_ids = ['alpha_primus__past_origin_citadel'];
    d.fixture.entries[0].world_ids = ['alpha_primus'];
  }, /not one of this card's 15 target layers/);
});

test('layer and world mismatch fails', () => {
  expectError((d) => { d.fixture.entries[0].world_ids = ['sirius']; }, /belongs to earth_ancient_greece, not sirius/);
});

test('content_kind other than game_fiction fails', () => {
  expectError((d) => { d.fixture.entries[0].content_kind = 'historical'; }, /content_kind must be game_fiction/);
});

test('status other than proposed fails', () => {
  expectError((d) => { d.fixture.entries[0].status = 'canon'; }, /status must be proposed/);
});

test('a history or sources field on an entry fails', () => {
  expectError((d) => { d.fixture.entries[0].history = { summary: 'x', sources: ['https://example.org'] }; }, /must not carry a history field/);
  expectError((d) => { d.fixture.entries[0].sources = ['https://example.org']; }, /must not carry a sources field/);
});

test('naming the spear holder Longinus in an entry fails', () => {
  expectError((d) => { d.fixture.entries[0].game_fiction.text += ' Longinus was here.'; }, /must not name the spear holder Longinus/);
});

test('empty or too-short fiction text fails', () => {
  expectError((d) => { d.fixture.entries[0].game_fiction.text = '   '; }, /missing game_fiction\.text/);
  expectError((d) => { d.fixture.entries[0].game_fiction.text = 'Too short.'; }, /shorter than/);
});

test('duplicate lore_id and malformed entries fail without crashing', () => {
  expectError((d) => { d.fixture.entries[1].lore_id = d.fixture.entries[0].lore_id; }, /duplicate lore_id/);
  expectError((d) => { d.fixture.entries[0].lore_id = 'Bad Id!'; }, /lore_id must be lowercase/);
  expectError((d) => { d.fixture.entries[2] = null; }, /entries\[2\]: expected an object/);
  expectError((d) => { d.fixture.entries = 'nope'; }, /expected entries array/);
});

test('fixture-level status and target list are enforced', () => {
  expectError((d) => { d.fixture.status = 'approved'; }, /fixture\.status: expected proposed/);
  expectError((d) => { d.fixture.canonical_authority = true; }, /fixture\.canonical_authority: expected false/);
  expectError((d) => { d.fixture.target_layers.pop(); }, /missing target/);
  expectError((d) => { d.fixture.target_layers.push('sirius__past_binary_temple'); }, /duplicate target/);
  expectError((d) => { d.fixture.target_layers.push('alpha_primus__past_origin_citadel'); }, /unexpected target/);
});

test('an entry that touches a layer already covered by era_lore_v0.json fails', () => {
  expectError((d) => {
    d.fixture.entries[0].era_layer_ids = ['earth_ancient_greece__past_classical_agora'];
    d.fixture.entries[0].world_ids = ['earth_ancient_greece'];
  }, /already has lore in era_lore_v0\.json/);
});
