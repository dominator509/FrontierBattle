const { test } = process.env.VITEST ? await import('vitest') : await import('node:test');
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { CHECKS, EXCLUSIONS, ROOT, classify, discover, fixtureCoverage, format, main, runAll } from './run_content_checks.mjs';

const runner = 'tools/content_check_all/run_content_checks.mjs';
const bufferHash = (file) => createHash('sha256').update(readFileSync(resolve(ROOT, file))).digest('hex');
const check = (report = 'exit') => ({ report });
const result = (status, stdout = '', stderr = '') => ({ status, stdout, stderr, signal: null });
const fixture = 'content/quest-fixtures/demo.json';

function scratch(fn) {
  const root = mkdtempSync(join(tmpdir(), 'content-check-all-'));
  const put = (file, body) => {
    mkdirSync(dirname(join(root, file)), { recursive: true });
    writeFileSync(join(root, file), body);
  };
  try {
    for (const dir of ['enemy', 'item', 'lore', 'relic', 'quest', 'world']) mkdirSync(join(root, 'content', dir + '-fixtures'), { recursive: true });
    mkdirSync(join(root, 'tools'));
    put(fixture, '{}');
    return fn(root, put);
  } finally { rmSync(root, { recursive: true, force: true }); }
}
const spec = (name, inputs = [fixture]) => ({ script: `tools/check_${name}.mjs`, args: [], inputs, report: 'exit' });

test('each standalone checker is registered or explicitly excluded; inputs exist', () => {
  const actual = discover(ROOT);
  const registered = CHECKS.map((c) => c.script).sort();
  assert.deepEqual(registered, actual.filter((path) => !Object.hasOwn(EXCLUSIONS, path)));
  assert.ok(!registered.some((path) => Object.hasOwn(EXCLUSIONS, path)));
  assert.equal(new Set(registered).size, registered.length);
  assert.deepEqual(fixtureCoverage(ROOT).missing, []);
});

test('real checker command preserves notes and errors and reaches every checker without editing inputs', { timeout: 120_000 }, () => {
  const inputs = [...new Set(CHECKS.flatMap((c) => c.inputs))];
  const before = inputs.map(bufferHash);
  const run = spawnSync(process.execPath, [runner], { cwd: ROOT, encoding: 'utf8', timeout: 120_000 });
  assert.ifError(run.error);
  // Owner-decision balance flags are notes. Compare with the real normal
  // report, without freezing its count or treating a checker crash as a pass.
  const balance = CHECKS.find((c) => c.report === 'balance');
  const direct = spawnSync(process.execPath, [balance.script, ...balance.args], { cwd: ROOT, encoding: 'utf8' });
  assert.ifError(direct.error);
  assert.match(run.stdout, new RegExp(balance.script.replace(/\./g, '\\.') + '\\s+' + (direct.status === 0 ? 'PASS' : 'FAIL')));
  if (direct.status === 0) assert.ok(run.stdout.includes(`${JSON.parse(direct.stdout).counts.outliers_total} owner decision flag(s), non-failing notes`));
  const table = run.stdout.split('Summary:')[0];
  for (const c of CHECKS) assert.match(table, new RegExp(c.script.replace(/\./g, '\\.') + '\\s+(PASS|FAIL)'));
  const hasFailure = /\bFAIL\s/.test(table);
  assert.equal(run.status, hasFailure ? 1 : 0);
  assert.deepEqual(inputs.map(bufferHash), before);
});

test('actual fixture inventory lists a new unread file and ignores test scripts', () => scratch((root, put) => {
  put('content/lore-fixtures/draft.json', '{}');
  put('content/world-fixtures/nested/other.json', '{}');
  put('tools/sub/check_example.mjs', 'process.exitCode = 0;');
  put('tools/sub/check_example.gaps.test.mjs', '');
  assert.deepEqual(discover(root), ['tools/sub/check_example.mjs']);
  const c = fixtureCoverage(root, [spec('example')]);
  assert.deepEqual(c.covered, [fixture]);
  assert.deepEqual(c.uncovered, ['content/lore-fixtures/draft.json', 'content/world-fixtures/nested/other.json']);
}));

test('execution failures, findings, crash and missing input fail, not skip', () => {
  assert.equal(classify(check('balance'), result(2)).status, 'FAIL');
  assert.match(classify(check('balance'), result(2)).reason, /exit 2/);
  assert.equal(classify(check(), result(1, '', 'finding')).status, 'FAIL');
  assert.equal(classify(check(), { error: new Error('spawn ENOENT') }).status, 'FAIL');
  assert.equal(classify(check(), { error: new Error('ETIMEDOUT'), signal: 'SIGTERM' }).status, 'FAIL');
  assert.equal(classify(check(), { status: null, signal: 'SIGKILL' }).status, 'FAIL');
  assert.equal(classify(check(), result(0), ['missing.json']).status, 'FAIL');
});

test('coverage exit 0 with unknown references fails; inventory gaps do not', () => {
  const coverage = check('coverage');
  assert.equal(classify(coverage, result(0, JSON.stringify({ unknown_layer_refs: [{ layer_id: 'unknown' }] }))).status, 'FAIL');
  assert.equal(classify(coverage, result(0, JSON.stringify({ unknown_layer_refs: [], layers_without_lore: ['a'] }))).status, 'PASS');
  assert.equal(classify(coverage, result(0, '{')).status, 'FAIL');
  assert.equal(classify(coverage, result(0, '{}')).status, 'FAIL');
});

test('actual subprocess failure and crash retain later rows and raw evidence', () => scratch((root, put) => {
  put('tools/check_finds.mjs', 'console.error("synthetic finding"); process.exitCode = 1;');
  put('tools/check_crashes.mjs', 'throw new Error("synthetic crash");');
  put('tools/check_later.mjs', 'console.log("later ran");');
  const checks = [spec('finds'), spec('crashes'), spec('later')];
  const report = runAll(root, checks);
  assert.deepEqual(report.rows.map((r) => r.status), ['FAIL', 'FAIL', 'PASS']);
  assert.match(report.rows[0].stderr, /synthetic finding/);
  assert.match(report.rows[1].stderr, /synthetic crash/);
  assert.match(report.rows[2].stdout, /later ran/);
  assert.match(format(report), /1 PASS, 2 FAIL/);
}));

test('unregistered new checker fails closed without invocation; missing known CLI still has a row', () => scratch((root, put) => {
  put('tools/check_unregistered.mjs', 'throw new Error("must not run");');
  put('tools/check_later.mjs', 'console.log("later ran");');
  const report = runAll(root, [spec('missing'), spec('later')]);
  assert.deepEqual(report.rows.map((r) => r.status), ['FAIL', 'PASS', 'FAIL']);
  assert.equal(report.rows[2].attempted, false);
  assert.match(report.rows[2].reason, /unregistered/);
  assert.match(report.rows[1].stdout, /later ran/);
}));

test('main rejects unexpected arguments', () => {
  let err = '';
  const code = main(['--bogus'], ROOT, { stderr: { write: (s) => { err += s; } } });
  assert.equal(code, 2);
  assert.match(err, /Usage:/);
});

test('missing fixture directory and expected input do not hide later checker rows', () => scratch((root, put) => {
  rmSync(join(root, 'content/quest-fixtures'), { recursive: true });
  put('tools/check_first.mjs', 'console.log("unexpectedly green");');
  put('tools/check_later.mjs', 'console.log("later ran");');
  const report = runAll(root, [spec('first'), spec('later', [])]);
  assert.deepEqual(report.rows.map((row) => row.status), ['FAIL', 'PASS']);
  assert.deepEqual(report.coverage.missing, [fixture]);
  assert.equal(report.coverage.inventoryErrors.length, 1);
  assert.match(format(report), /Fixture inventory FAILED/);
  assert.match(format(report), /later ran/);
}));

test('balance flags are non-failing owner notes; malformed report or nonzero exit fails', () => {
  const balance = check('balance');
  const raw = JSON.stringify({ counts: { outliers_total: 24 } });
  const row = classify(balance, result(0, raw));
  assert.equal(row.status, 'PASS');
  assert.match(row.reason, /24 owner decision flag/);
  assert.equal(row.stdout, raw);
  assert.equal(classify(balance, result(0, '{"counts":{"outliers_total":0}}')).status, 'PASS');
  assert.equal(classify(balance, result(1, raw)).status, 'FAIL');
  assert.equal(classify(balance, result(0, '{"counts":{}}')).status, 'FAIL');
});

test('zone proposal is a named exclusion, not an unregistered failure or execution', () => scratch((root, put) => {
  const excluded = 'tools/zone_proposal/check_zone_proposal.mjs';
  put(excluded, 'throw new Error("must not run");');
  put('tools/check_later.mjs', 'console.log("fixture checker ran");');
  const report = runAll(root, [spec('later')]);
  assert.deepEqual(report.rows.map((r) => r.status), ['PASS']);
  assert.deepEqual(report.exclusions, [{ script: excluded, reason: EXCLUSIONS[excluded] }]);
  const output = format(report);
  assert.match(output, /1 PASS, 0 FAIL/);
  assert.match(output, /Named exclusions \(1\)/);
  assert.ok(output.includes(excluded));
  assert.match(output, /explicit submitted proposal\.md/);
  assert.doesNotMatch(output, /must not run/);
}));
