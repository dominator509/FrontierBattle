#!/usr/bin/env node
// Read-only, offline checker for the Spear Thief side quest rumor trail.
// Usage: node tools/spear_thief_rumors/check_spear_thief_rumors.mjs
// Exit 0 clean, 1 fixture errors, 2 input could not be read.
import { readFileSync, realpathSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { hostOf } from "../history_sources/check_history_sources.mjs";

const RUMORS_URL = new URL("../../content/quest-fixtures/spear_thief_rumors_v0.json", import.meta.url);
const QUEST_URL = new URL("../../content/quest-fixtures/spear_thief_side_quest_v0.json", import.meta.url);

export const MIN_RUMORS = 3;
export const MAX_RUMORS = 8;

const TOP_KEYS = ["fixture_id", "title", "status", "content_kind", "quest_fixture_id", "quest_type", "required_for_main_story", "summary", "content_note", "rumors"];
const RUMOR_KEYS = ["rumor_id", "status", "content_kind", "leads_to_step_id", "text"];
// The only ways a rumor may name Longinus. Anything else could cast him as the villain.
const LONGINUS_AS_OWNER = /\b(?:spear of (?:saint )?Longinus|Longinus['’]s? spear|associated with Longinus|not Longinus)(?!\w|['’-])/gi;
const SPAWN_WORDS = /spawn|drop (?:rate|chance)|\bodds\b|\bpercent\b|%/i;

const object = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
const text = (v) => typeof v === "string" && v.trim().length > 0;

export function loadSpearThiefRumors() {
  return {
    fixture: JSON.parse(readFileSync(RUMORS_URL, "utf8")),
    quest: JSON.parse(readFileSync(QUEST_URL, "utf8")),
  };
}

export function checkSpearThiefRumors(fixture, quest) {
  const errors = [];
  const fail = (where, message) => errors.push(`${where}: ${message}`);

  if (!object(quest) || quest.quest_type !== "side_quest" || quest.required_for_main_story !== false || quest.boss?.role !== "undead_cursed_thief" || quest.boss?.is_longinus !== false || !Array.isArray(quest.steps)) {
    fail("quest", "expected the optional side quest with an undead cursed thief who is not Longinus");
  }
  if (!object(fixture)) {
    fail("fixture", "expected object");
    return { ok: false, errors };
  }
  for (const k of Object.keys(fixture)) if (!TOP_KEYS.includes(k)) fail("fixture", `unexpected ${k}`);
  for (const [k, v] of Object.entries({ fixture_id: "spear_thief_rumors_v0", status: "proposed", content_kind: "game_fiction", quest_fixture_id: quest?.fixture_id, quest_type: "side_quest", required_for_main_story: false })) {
    if (fixture[k] !== v) fail(`fixture.${k}`, `must be ${JSON.stringify(v)}`);
  }
  for (const k of ["title", "summary", "content_note"]) {
    if (!text(fixture[k])) fail(`fixture.${k}`, "must be nonblank text");
    else if (/\d/.test(fixture[k]) || SPAWN_WORDS.test(fixture[k])) fail(`fixture.${k}`, "no numbers or spawn wording");
  }

  const rumors = Array.isArray(fixture.rumors) ? fixture.rumors : [];
  if (rumors.length < MIN_RUMORS || rumors.length > MAX_RUMORS) fail("rumors", `must contain ${MIN_RUMORS} to ${MAX_RUMORS} rumors`);
  const stepIds = new Set((Array.isArray(quest?.steps) ? quest.steps : []).map((s) => s?.step_id));
  const seen = new Set();
  let fictional = 0;
  for (const [i, rumor] of rumors.entries()) {
    const where = `rumors[${i}]`;
    if (!object(rumor)) {
      fail(where, "expected object");
      continue;
    }
    const history = rumor.content_kind === "history";
    const keys = history ? [...RUMOR_KEYS, "source_url"] : RUMOR_KEYS;
    for (const k of Object.keys(rumor)) if (!keys.includes(k)) fail(where, `unexpected ${k}`);
    if (!text(rumor.rumor_id) || seen.has(rumor.rumor_id)) fail(`${where}.rumor_id`, "must be a unique nonblank ID");
    seen.add(rumor.rumor_id);
    if (rumor.status !== "proposed") fail(`${where}.status`, 'must be "proposed"');
    if (rumor.content_kind === "game_fiction") fictional += 1;
    else if (!history) fail(`${where}.content_kind`, 'must be "history" or "game_fiction"');
    if (!stepIds.has(rumor.leads_to_step_id)) fail(`${where}.leads_to_step_id`, "must name a step in the side quest");
    if (history && !(typeof rumor.source_url === "string" && /^https:\/\/\S+$/.test(rumor.source_url) && hostOf(rumor.source_url))) {
      fail(`${where}.source_url`, "history needs an HTTPS source with a host");
    }
    if (!text(rumor.text)) {
      fail(`${where}.text`, "must be nonblank text");
      continue;
    }
    if (SPAWN_WORDS.test(rumor.text) || (!history && /\d/.test(rumor.text))) fail(`${where}.text`, "no numbers or spawn wording");
    if (/longinus/i.test(rumor.text.replace(LONGINUS_AS_OWNER, ""))) fail(`${where}.text`, "Longinus may only be named as the spear's owner; he is not the villain");
    if (history && /\b(?:undead|cursed|thief)\b/i.test(rumor.text)) fail(`${where}.text`, "history must not retell the game's fiction");
  }
  if (fictional === 0) fail("rumors", "at least one game_fiction rumor required");
  return { ok: errors.length === 0, errors, rumorCount: rumors.length, fictionCount: fictional };
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const { fixture, quest } = loadSpearThiefRumors();
    const result = checkSpearThiefRumors(fixture, quest);
    console.log(JSON.stringify(result, null, 2));
    process.exitCode = result.ok ? 0 : 1;
  } catch (error) {
    console.error(`spear thief rumor check: ${error.message}`);
    process.exitCode = 2;
  }
}
