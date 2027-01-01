import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

let test;
if (process.env.VITEST) {
  ({ test } = await import('vitest'));
} else {
  ({ test } = await import('node:test'));
}

const here = dirname(fileURLToPath(import.meta.url));
const fixturePath = resolve(here, '../../content/quest-fixtures/holy_lance_rumors_v0.json');
const checkerPath = resolve(here, './check_rumors.mjs');
const { validateRumors } = await import('./check_rumors.mjs');
const fixture = JSON.parse(readFileSync(fixturePath, 'utf8'));
const clone = () => JSON.parse(JSON.stringify(fixture));

test('real rumor fixture passes', () => {
  assert.deepEqual(validateRumors(fixture), []);
});

test('fixture has 8 to 12 rumors across the five relic ids', () => {
  assert.ok(fixture.rumors.length >= 8 && fixture.rumors.length <= 12);
  const ids = new Set(fixture.rumors.map((r) => r.relic_id));
  for (const id of ['holy_lance_jerusalem', 'holy_lance_antioch', 'holy_lance_vatican', 'holy_lance_vienna', 'holy_lance_true']) {
    assert.ok(ids.has(id), `missing relic id ${id}`);
  }
});

test('every rumor is marked history or game_fiction, and history cites an https source', () => {
  for (const r of fixture.rumors) {
    assert.ok(['history', 'game_fiction'].includes(r.content_kind), r.rumor_id);
    if (r.content_kind === 'history') assert.match(r.source_url, /^https:\/\//);
  }
});

test('rejects an unknown relic id', () => {
  const bad = clone();
  bad.rumors[0].relic_id = 'holy_lance_atlantis';
  assert.ok(validateRumors(bad).some((e) => e.includes('unknown relic id')));
});

test('rejects a duplicate rumor id', () => {
  const bad = clone();
  bad.rumors[1].rumor_id = bad.rumors[0].rumor_id;
  assert.ok(validateRumors(bad).some((e) => e.includes('duplicate')));
});

test('rejects history with no source_url', () => {
  const bad = clone();
  delete bad.rumors[0].source_url;
  assert.ok(validateRumors(bad).some((e) => e.includes('needs a source_url')));
});

test('rejects history with an http source_url', () => {
  const bad = clone();
  bad.rumors[0].source_url = 'http://example.org/lance';
  assert.ok(validateRumors(bad).some((e) => e.includes('https')));
});

test('rejects an invalid content_kind', () => {
  const bad = clone();
  bad.rumors[0].content_kind = 'legend';
  assert.ok(validateRumors(bad).some((e) => e.includes('content_kind')));
});

test('rejects fewer than 8 rumors', () => {
  const bad = clone();
  bad.rumors = bad.rumors.slice(0, 7);
  assert.ok(validateRumors(bad).some((e) => e.includes('8 to 12')));
});

test('rejects a spawn field', () => {
  const bad = clone();
  bad.rumors[0].spawn_chance = '0.1';
  assert.ok(validateRumors(bad).some((e) => e.includes('spawn')));
});

test('CLI exits 0 on the real fixture and non-zero on bad input', () => {
  const ok = spawnSync(process.execPath, [checkerPath], { encoding: 'utf8' });
  assert.equal(ok.status, 0, ok.stderr);
  assert.match(ok.stdout, /check ok/);

  const tmp = resolve(here, '../../.tmp_bad_rumors_test.json');
  const bad = clone();
  bad.rumors[0].relic_id = 'holy_lance_atlantis';
  // write via node so the test needs no extra imports at module scope
  const fs = spawnSync(process.execPath, ['-e', `require('node:fs').writeFileSync(process.argv[1], JSON.stringify(${JSON.stringify(bad)}))`, tmp], { encoding: 'utf8' });
  assert.equal(fs.status, 0, fs.stderr);
  const failed = spawnSync(process.execPath, [checkerPath, tmp], { encoding: 'utf8' });
  spawnSync(process.execPath, ['-e', `require('node:fs').unlinkSync(process.argv[1])`, tmp]);
  assert.notEqual(failed.status, 0);
  assert.match(failed.stderr, /unknown relic id/);
});

// Cases moved from check_rumors.gaps.test.mjs (PR #102 gaps, closed for ops-hub #411).
const closedGaps = [
  {
    name: "relic_ids is empty while rumors still use the five ids",
    change: (d) => { d.relic_ids = []; },
  },
  {
    name: "relic_ids lists the same lance five times",
    change: (d) => { d.relic_ids = Array(5).fill(d.relic_ids[0]); },
  },
  {
    name: "every rumor points at one lance",
    change: (d) => { for (const r of d.rumors) r.relic_id = d.relic_ids[0]; },
  },
  {
    name: "the required status field is missing",
    change: (d) => { delete d.status; },
  },
  {
    name: "a rumor's text is only spaces",
    change: (d) => { d.rumors[0].text = "   "; },
  },
  {
    name: "a history source_url has no host",
    change: (d) => { d.rumors[0].source_url = "https:///lance"; },
  },
  {
    name: "a game_fiction source_url is a number",
    change: (d) => { d.rumors.find((r) => r.content_kind === "game_fiction").source_url = 5; },
  },
  {
    name: "a spawn chance sits at the top level",
    change: (d) => { d.spawn_chance = 0.05; },
  },
  {
    name: "a spawn chance is nested inside a rumor",
    change: (d) => { d.rumors[0].meta = { spawn_chance: 0.05 }; },
  },
  {
    name: "a rumor carries an NFT field",
    change: (d) => { d.rumors[0].nft_token_id = "1"; },
  },
];

for (const gap of closedGaps) {
  test(`rejects: ${gap.name}`, () => {
    const bad = clone();
    gap.change(bad);
    assert.ok(validateRumors(bad).length > 0, `checker accepted invalid data: ${gap.name}`);
  });
}
