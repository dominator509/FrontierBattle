#!/usr/bin/env node
// Validate the proposed quest without mutating existing fixtures or rules.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const QUEST_URL = new URL('../../content/quest-fixtures/spear_thief_side_quest_v0.json', import.meta.url);
const ITEMS_URL = new URL('../../content/item-fixtures/era_items_v0.json', import.meta.url);
const TRUE_SPEAR = 'holy_lance_true';
const object = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const text = v => typeof v === 'string' && v.trim().length > 0;
const exactId = v => text(v) && v === v.trim() && /^[a-z0-9_]+$/.test(v);

export function loadSideQuest() {
  return {
    quest: JSON.parse(readFileSync(QUEST_URL, 'utf8')),
    catalog: JSON.parse(readFileSync(ITEMS_URL, 'utf8')),
  };
}

export function checkSpearThiefSideQuest(quest, catalog) {
  const errors = [];
  const fail = (where, message) => errors.push(`${where}: ${message}`);
  const shape = (row, keys, where) => {
    if (!object(row)) { fail(where, 'expected object'); return false; }
    for (const k of keys) if (!Object.hasOwn(row, k)) fail(where, `missing ${k}`);
    for (const k of Object.keys(row)) if (!keys.includes(k)) fail(where, `unexpected ${k}`);
    return true;
  };
  const expect = (row, key, value, where) => {
    if (row[key] !== value) fail(`${where}.${key}`, `must be ${JSON.stringify(value)}`);
  };
  const nonblank = (row, key, where) => {
    if (!text(row[key])) fail(`${where}.${key}`, 'must be nonblank text');
  };
  const fiction = (row, where) => {
    expect(row, 'status', 'proposed', where);
    expect(row, 'content_kind', 'game_fiction', where);
  };
  if (!shape(quest, ['fixture_id', 'title', 'status', 'content_kind', 'quest_type', 'required_for_main_story', 'hook', 'location', 'boss', 'steps', 'artifact_policy', 'reward_item_ids', 'reward_delivery', 'reward_note', 'history'], 'quest')) return { ok: false, errors };
  expect(quest, 'fixture_id', 'spear_thief_side_quest_v0', 'quest');
  fiction(quest, 'quest');
  expect(quest, 'quest_type', 'side_quest', 'quest');
  expect(quest, 'required_for_main_story', false, 'quest');
  nonblank(quest, 'title', 'quest');
  nonblank(quest, 'hook', 'quest');

  if (shape(quest.location, ['status', 'content_kind', 'era_direction', 'zone_inspiration', 'setting', 'placement_status'], 'location')) {
    fiction(quest.location, 'location');
    expect(quest.location, 'era_direction', 'past', 'location');
    expect(quest.location, 'zone_inspiration', 'Cappadocia-inspired fictional rock-cut cave tombs', 'location');
    expect(quest.location, 'placement_status', 'undecided', 'location');
    nonblank(quest.location, 'setting', 'location');
  }
  if (shape(quest.boss, ['status', 'content_kind', 'name', 'role', 'is_longinus', 'stole_longinus_spear', 'description'], 'boss')) {
    fiction(quest.boss, 'boss');
    expect(quest.boss, 'role', 'undead_cursed_thief', 'boss');
    expect(quest.boss, 'is_longinus', false, 'boss');
    expect(quest.boss, 'stole_longinus_spear', true, 'boss');
    nonblank(quest.boss, 'name', 'boss');
    nonblank(quest.boss, 'description', 'boss');
    if (/\blonginus\b/i.test(String(quest.boss.name).trim())) fail('boss.name', 'Longinus is not the villain');
  }

  if (!Array.isArray(quest.steps) || quest.steps.length < 4 || quest.steps.length > 6) {
    fail('steps', 'must contain 4 to 6 steps');
  }
  const steps = Array.isArray(quest.steps) ? quest.steps : [];
  const seenSteps = new Set();
  let confrontations = 0;
  for (const [i, step] of steps.entries()) {
    const where = `steps[${i}]`;
    if (!shape(step, ['step_id', 'status', 'content_kind', 'kind', 'objective'], where)) continue;
    fiction(step, where);
    if (!exactId(step.step_id) || seenSteps.has(step.step_id)) fail(`${where}.step_id`, 'must be a unique exact ID');
    seenSteps.add(step.step_id);
    if (!['investigate', 'explore', 'confront_boss', 'resolve'].includes(step.kind)) fail(`${where}.kind`, 'invalid step kind');
    if (step.kind === 'confront_boss') confrontations++;
    nonblank(step, 'objective', where);
  }
  if (confrontations !== 1) fail('steps', 'exactly one thief confrontation required');
  if (steps[0]?.kind !== 'investigate' || steps.at(-1)?.kind !== 'resolve') fail('steps', 'must open with investigation and conclude with resolution');
  if (!steps.some(step => step?.kind === 'explore')) fail('steps', 'must explore the cave tombs');
  if (steps.slice(0, -1).some(step => step?.kind === 'resolve')) fail('steps', 'resolution must be last');

  if (shape(quest.artifact_policy, ['item_id', 'reference_only', 'one_of_a_kind', 'repeatable', 'respawns', 'spawn_chance', 'award_on_completion', 'changes_existing_spawn_or_claim_rules'], 'artifact_policy')) {
    for (const [k, v] of Object.entries({ item_id: TRUE_SPEAR, reference_only: true, one_of_a_kind: true, repeatable: false, respawns: false, spawn_chance: 'undecided', award_on_completion: false, changes_existing_spawn_or_claim_rules: false })) expect(quest.artifact_policy, k, v, 'artifact_policy');
  }

  const items = new Map();
  if (!object(catalog) || !Array.isArray(catalog.items) || catalog.items.length === 0) fail('catalog', 'existing nonempty item catalog required');
  else for (const [i, item] of catalog.items.entries()) {
    if (!object(item) || !exactId(item.item_id)) { fail(`catalog.items[${i}]`, 'invalid item ID'); continue; }
    if (items.has(item.item_id)) fail(`catalog.items[${i}]`, `duplicate ID ${item.item_id}`);
    else items.set(item.item_id, item);
  }
  const spear = items.get(TRUE_SPEAR);
  if (!spear || spear.role !== 'original' || spear.one_of_a_kind !== true || spear.repeatable !== false || spear.respawns !== false || spear.spawn?.status !== 'undecided' || spear.spawn?.chance !== null || spear.world_id !== null || !Array.isArray(spear.era_layer_ids) || spear.era_layer_ids.length !== 0) fail('catalog', 'existing original spear rarity, placement and spawn rules must remain unchanged');
  expect(quest, 'reward_delivery', 'proposed_existing_inventory_handoff', 'quest');
  nonblank(quest, 'reward_note', 'quest');
  const rewardIds = new Set();
  if (!Array.isArray(quest.reward_item_ids) || quest.reward_item_ids.length === 0) fail('reward_item_ids', 'at least one existing repeatable item ID required');
  else for (const [i, id] of quest.reward_item_ids.entries()) {
    const where = `reward_item_ids[${i}]`;
    if (!exactId(id) || rewardIds.has(id)) { fail(where, 'must be a unique exact item ID'); continue; }
    rewardIds.add(id);
    const item = items.get(id);
    if (!item) fail(where, `unknown existing item ${id}`);
    else if (id === TRUE_SPEAR || item.one_of_a_kind !== false || item.repeatable !== true || item.role !== 'era_item') fail(where, `${id} is not an ordinary repeatable era award`);
  }
  if (shape(quest.history, ['historical_claims', 'note'], 'history')) {
    if (!Array.isArray(quest.history.historical_claims) || quest.history.historical_claims.length !== 0) fail('history.historical_claims', 'this proposed fictional quest makes no historical claims');
    nonblank(quest.history, 'note', 'history');
  }
  return { ok: errors.length === 0, errors, stepCount: steps.length, rewardCount: rewardIds.size };
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  try {
    const { quest, catalog } = loadSideQuest();
    const result = checkSpearThiefSideQuest(quest, catalog);
    console.log(JSON.stringify(result, null, 2));
    process.exitCode = result.ok ? 0 : 1;
  } catch (error) {
    console.error(`side quest check: ${error.message}`);
    process.exitCode = 1;
  }
}
