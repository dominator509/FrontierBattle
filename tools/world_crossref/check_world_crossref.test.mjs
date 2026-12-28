const { test } = process.env.VITEST ? await import('vitest') : await import('node:test');
import assert from 'node:assert/strict';
import { checkWorldCrossref, loadWorldCrossref } from './check_world_crossref.mjs';

const sample = () => ({
  catalog: {
    worlds: [{ world_id: 'a', layer_ids: ['a_past', 'a_future'] }, { world_id: 'b', layer_ids: ['b_past'] }],
    layers: [{ layer_id: 'a_past', world_id: 'a' }, { layer_id: 'a_future', world_id: 'a' }, { layer_id: 'b_past', world_id: 'b' }],
  },
  enemies: { enemies: [{ enemy_id: 'enemy', world_id: 'a', layer_id: 'a_past' }] },
  items: { items: [{ item_id: 'item', world_id: 'a', era_layer_ids: ['a_past', 'a_future'] }] },
  lore: { entries: [{ lore_id: 'lore', topic: 'world_era_history', world_ids: ['a', 'b'], era_layer_ids: ['a_future', 'b_past'] }] },
});
const expectError = (edit, pattern) => {
  const fixture = sample();
  edit(fixture);
  const result = checkWorldCrossref(fixture);
  assert.equal(result.ok, false);
  assert.match(result.errors.join('\n'), pattern);
};

test('valid references and multi-world lore pass', () => {
  assert.deepEqual(checkWorldCrossref(sample()), {
    ok: true, errors: [], counts: { worlds: 2, layers: 3, enemies: 1, items: 1, lore: 1, unplacedEnemies: 0, unplacedItems: 0, globalLore: 0 },
  });
});

test('explicit undecided and global placement is counted separately', () => {
  const fixture = sample();
  fixture.enemies.enemies.push({ enemy_id: 'unplaced', world_id: null, layer_id: null, layer_assignment_status: 'undecided' });
  fixture.items.items.push({ item_id: 'unplaced', world_id: null, era_layer_ids: [], layer_placement_status: 'undecided' });
  fixture.lore.entries.push({ lore_id: 'global', topic: 'rules', world_ids: [], era_layer_ids: [] });
  const result = checkWorldCrossref(fixture);
  assert.equal(result.ok, true);
  assert.equal(result.counts.unplacedEnemies, 1);
  assert.equal(result.counts.unplacedItems, 1);
  assert.equal(result.counts.globalLore, 1);
});

test('enemy unknown world, unknown layer and mismatched pair fail', () => {
  expectError(x => { x.enemies.enemies[0].world_id = 'missing'; }, /enemies.*unknown\/missing world/);
  expectError(x => { x.enemies.enemies[0].layer_id = 'missing'; }, /enemies.*unknown\/missing layer/);
  expectError(x => { x.enemies.enemies[0].layer_id = 'b_past'; }, /enemies.*belongs to b, not a/);
});

test('enemy partial or missing placement cannot pass as undecided', () => {
  expectError(x => { x.enemies.enemies[0].layer_id = null; x.enemies.enemies[0].layer_assignment_status = 'undecided'; }, /enemies.*unknown\/missing layer/);
  expectError(x => { delete x.enemies.enemies[0].world_id; delete x.enemies.enemies[0].layer_id; }, /enemies.*unknown\/missing world/);
  expectError(x => { x.enemies.enemies[0].world_id = null; x.enemies.enemies[0].layer_id = null; }, /enemies.*unknown\/missing world/);
});

test('item unknown world/layer, wrong owner and empty placement fail', () => {
  expectError(x => { x.items.items[0].world_id = 'missing'; }, /items.*unknown\/missing world/);
  expectError(x => { x.items.items[0].era_layer_ids.push('missing'); }, /items.*unknown\/missing layer/);
  expectError(x => { x.items.items[0].era_layer_ids.push('b_past'); }, /items.*belongs to b, not a/);
  expectError(x => { x.items.items[0].era_layer_ids = []; }, /placed item needs at least one layer/);
  expectError(x => { delete x.items.items[0].era_layer_ids; }, /expected ID array/);
});

test('lore validates every world and layer and both directions of the relationship', () => {
  expectError(x => { x.lore.entries[0].world_ids.push('missing'); }, /entries.*unknown\/missing world/);
  expectError(x => { x.lore.entries[0].era_layer_ids.push('missing'); }, /entries.*unknown\/missing layer/);
  expectError(x => { x.lore.entries[0].world_ids = ['a']; }, /belongs to undeclared world b/);
  expectError(x => { x.lore.entries[0].era_layer_ids = ['a_future']; }, /world b has no corresponding layer/);
  expectError(x => { x.lore.entries[0].world_ids = []; x.lore.entries[0].era_layer_ids = []; }, /world-era lore needs world and layer IDs/);
  expectError(x => { delete x.lore.entries[0].world_ids; }, /expected ID array/);
});

test('catalog detects missing/unknown references, duplicate IDs and wrong ownership', () => {
  expectError(x => { x.catalog.worlds[0].layer_ids.push('missing'); }, /worlds.a: unknown layer missing/);
  expectError(x => { x.catalog.layers[0].world_id = 'missing'; }, /layers.a_past: unknown world/);
  expectError(x => { x.catalog.worlds[0].layer_ids = ['a_future']; }, /not listed by owning world a/);
  expectError(x => { x.catalog.worlds[1].layer_ids.push('a_future'); }, /worlds.b: layer a_future belongs to a/);
  expectError(x => { x.catalog.layers.push({ ...x.catalog.layers[0] }); }, /duplicate layer_id/);
  expectError(x => { x.catalog.worlds.push({ ...x.catalog.worlds[0] }); }, /duplicate world_id/);
});

test('malformed lists, duplicate reference IDs and malformed records fail without crashing', () => {
  expectError(x => { x.items.items[0].era_layer_ids.push('a_past'); }, /duplicate ID a_past/);
  expectError(x => { x.lore.entries[0].world_ids.push(' '); }, /expected non-empty exact ID/);
  expectError(x => { x.enemies.enemies = null; }, /expected enemies array/);
  expectError(x => { x.items.items.push(null); }, /missing\/invalid item_id/);
  expectError(x => { x.lore.entries.push({ ...x.lore.entries[0] }); }, /duplicate lore_id/);
});

test('committed fixtures have no dangling or incorrectly paired era references', () => {
  const result = checkWorldCrossref(loadWorldCrossref());
  assert.equal(result.ok, true, result.errors.join('\n'));
  assert.ok(result.counts.worlds > 0 && result.counts.layers > 0);
  assert.ok(result.counts.enemies > 0 && result.counts.items > 0 && result.counts.lore > 0);
});
