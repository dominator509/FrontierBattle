const { test } = process.env.VITEST ? await import('vitest') : await import('node:test');
import assert from 'node:assert/strict';
import { checkSpearThiefSideQuest, loadSideQuest } from './check_spear_thief_side_quest.mjs';

const reject = (edit, pattern) => {
  const { quest, catalog } = loadSideQuest();
  edit(quest, catalog);
  const result = checkSpearThiefSideQuest(quest, catalog);
  assert.equal(result.ok, false);
  assert.match(result.errors.join('\n'), pattern);
};

test('real proposed quest and committed item catalog pass', () => {
  const { quest, catalog } = loadSideQuest();
  assert.deepEqual(checkSpearThiefSideQuest(quest, catalog), { ok: true, errors: [], stepCount: 5, rewardCount: 1 });
});

test('quest remains optional proposed game fiction', () => {
  reject(q => { q.quest_type = 'main_story'; }, /quest_type/);
  reject(q => { q.required_for_main_story = true; }, /required_for_main_story/);
  reject(q => { q.status = 'approved'; }, /quest.status/);
  reject(q => { q.content_kind = 'historical'; }, /quest.content_kind/);
  reject(q => { q.hook = ' '; }, /quest.hook/);
});

test('past fictional cave tombs and undecided placement', () => {
  reject(q => { q.location.era_direction = 'future'; }, /location.era_direction/);
  reject(q => { q.location.zone_inspiration = 'historical burial site'; }, /location.zone_inspiration/);
  reject(q => { q.location.world_id = 'invented_world'; }, /unexpected world_id/);
  reject(q => { q.location.placement_status = 'approved'; }, /placement_status/);
});

test('villain is the undead cursed thief, not Longinus', () => {
  reject(q => { q.boss.role = 'living_thief'; }, /boss.role/);
  reject(q => { q.boss.is_longinus = true; }, /boss.is_longinus/);
  reject(q => { q.boss.name = 'Undead Longinus'; }, /Longinus is not the villain/);
  reject(q => { q.boss.stole_longinus_spear = false; }, /stole_longinus_spear/);
  reject(q => { q.boss.spawn_chance = 100; }, /unexpected spawn_chance/);
});

test('4–6 steps, unique IDs, fiction labels, cave exploration and one boss', () => {
  reject(q => { q.steps = q.steps.slice(0, 3); }, /4 to 6/);
  reject(q => { q.steps.push({ ...q.steps[1] }, { ...q.steps[2] }); }, /4 to 6/);
  reject(q => { q.steps[1].step_id = q.steps[0].step_id; }, /unique exact ID/);
  reject(q => { q.steps[1].content_kind = 'history'; }, /content_kind/);
  reject(q => { q.steps[1].kind = 'investigate'; }, /explore the cave tombs/);
  reject(q => { q.steps[3].kind = 'explore'; }, /one thief confrontation/);
  reject(q => { q.steps[0].kind = 'resolve'; }, /conclude with resolution/);
  reject(q => { q.steps[1].objective = ' '; }, /must be nonblank/);
});

test('spear remains a reference only, with unchanged rarity and undecided spawn', () => {
  reject(q => { q.artifact_policy.reference_only = false; }, /reference_only/);
  reject(q => { q.artifact_policy.one_of_a_kind = false; }, /one_of_a_kind/);
  reject(q => { q.artifact_policy.repeatable = true; }, /repeatable/);
  reject(q => { q.artifact_policy.respawns = true; }, /respawns/);
  reject(q => { q.artifact_policy.spawn_chance = 100; }, /spawn_chance/);
  reject(q => { q.artifact_policy.award_on_completion = true; }, /award_on_completion/);
  reject(q => { q.artifact_policy.changes_existing_spawn_or_claim_rules = true; }, /changes_existing_spawn_or_claim_rules/);
  reject(q => { q.artifact_policy.drop_rate = 1; }, /unexpected drop_rate/);
  reject((q, c) => { c.items.find(i => i.item_id === 'holy_lance_true').spawn.chance = 1; }, /catalog.*spawn rules/);
});

test('reward IDs exist, are ordinary repeatable and unique within this quest', () => {
  reject(q => { q.reward_item_ids = []; }, /at least one/);
  reject(q => { q.reward_item_ids = ['missing_quest_reward']; }, /unknown existing item/);
  reject(q => { q.reward_item_ids = ['holy_lance_true']; }, /not an ordinary repeatable/);
  reject((q, c) => { c.items.find(i => i.item_id === q.reward_item_ids[0]).repeatable = false; }, /not an ordinary repeatable/);
  reject(q => { q.reward_item_ids.push(q.reward_item_ids[0]); }, /unique exact item ID/);
  reject(q => { q.reward_item_ids = [{ item_id: q.reward_item_ids[0] }]; }, /unique exact item ID/);
  reject(q => { q.reward_delivery = 'tomb_drop'; }, /reward_delivery/);
});

test('missing/malformed catalog and duplicate IDs fail closed', () => {
  reject((q, c) => { c.items = []; }, /nonempty item catalog/);
  reject((q, c) => { c.items = [{...c.items[0]}, {...c.items[0]}]; }, /duplicate ID/);
  reject((q, c) => { delete c.items; }, /nonempty item catalog/);
  const { quest } = loadSideQuest();
  assert.equal(checkSpearThiefSideQuest(quest, null).ok, false);
});

test('fiction stays separate from historical claims and extra grant fields', () => {
  reject(q => { q.history.historical_claims.push('unsourced claim'); }, /makes no historical claims/);
  reject(q => { q.history.note = ''; }, /history.note/);
  reject(q => { q.rewards = [{item_id:'holy_lance_true'}]; }, /unexpected rewards/);
  reject(q => { q.steps[3].rewards = ['holy_lance_true']; }, /unexpected rewards/);
});
