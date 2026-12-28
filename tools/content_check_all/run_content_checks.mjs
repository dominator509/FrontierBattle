// Run the standalone content checkers against the checked-out real fixtures.
// Read-only: no rule duplication, generated files, shell commands or network.
// Usage: node tools/content_check_all/run_content_checks.mjs
import { spawnSync } from 'node:child_process';
import { readdirSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const fixture = (dir, file) => `content/${dir}-fixtures/${file}.json`;
const layers = fixture('world', 'era_layers_v0');
const enemies = fixture('enemy', 'era_enemies_v0');
const items = fixture('item', 'era_items_v0');
const lore = fixture('lore', 'era_lore_v0');
const relic = fixture('relic', 'holy_lance_v0');
const rumors = fixture('quest', 'holy_lance_rumors_v0');
const quest = fixture('quest', 'spear_thief_side_quest_v0');
const thiefRumors = fixture('quest', 'spear_thief_rumors_v0');
const loreA = fixture('lore', 'era_lore_coverage_v0');
const loreB = fixture('lore', 'era_lore_coverage_b_v0');
const canon = 'content/canon-packages/dev/dev_seed_universe_package.json';

const entry = (script, inputs, args = [], report = 'exit') => ({ script: `tools/${script}.mjs`, inputs, args, report });
// Explicitly reviewed allowlist. Inputs include secondary fixture reads, not
// just the primary validation target. New CLIs require an explicit contract.
export const CHECKS = [
  entry('era_zones/check_era_layers', [layers, canon]),
  entry('era_enemies/check_era_enemies', [enemies, layers]),
  entry('era_items/check_era_items', [items, lore, layers]),
  entry('relic/check_relic_set', [relic], [relic]),
  entry('rumors/check_rumors', [rumors]),
  entry('era_balance/check_era_balance', [enemies, items], ['--json'], 'balance'),
  entry('world_crossref/check_world_crossref', [layers, enemies, items, lore]),
  entry('lance_crossref/check_lance_crossref', [relic, items, enemies], [], 'notes'),
  entry('era_coverage/check_era_coverage', [layers, enemies, items, lore], ['--json'], 'coverage'),
  entry('side_quests/check_spear_thief_side_quest', [quest, items]),
  entry('spear_thief_rumors/check_spear_thief_rumors', [thiefRumors, quest]),
  entry('history_sources/check_history_sources', [items, lore, relic, rumors, quest, thiefRumors]),
  entry('era_lore_coverage/check_era_lore_coverage', [loreA, lore, layers, items]),
  entry('era_lore_coverage_b/check_era_lore_coverage_b', [layers, lore, loreB]),
];

// This CLI validates one submitted Markdown proposal, not the committed
// fixture corpus. Its real input must be supplied by the proposal's author.
export const EXCLUSIONS = Object.freeze({
  'tools/zone_proposal/check_zone_proposal.mjs': 'requires an explicit submitted proposal.md; no committed real proposal fixture (run it separately with that path)',
});

const isFile = (root, path) => {
  try { return statSync(resolve(root, path)).isFile(); } catch { return false; }
};

// Use relative POSIX-style paths so the inventory and output agree on Windows
// and Linux. Do not recurse into symlinked directories.
function files(root, folder) {
  return readdirSync(resolve(root, folder), { withFileTypes: true }).flatMap((ent) => {
    const path = `${folder}/${ent.name}`;
    return ent.isDirectory() ? files(root, path) : ent.isFile() ? [path] : [];
  }).sort();
}

export function discover(root = ROOT) {
  return files(root, 'tools').filter((file) => /\/check_[^/]+\.mjs$/.test(file) && !file.endsWith('.test.mjs'));
}

export function fixtureCoverage(root = ROOT, checks = CHECKS, rows = []) {
  const dirs = ['enemy', 'item', 'lore', 'relic', 'quest', 'world'].map((kind) => `content/${kind}-fixtures`);
  const inventoryErrors = [];
  const inventory = dirs.flatMap((dir) => {
    try { return files(root, dir); }
    catch (error) { inventoryErrors.push(`${dir}: ${error.message}`); return []; }
  }).sort();
  const registered = new Set(checks.flatMap((check) => check.inputs));
  const missing = [...registered].filter((file) => !isFile(root, file)).sort();
  const uncovered = inventory.filter((file) => !registered.has(file));
  const attempted = new Set(rows.filter((row) => row.attempted).flatMap((row) => row.inputs));
  return { inventory, inventoryErrors, covered: inventory.filter((file) => registered.has(file)), uncovered, missing,
    notAttempted: inventory.filter((file) => registered.has(file) && !attempted.has(file)) };
}

export function classify(check, run, missing = []) {
  const stdout = run.stdout ?? '';
  const stderr = run.stderr ?? '';
  const failed = (reason) => ({ status: 'FAIL', reason, stdout, stderr });
  if (run.error) return failed(`process error: ${run.error.message}`);
  if (run.signal) return failed(`terminated by ${run.signal}`);
  if (run.status !== 0) {
    return failed(`exit ${run.status ?? 'unknown'}`);
  }
  if (missing.length) return failed(`required input missing: ${missing.join(', ')}`);
  // Balance flags are owner decision prompts, not validation errors. The
  // normal reporting mode exits 0; a nonzero exit still fails above.
  if (check.report === 'balance') {
    try {
      const count = JSON.parse(stdout)?.counts?.outliers_total;
      if (!Number.isInteger(count) || count < 0) return failed('invalid balance report: counts.outliers_total missing or invalid');
      return { status: 'PASS', reason: `${count} owner decision flag(s), non-failing notes`, stdout, stderr };
    } catch (error) { return failed(`invalid balance JSON: ${error.message}`); }
  }
  // Coverage's documented exit 0 means the report was built, not that all
  // references are valid. Interpret its existing field, not its rules.
  if (check.report === 'coverage') {
    try {
      const report = JSON.parse(stdout);
      if (!Array.isArray(report?.unknown_layer_refs)) return failed('invalid coverage report: unknown_layer_refs missing');
      if (report.unknown_layer_refs.length) return failed(`${report.unknown_layer_refs.length} unknown layer reference(s) (exit 0)`);
      return { status: 'PASS', reason: '0 unknown layer references; coverage inventory is informational', stdout, stderr };
    } catch (error) { return failed(`invalid coverage JSON: ${error.message}`); }
  }
  return { status: 'PASS', reason: check.report === 'notes' ? 'exit 0 (non-failing wording notes below)' : 'exit 0', stdout, stderr };
}

export function runAll(root = ROOT, checks = CHECKS, execute = spawnSync) {
  let paths = [], discoveryError;
  try { paths = discover(root); } catch (error) { discoveryError = error.message; }
  const known = new Set(checks.map((check) => check.script));
  const rows = [];
  for (const check of checks) {
    let run;
    const missing = check.inputs.filter((file) => !isFile(root, file));
    try {
      run = execute(process.execPath, [check.script, ...check.args],
        { cwd: root, encoding: 'utf8', timeout: 60_000, maxBuffer: 16 * 1024 * 1024 });
    } catch (error) { run = { error }; }
    rows.push({ script: check.script, args: check.args, inputs: check.inputs, attempted: true,
      ...classify(check, run, missing) });
  }
  // No arbitrary code execution by filename. Fail closed rather than silently
  // omit a new checker whose actual fixture/exit contract needs registration.
  const exclusions = paths.filter((path) => Object.hasOwn(EXCLUSIONS, path)).map((script) => ({ script, reason: EXCLUSIONS[script] }));
  for (const script of paths.filter((path) => !known.has(path) && !Object.hasOwn(EXCLUSIONS, path))) {
    rows.push({ script, args: [], inputs: [], attempted: false, status: 'FAIL',
      reason: 'unregistered checker; add its real-input/exit contract', stdout: '', stderr: '' });
  }
  if (discoveryError) rows.push({ script: '(checker discovery)', args: [], inputs: [], attempted: false,
    status: 'FAIL', reason: discoveryError, stdout: '', stderr: '' });
  return { rows, exclusions, coverage: fixtureCoverage(root, checks, rows) };
}

export function format({ rows, exclusions = [], coverage }) {
  const width = Math.max('Checker'.length, ...rows.map((row) => row.script.length));
  const line = (script, status, detail) => `${script.padEnd(width)}  ${status.padEnd(6)}  ${detail}`;
  const out = [
    'Read-only era/relic/quest/lore content suite (standalone tools/**/check_*.mjs, not legacy phase pipelines or report wrappers).',
    line('Checker', 'Result', 'Detail'), ...rows.map((row) => line(row.script, row.status, row.reason)),
    '', `Summary: ${rows.filter((r) => r.status === 'PASS').length} PASS, ${rows.filter((r) => r.status === 'FAIL').length} FAIL`,
    `Named exclusions (${exclusions.length}):`, ...(exclusions.length ? exclusions.map((e) => `  ${e.script}: ${e.reason}`) : ['  (none)']),
    '', `Fixture inventory: ${coverage.inventory.length} files; ${coverage.covered.length} registered input paths; ${coverage.uncovered.length} not read by this suite.`,
    'Inventory covers enemy/item/lore/relic/quest/world-fixtures (including older world fixtures). A registered input is not proof every field was validated or that a failed process read it.',
    'Files not read by any registered checker:', ...(coverage.uncovered.length ? coverage.uncovered.map((p) => `  ${p}`) : ['  (none)']),
    ...(coverage.inventoryErrors.length ? ['Fixture inventory FAILED:', ...coverage.inventoryErrors.map((p) => `  ${p}`)] : []),
    'Missing registered inputs:', ...(coverage.missing.length ? coverage.missing.map((p) => `  ${p}`) : ['  (none)']),
    ...(coverage.notAttempted.length ? ['Registered inputs with no attempted checker:', ...coverage.notAttempted.map((p) => `  ${p}`)] : []),
    '', 'Checker evidence (stdout and stderr, including non-failing notes):',
  ];
  for (const row of rows) {
    out.push(`--- ${row.script} ${row.args.join(' ')} [${row.status}] ---`);
    if (row.stdout) out.push(row.stdout.trimEnd());
    if (row.stderr) out.push(`stderr:\n${row.stderr.trimEnd()}`);
    if (!row.stdout && !row.stderr) out.push(row.reason);
  }
  return out.join('\n') + '\n';
}

export function main(args = process.argv.slice(2), root = ROOT, io = process) {
  if (args.length) { io.stderr.write('Usage: node tools/content_check_all/run_content_checks.mjs\n'); return 2; }
  try {
    const result = runAll(root);
    io.stdout.write(format(result));
    return result.rows.some((row) => row.status === 'FAIL') || result.coverage.missing.length || result.coverage.inventoryErrors.length ? 1 : 0;
  } catch (error) {
    io.stderr.write(`Content check runner FAILED: ${error.message}\n`);
    return 1;
  }
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  process.exitCode = main();
}
