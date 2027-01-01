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
// NFT/chain/minting field names, same rule as tools/era_enemies/check_era_enemies.mjs.
const FORBIDDEN_KEY = /(^|_)(nfts?|mint|minted|minting|mints|blockchain|chain|chains|onchain|on_chain|token_id|contract_address|erc_?721|erc_?1155|smart_contract)(_|$)/i;

function isHttpsUrlWithHost(value) {
  if (typeof value !== 'string' || !/^https:\/\/\S+$/.test(value)) return false;
  // Read the host from the raw text: URL parsing turns "https:///lance" into host "lance".
  const m = /^https:\/\/([^/?#]*)/i.exec(value);
  if (!m) return false;
  const host = m[1].replace(/^[^@]*@/, '').replace(/:\d*$/, '');
  return host.length > 0;
}

// Walk every nested object/array and report spawn fields and NFT/chain/minting fields.
function scanKeys(value, at, errors) {
  if (Array.isArray(value)) {
    value.forEach((v, i) => scanKeys(v, at + '[' + i + ']', errors));
  } else if (value !== null && typeof value === 'object') {
    for (const [key, v] of Object.entries(value)) {
      const where = at ? at + '.' + key : key;
      if (/spawn/i.test(key)) errors.push(where + ' is a forbidden spawn field: ' + key);
      const normalized = key
        .replace(/([a-z0-9])([A-Z])/g, '$1_$2')
        .replace(/([A-Z]+)([A-Z][a-z])/g, '$1_$2');
      if (FORBIDDEN_KEY.test(normalized)) errors.push(where + ' is a forbidden NFT/chain/minting field: ' + key);
      scanKeys(v, where, errors);
    }
  }
}

export function validateRumors(data) {
  const errors = [];
  if (data === null || typeof data !== 'object' || Array.isArray(data)) {
    return ['fixture must be a JSON object'];
  }
  if (data.fixture_id !== 'holy_lance_rumors_v0') {
    errors.push(`fixture_id must be "holy_lance_rumors_v0" (got ${JSON.stringify(data.fixture_id)})`);
  }
  if (typeof data.title !== 'string' || data.title.length === 0) errors.push('title must be a non-empty string');
  if (typeof data.status !== 'string') errors.push('status is required and must be a string (got ' + JSON.stringify(data.status) + ')');
  scanKeys(data, '', errors);
  if (!Array.isArray(data.relic_ids)) {
    errors.push('relic_ids must be an array');
  } else {
    const seenRelics = new Set();
    for (const id of data.relic_ids) {
      if (!ALLOWED_RELIC_IDS.includes(id)) errors.push(`relic_ids has an unknown relic id: ${JSON.stringify(id)}`);
      else if (seenRelics.has(id)) errors.push(`relic_ids lists ${id} more than once`);
      seenRelics.add(id);
    }
    for (const id of ALLOWED_RELIC_IDS) {
      if (!seenRelics.has(id)) errors.push(`relic_ids is missing ${id}`);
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
  const usedRelics = new Set(data.rumors.map((r) => (r && typeof r === 'object' ? r.relic_id : undefined)));
  for (const id of ALLOWED_RELIC_IDS) {
    if (!usedRelics.has(id)) errors.push(`no rumor points at ${id}`);
  }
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
    if (typeof r.text !== 'string' || r.text.trim().length === 0) {
      errors.push(`${at}.text must be a non-empty string`);
    }
    if (r.content_kind === 'history') {
      if (typeof r.source_url !== 'string' || r.source_url.length === 0) {
        errors.push(`${at} is history and needs a source_url`);
      } else if (!isHttpsUrlWithHost(r.source_url)) {
        errors.push(`${at}.source_url must be an https URL with a host (got ${JSON.stringify(r.source_url)})`);
      }
    } else if (r.source_url !== undefined && r.source_url !== null && typeof r.source_url !== 'string') {
      errors.push(`${at}.source_url must be a string or null (got ${JSON.stringify(r.source_url)})`);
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
