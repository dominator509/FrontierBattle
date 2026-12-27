#!/usr/bin/env node
// Cross-file check of the five Holy Lance records. No dependencies.
//
// Usage:
//   node tools/lance_crossref/check_lance_crossref.mjs [relic_set.json era_items.json era_enemies.json]
//
// Errors fail the check (exit 1). Notes are wording differences worth a look;
// they do not fail it.
import { readFileSync, realpathSync } from "node:fs";
import { fileURLToPath } from "node:url";

export const TRUE_LANCE_ID = "holy_lance_true";
export const DECOY_IDS = [
  "holy_lance_jerusalem",
  "holy_lance_antioch",
  "holy_lance_vatican",
  "holy_lance_vienna",
];
export const LANCE_IDS = [TRUE_LANCE_ID, ...DECOY_IDS];
export const HOLDER_ID = "boss_undead_longinus_proposed";

export const DEFAULT_PATHS = [
  "../../content/relic-fixtures/holy_lance_v0.json",
  "../../content/item-fixtures/era_items_v0.json",
  "../../content/enemy-fixtures/era_enemies_v0.json",
].map((path) => fileURLToPath(new URL(path, import.meta.url)));

const HOLDER_PHRASE = /undead longinus-style boss/i;
const SHARED_FIELDS = ["display_name", "role", "rarity", "one_of_a_kind", "repeatable", "respawns"];
const PROFILE_FIELDS = ["attack", "defense", "crit_chance"];
const LANCE_ID_IN_TEXT = /holy_lance_[a-z0-9_]+/g;

const isObject = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
const list = (value) => (Array.isArray(value) ? value.filter(isObject) : []);

// Every lance id mentioned in any key or string value, with where it was found.
function lanceMentions(node, path = "$", found = []) {
  const add = (text, at) => {
    for (const id of text.match(LANCE_ID_IN_TEXT) ?? []) found.push({ id, path: at });
  };
  if (typeof node === "string") add(node, path);
  else if (Array.isArray(node)) node.forEach((child, i) => lanceMentions(child, `${path}[${i}]`, found));
  else if (isObject(node)) {
    for (const [key, child] of Object.entries(node)) {
      add(key, `${path}.${key}`);
      lanceMentions(child, `${path}.${key}`, found);
    }
  }
  return found;
}

// Returns a Map of id -> record, and reports missing, repeated or extra lances.
function index(records, idField, file, errors) {
  const byId = new Map();
  for (const record of records) {
    const id = record[idField];
    if (byId.has(id)) errors.push(`${file}: ${id} appears more than once`);
    else byId.set(id, record);
    if (!LANCE_IDS.includes(id)) errors.push(`${file}: unexpected lance ${id}`);
  }
  for (const id of LANCE_IDS) {
    if (!byId.has(id)) errors.push(`${file}: missing ${id}`);
  }
  return byId;
}

function checkSharedFields(relics, items, errors) {
  for (const id of LANCE_IDS) {
    const relic = relics.get(id);
    const item = items.get(id);
    if (!relic || !item) continue;
    const role = id === TRUE_LANCE_ID ? "original" : "decoy";
    if (relic.role !== role) errors.push(`relic set: ${id} must have role ${role}`);
    for (const field of SHARED_FIELDS) {
      if (relic[field] !== item[field]) {
        errors.push(`${id}: ${field} differs (relic set ${JSON.stringify(relic[field])}, era items ${JSON.stringify(item[field])})`);
      }
    }
  }
}

function checkHolder(relics, items, enemiesDoc, errors) {
  for (const id of DECOY_IDS) {
    if (relics.get(id)?.game_fiction?.holder) errors.push(`relic set: decoy ${id} must not have a holder`);
    if (items.get(id)?.boss_framing) errors.push(`era items: decoy ${id} must not have boss_framing`);
  }

  const relicHolder = relics.get(TRUE_LANCE_ID)?.game_fiction?.holder;
  if (!HOLDER_PHRASE.test(relicHolder?.description ?? "")) {
    errors.push("relic set: true lance holder must be the undead Longinus-style boss");
  }
  const itemHolder = items.get(TRUE_LANCE_ID)?.boss_framing;
  if (!HOLDER_PHRASE.test(itemHolder?.holder ?? "")) {
    errors.push("era items: true lance holder must be the undead Longinus-style boss");
  }

  const holders = list(enemiesDoc?.enemies).filter((enemy) => enemy.enemy_id === HOLDER_ID);
  if (holders.length !== 1) {
    errors.push(`era enemies: expected exactly one ${HOLDER_ID}, found ${holders.length}`);
    return;
  }
  const [boss] = holders;
  if (!HOLDER_PHRASE.test(boss.display_name ?? "")) {
    errors.push(`era enemies: ${HOLDER_ID} is not named as the undead Longinus-style boss`);
  }
  if (boss.tier !== "boss") errors.push(`era enemies: ${HOLDER_ID} must be tier boss`);
  if (boss.encounter?.relic_id !== TRUE_LANCE_ID) {
    errors.push(`era enemies: ${HOLDER_ID} encounter must hold ${TRUE_LANCE_ID}`);
  }

  const statuses = [relicHolder?.status, itemHolder?.status, boss.boss_framing, boss.encounter?.status];
  if (statuses.some((status) => status !== "proposed")) {
    errors.push(`true lance holder framing must be "proposed" in all files (got ${JSON.stringify(statuses)})`);
  }
}

// The spawn chance is undecided everywhere, so no file may put a number on it.
function checkSpawn(relics, items, enemiesDoc, errors) {
  for (const [file, record] of [["relic set", relics.get(TRUE_LANCE_ID)], ["era items", items.get(TRUE_LANCE_ID)]]) {
    if (record && (record.spawn?.chance !== null || record.spawn?.status !== "undecided")) {
      errors.push(`${file}: true lance spawn chance must be null and undecided`);
    }
  }
  const encounter = list(enemiesDoc?.enemies).find((enemy) => enemy.enemy_id === HOLDER_ID)?.encounter;
  if (!encounter) return;
  if (encounter.spawn_chance !== "undecided") errors.push('era enemies: spawn_chance must be "undecided"');
  for (const key of ["chance", "drop_chance", "drop_rate", "spawn_rate"]) {
    if (key in encounter) errors.push(`era enemies: encounter.${key} must not set odds for the true lance`);
  }
}

// The only allowed mention of the true lance in the enemy file is the boss's
// encounter.relic_id. Anything else is another drop or a second copy.
function checkEnemyMentions(enemiesDoc, errors) {
  const enemies = Array.isArray(enemiesDoc?.enemies) ? enemiesDoc.enemies : [];
  const bossIndex = enemies.findIndex((enemy) => enemy?.enemy_id === HOLDER_ID);
  const allowed = `$.enemies[${bossIndex}].encounter.relic_id`;

  for (const { id, path } of lanceMentions(enemiesDoc)) {
    if (!LANCE_IDS.includes(id)) {
      errors.push(`era enemies ${path}: unknown lance id ${id}`);
    } else if (id === TRUE_LANCE_ID && path !== allowed) {
      // The file's notes array is prose, not game data.
      if (path.startsWith("$.notes[")) continue;
      errors.push(`era enemies ${path}: only ${HOLDER_ID} encounter.relic_id may reference ${TRUE_LANCE_ID}`);
    }
  }
}

function checkDecoyProfiles(items, errors) {
  const seen = new Map();
  for (const id of DECOY_IDS) {
    const item = items.get(id);
    if (!item) continue;
    if (!PROFILE_FIELDS.every((field) => Number.isFinite(item.stats?.[field]))) {
      errors.push(`era items: ${id} needs numeric ${PROFILE_FIELDS.join(", ")}`);
      continue;
    }
    const profile = PROFILE_FIELDS.map((field) => item.stats[field]).join("/");
    if (seen.has(profile)) errors.push(`era items: ${id} has the same stat profile as ${seen.get(profile)} (${profile})`);
    else seen.set(profile, id);
  }
}

function wordingNotes(relics, items) {
  const notes = [];
  for (const id of LANCE_IDS) {
    const relic = relics.get(id);
    const item = items.get(id);
    const pairs = [
      ["spawn.design_intent", relic?.spawn?.design_intent, item?.spawn?.design_intent],
      ["history.summary", relic?.history?.summary, item?.history?.summary],
      ["history.sources", relic?.history?.sources, item?.history?.sources],
      ["game_fiction.description", relic?.game_fiction?.description, item?.game_fiction?.description],
    ];
    for (const [field, a, b] of pairs) {
      if (JSON.stringify(a) !== JSON.stringify(b)) notes.push(`${id}: ${field} is worded or listed differently`);
    }
  }
  return notes;
}

export function checkLanceCrossref(relicSet, eraItems, eraEnemies) {
  const errors = [];
  const relics = index(list(relicSet?.relics), "relic_id", "relic set", errors);
  const lanceItems = list(eraItems?.items).filter(
    (item) => ["original", "decoy"].includes(item.role) || String(item.item_id).startsWith("holy_lance_"),
  );
  const items = index(lanceItems, "item_id", "era items", errors);

  checkSharedFields(relics, items, errors);
  checkHolder(relics, items, eraEnemies, errors);
  checkSpawn(relics, items, eraEnemies, errors);
  checkEnemyMentions(eraEnemies, errors);
  checkDecoyProfiles(items, errors);

  return { errors, notes: wordingNotes(relics, items) };
}

function main(args) {
  if (args.length !== 0 && args.length !== 3) {
    console.error("usage: node tools/lance_crossref/check_lance_crossref.mjs [relic_set.json era_items.json era_enemies.json]");
    return 2;
  }
  let result;
  try {
    const paths = args.length === 3 ? args : DEFAULT_PATHS;
    result = checkLanceCrossref(...paths.map((path) => JSON.parse(readFileSync(path, "utf8"))));
  } catch (error) {
    console.error(`lance_crossref check FAILED: ${error.message}`);
    return 1;
  }
  for (const note of result.notes) console.log(`note: ${note}`);
  if (result.errors.length > 0) {
    console.error(`lance_crossref check FAILED (${result.errors.length})`);
    for (const error of result.errors) console.error(`  - ${error}`);
    return 1;
  }
  console.log(`lance_crossref check ok: ${LANCE_IDS.length} lances agree, ${result.notes.length} wording note(s)`);
  return 0;
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = main(process.argv.slice(2));
}
