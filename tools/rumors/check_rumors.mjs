#!/usr/bin/env node
// Dependency-free checker for the Holy Lance rumor trail fixture.
// Usage: node tools/rumors/check_rumors.mjs [fixturePath]

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

export const ALLOWED_RELIC_IDS = Object.freeze([
  'holy_lance_jerusalem',
  'holy_lance_antioch',
  'holy_lance_vatican',
  'holy_lance_vienna',
  'holy_lance_true',
]);
export const ALLOWED_KINDS = Object.freeze(['history', 'game_fiction']);
export const MIN_RUMORS = 8;
export const MAX_RUMORS = 12;

export function validateRumors(data) {
  const errors = [];
  if (data === null || typeof data !== 'object' || Array.isArray(data)) {
    return ['fixture must be a JSON object'];
  }
  if (data.fixture_id !== 'holy_lance_rumors_v0') {
    errors.push(`fixture_id must be "holy_lance_rumors_v0" (got ${JSON.stringify(data.fixture_id)})`);
  }
  if (typeof data.title !== 'string' || data.title.length === 0) errors.push('title must be a non-empty string');
  if (!Array.isArray(data.relic_ids)) {
    errors.push('relic_ids must be an array');
  } else {
    for (const id of data.relic_ids) {
      if (!ALLOWED_RELIC_IDS.includes(id)) errors.push(`relic_ids has an unknown relic id: ${JSON.stringify(id)}`);
    }
  }
  if (!Array.isArray(data.rumors)) {
    errors.push('rumors must be an array');
    return errors;
  }
  if (data.rumors.length < MIN_RUMORS || data.rumors.length > MAX_RUMORS) {
    errors.push(`rumors must contain ${MIN_RUMORS} to ${MAX_RUMORS} entries (got ${data.rumors.length})`);
  }
  const seen = new Set();
  data.rumors.forEach((r, i) => {
    const at = `rumors[${i}]`;
    if (r === null || typeof r !== 'object' || Array.isArray(r)) {
      errors.push(`${at} must be an object`);
      return;
    }
    if (typeof r.rumor_id !== 'string' || r.rumor_id.length === 0) {
      errors.push(`${at}.rumor_id must be a non-empty string`);
    } else if (seen.has(r.rumor_id)) {
      errors.push(`${at}.rumor_id is a duplicate: ${r.rumor_id}`);
    } else {
      seen.add(r.rumor_id);
    }
    if (!ALLOWED_RELIC_IDS.includes(r.relic_id)) {
      errors.push(`${at}.relic_id is an unknown relic id: ${JSON.stringify(r.relic_id)}`);
    }
    if (!ALLOWED_KINDS.includes(r.content_kind)) {
      errors.push(`${at}.content_kind must be "history" or "game_fiction" (got ${JSON.stringify(r.content_kind)})`);
    }
    if (typeof r.text !== 'string' || r.text.length === 0) {
      errors.push(`${at}.text must be a non-empty string`);
    }
    if (r.content_kind === 'history') {
      if (typeof r.source_url !== 'string' || r.source_url.length === 0) {
        errors.push(`${at} is history and needs a source_url`);
      } else if (!/^https:\/\/\S+$/.test(r.source_url)) {
        errors.push(`${at}.source_url must be an https URL (got ${JSON.stringify(r.source_url)})`);
      }
    }
    for (const key of Object.keys(r)) {
      if (/spawn/i.test(key)) errors.push(`${at} has a forbidden spawn field: ${key}`);
    }
  });
  return errors;
}

export function loadFixture(path) {
  return JSON.parse(readFileSync(path, 'utf8'));
}

function main() {
  const here = dirname(fileURLToPath(import.meta.url));
  const path = process.argv[2] ?? resolve(here, '../../content/quest-fixtures/holy_lance_rumors_v0.json');
  let data;
  try {
    data = loadFixture(path);
  } catch (err) {
    console.error(`cannot read ${path}: ${err.message}`);
    process.exit(1);
  }
  const errors = validateRumors(data);
  if (errors.length > 0) {
    for (const e of errors) console.error(e);
    process.exit(1);
  }
  const ids = new Set(data.rumors.map((r) => r.relic_id));
  console.log(`holy_lance_rumors check ok: ${data.rumors.length} rumors across ${ids.size} relic ids (${path})`);
  process.exit(0);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
