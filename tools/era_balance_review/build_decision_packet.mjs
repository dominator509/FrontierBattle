#!/usr/bin/env node
// Read-only owner decision packet. The existing checker owns all scoring.
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

export const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const CHECKER = 'tools/era_balance/check_era_balance.mjs';
const SOURCE_PATHS = [CHECKER, 'content/enemy-fixtures/era_enemies_v0.json', 'content/item-fixtures/era_items_v0.json'];
const CATEGORIES = ['enemy_strength_outliers', 'item_power_outliers', 'enemy_strength_pocket_outliers', 'item_power_pocket_outliers', 'within_pocket_outliers'];
const SHA = /^[a-f0-9]{40}$/i;
const ID = /^[a-zA-Z0-9_/-]+$/;
const validId = v => typeof v === 'string' && ID.test(v);
const show = v => v === null || v === undefined ? 'n/a' : String(v);
const md = v => show(v).replace(/[\r\n]+/g, ' ').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/[|`\\]/g, '\\$&');
const code = v => '`' + md(v) + '`';

function command(executable, args, root = ROOT) {
  const run = spawnSync(executable, args, { cwd: root, encoding: 'utf8', timeout: 60_000, maxBuffer: 16 * 1024 * 1024 });
  if (run.error) throw new Error(`${executable}: ${run.error.message}`);
  if (run.status !== 0) throw new Error(`${executable} ${args.join(' ')} exited ${run.status}: ${(run.stderr || run.stdout || '').trim()}`);
  return run.stdout;
}

/** The checker executes on its real defaults; nothing here recomputes or changes a score. */
export function runChecker(root = ROOT) {
  return JSON.parse(command(process.execPath, [CHECKER, '--json'], root));
}

/** Resolve the named source commit, then compare actual checker and fixture bytes. */
export function sourceCommit(root = ROOT, supplied) {
  let sha = supplied;
  if (!sha) {
    const branch = command('git', ['symbolic-ref', '--short', 'HEAD'], root).trim();
    if (branch !== 'main') throw new Error('Not on main; supply --main-commit <full source SHA>.');
    sha = command('git', ['rev-parse', 'HEAD'], root).trim();
  }
  if (!SHA.test(sha)) throw new Error('Expected a full 40-character source commit SHA.');
  const resolved = command('git', ['rev-parse', '--verify', `${sha}^{commit}`], root).trim();
  for (const file of SOURCE_PATHS) {
    const actual = command('git', ['hash-object', '--no-filters', '--', file], root).trim();
    const expected = command('git', ['rev-parse', `${resolved}:${file}`], root).trim();
    if (actual !== expected) throw new Error(`Source mismatch for ${file}; checkout bytes differ from ${resolved}.`);
  }
  return resolved;
}

/** One row per reported finding, with a category/pocket/kind/id key. Keep duplicates. */
export function findingRows(report) {
  if (!report || typeof report !== 'object' || typeof report.checker !== 'string' || !report.worst_findings || !report.counts) throw new Error('Invalid checker report.');
  const worst = report.worst_findings;
  for (const key of Object.keys(worst)) if (!CATEGORIES.includes(key)) throw new Error(`Unknown finding category ${key}; refusing to omit it.`);
  const rows = [];
  for (const category of CATEGORIES) {
    if (!Array.isArray(worst[category])) throw new Error(`Missing finding list ${category}.`);
    for (const entry of worst[category]) {
      if (!entry || typeof entry !== 'object') throw new Error(`Malformed ${category} entry.`);
      let id, pocket = null, kind;
      if (category === 'enemy_strength_outliers') { id = entry.enemy_id; kind = 'enemy'; }
      else if (category === 'item_power_outliers') { id = entry.item_id; kind = 'item'; }
      else if (category === 'within_pocket_outliers') { id = entry.id; pocket = entry.pocket; kind = entry.kind; }
      else { id = entry.pocket; pocket = entry.pocket; kind = category === 'enemy_strength_pocket_outliers' ? 'enemy_mean' : 'item_mean'; }
      if (!validId(id) || (pocket !== null && !validId(pocket)) || !['enemy','item','enemy_mean','item_mean'].includes(kind) || (category === 'within_pocket_outliers' && !['enemy','item'].includes(kind))) throw new Error(`Malformed finding identity in ${category}.`);
      rows.push({ category, id, pocket, kind, key: [category, pocket, kind, id], entry });
    }
  }
  if (!Number.isSafeInteger(report.counts.outliers_total) || report.counts.outliers_total !== rows.length) throw new Error(`Checker total ${show(report.counts.outliers_total)} disagrees with ${rows.length} listed findings.`);
  return rows;
}

function makeGroups(rows) {
  const groups = new Map();
  const flaggedPockets = new Set(rows.filter(r => r.pocket !== null).map(r => r.pocket));
  const put = (key, title, question, row) => {
    if (!groups.has(key)) groups.set(key, { title, question, rows: [] });
    groups.get(key).rows.push(row);
  };
  for (const row of rows) {
    const e = row.entry;
    if (row.category === 'enemy_strength_outliers') {
      const tier = show(e.tier), role = show(e.role), direction = show(e.direction);
      const roleQuestion = role === 'swarm' ? 'Is weaker individual strength intentional for group pressure? Judge encounter sizes and counterplay before changing stats.' : role === 'brute' ? 'Is extra strength an intentional heavy-unit tradeoff? Check attack pacing, durability and counterplay first.' : role === 'defender' ? 'Is extra strength intentional for a defensive/blocking role? Check protection and counterplay in an encounter.' : 'Is this archetype profile intended? Compare encounter evidence against its tier before choosing a tuning change.';
      put(JSON.stringify(['enemy',tier,role,direction]), `Enemy profile: ${tier} / ${role} / ${direction}`, roleQuestion, row);
    } else if (row.category === 'item_power_outliers') {
      const placements = Array.isArray(e.placements) ? e.placements : [];
      const shared = placements.length === 1 && flaggedPockets.has(placements[0]) ? placements[0] : null;
      if (shared) put(`pocket:${shared}`, `Pocket context: ${shared}`, 'Are the pocket-level and item/entry-level flags each intentional? Review encounter composition and item progression separately; sharing a location is not evidence that one caused the other.', row);
      else {
        const question = e.peer_group_fallback === true ? 'Is the apparent gap intentional given the fallback peer comparison, particularly for unusual or one-of-a-kind items? Keep existing rarity/uniqueness rules unless separately decided; do not treat this as a tuning recommendation.' : 'Is the item power relative to its rarity/placement peers intentional? Review its equip timing, role and acquisition before deciding whether an adjustment is needed.';
        put(`item:${row.id}`, `Item decision: ${row.id}`, question, row);
      }
    } else {
      put(`pocket:${row.pocket}`, `Pocket context: ${row.pocket}`, 'Is the encounter or item distribution in this pocket intentional? Evaluate each flag separately, including roster mix and item progression; co-location does not establish causation.', row);
    }
  }
  return [...groups.values()];
}

function evidence(row) {
  const e = row.entry;
  if (row.category === 'within_pocket_outliers') return `Within-pocket ${md(e.kind)} flag; no per-finding score supplied in this list.`;
  const parts = [`direction=${md(e.direction)}`, `${row.kind.endsWith('_mean') ? 'mean' : 'score'}=${md(e.mean ?? e.score)}`, `median=${md(e.group_median)}`, `n=${md(e.group_n)}`, `modified_z=${md(e.modified_z)}`, `relative_deviation=${md(e.relative_deviation)}`, `trigger=${md(Array.isArray(e.triggered_by) ? e.triggered_by.join('+') : null)}`];
  if (e.peer_group !== undefined) parts.push(`peers=${md(e.peer_group)}`);
  if (e.peer_group_fallback !== undefined) parts.push(`fallback=${md(e.peer_group_fallback)}`);
  if (row.category === 'enemy_strength_outliers') parts.push(`world/era=${md(e.world_id)}/${md(e.era)}`, `tier=${md(e.tier)}`, `role=${md(e.role)}`);
  if (row.category === 'item_power_outliers') parts.push(`placements=${md(e.placements?.join(', ') || 'unplaced')}`, `rarity=${md(e.rarity)}`, `kind=${md(e.item_kind)}`);
  const ids = e.enemy_ids ?? e.item_ids;
  if (Array.isArray(ids)) parts.push(`context roster (not additional flags): ${ids.map(code).join(', ')}`);
  return parts.join('; ');
}

export function buildDecisionPacket(report, sha) {
  if (!SHA.test(sha)) throw new Error('Expected a full source commit SHA.');
  const rows = findingRows(report);
  const groups = makeGroups(rows);
  const counts = Object.fromEntries(CATEGORIES.map(c => [c, rows.filter(r => r.category === c).length]));
  const out = [
    '# Era balance: owner decision packet', '',
    `Source main commit (operator-selected, checker and fixture bytes matched by CLI): ${code(sha)}`,
    `Checker: ${code(report.checker)}; reported outliers: **${rows.length}**; decision questions: **${groups.length}**.`, '',
    'Read-only report. Each flag is a decision prompt, not a defect or a proposed score. Options: confirm intended, request playtest evidence, or authorize a separate tuning proposal. No tuning or rarity decision has been made. Scores, thresholds and reported verdicts below are copied from the checker. `n/a` is not zero. Special effects, actual gameplay, and encounter context require separate review.', '',
    '## Coverage', '',
    ...CATEGORIES.map(category => `- ${code(category)}: ${counts[category]}`), '',
    ...(rows.length === 0 ? ['No checker flags. This does not prove game balance.', ''] : []),
  ];
  for (const [i, group] of groups.entries()) {
    out.push(`## ${i + 1}. ${md(group.title)}`, '', `**Decision question:** ${group.question}`, '', '**Owner decision:** Pending.', '', '| Category | Finding ID | Pocket | Kind | Checker evidence |', '| --- | --- | --- | --- | --- |');
    for (const row of group.rows) {
      out.push(`| ${code(row.category)} | ${code(row.id)} | ${row.pocket === null ? 'n/a' : code(row.pocket)} | ${code(row.kind)} | ${evidence(row)} |`);
    }
    // Keep the Markdown table contiguous; append exact audit keys after it.
    out.push('', ...group.rows.map(row => `<!-- finding-key: ${JSON.stringify(row.key)} -->`), '');
  }
  out.push('## Original checker rule (verbatim)', '', '```text', String(report.rule ?? 'n/a').replace(/```/g, '` ` `'), '```', '');
  return out.join('\n') + '\n';
}

const HELP = 'Usage: node tools/era_balance_review/build_decision_packet.mjs [--main-commit <full SHA>] > decision-packet.md\nWrites Markdown to stdout; no source files are modified. Default requires a checkout on main; otherwise explicitly pass the main commit whose checker/fixture bytes match the checkout.\n';
export function main(argv = process.argv.slice(2)) {
  if (argv.length === 1 && ['--help', '-h'].includes(argv[0])) { process.stdout.write(HELP); return 0; }
  try {
    if (argv.length !== 0 && (argv.length !== 2 || argv[0] !== '--main-commit')) throw new Error(HELP.trim());
    const sha = sourceCommit(ROOT, argv[1]);
    const report = runChecker(ROOT);
    process.stdout.write(buildDecisionPacket(report, sha));
    return 0;
  } catch (error) {
    process.stderr.write(`decision packet: ${error.message}\n`);
    return 1;
  }
}

if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url) process.exitCode = main();
