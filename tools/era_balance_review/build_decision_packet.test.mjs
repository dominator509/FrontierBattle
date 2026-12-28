const { test } = process.env.VITEST ? await import('vitest') : await import('node:test');
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { buildDecisionPacket, findingRows, runChecker, sourceCommit, ROOT } from './build_decision_packet.mjs';

const SHA = 'a'.repeat(40);
const readKeys = packet => [...packet.matchAll(/^<!-- finding-key: (.+) -->$/gm)].map(x => JSON.parse(x[1]));
const sortKeys = keys => keys.map(JSON.stringify).sort();
function expectedKeys(report) {
  const w = report.worst_findings;
  return [
    ...w.enemy_strength_outliers.map(e => ['enemy_strength_outliers',null,'enemy',e.enemy_id]),
    ...w.item_power_outliers.map(i => ['item_power_outliers',null,'item',i.item_id]),
    ...w.enemy_strength_pocket_outliers.map(p => ['enemy_strength_pocket_outliers',p.pocket,'enemy_mean',p.pocket]),
    ...w.item_power_pocket_outliers.map(p => ['item_power_pocket_outliers',p.pocket,'item_mean',p.pocket]),
    ...w.within_pocket_outliers.map(x => ['within_pocket_outliers',x.pocket,x.kind,x.id]),
  ];
}
function sample() {
  const flag = { direction:'high', score:42, group_median:25, group_n:5, modified_z:null, relative_deviation:0.68, triggered_by:['iqr_fence'] };
  return { checker:'example', rule:'example rule', counts:{outliers_total:6}, worst_findings:{
    enemy_strength_outliers:[{...flag, enemy_id:'brute_a', tier:'standard', role:'brute'},{...flag, enemy_id:'brute_a', tier:'standard', role:'brute'}],
    item_power_outliers:[{...flag,item_id:'armor_x',placements:['world/future'],peer_group_fallback:false}],
    enemy_strength_pocket_outliers:[{...flag,pocket:'world/future',mean:64,enemy_ids:['brute_a']}],
    item_power_pocket_outliers:[{...flag,pocket:'world/future',mean:50,item_ids:['armor_x']}],
    within_pocket_outliers:[{pocket:'world/future',kind:'enemy',id:'brute_a'}],
  }};
}

test('actual checker JSON and generated packet preserve exact finding multiset', () => {
  const raw = JSON.parse(execFileSync(process.execPath, ['tools/era_balance/check_era_balance.mjs','--json'], {cwd:ROOT,encoding:'utf8',maxBuffer:16*1024*1024}));
  const report = runChecker();
  assert.deepEqual(report,raw);
  const packet = buildDecisionPacket(report,SHA);
  assert.deepEqual(sortKeys(readKeys(packet)),sortKeys(expectedKeys(raw)));
  assert.equal(readKeys(packet).length,raw.counts.outliers_total);
  assert.equal((packet.match(/^\| `(?:enemy_strength_outliers|item_power_outliers|enemy_strength_pocket_outliers|item_power_pocket_outliers|within_pocket_outliers)` \|/gm)??[]).length,raw.counts.outliers_total);
});

test('all categories, repeated ID and pocket/kind collisions remain distinct', () => {
  const report = sample(), packet = buildDecisionPacket(report,SHA);
  assert.deepEqual(sortKeys(readKeys(packet)),sortKeys(expectedKeys(report)));
  assert.equal(findingRows(report).length,6);
  assert.equal(readKeys(packet).filter(k=>k[0]==='enemy_strength_outliers'&&k[3]==='brute_a').length,2);
  assert.match(packet,/decision questions: \*\*2\*\*/);
  assert.match(packet,/score=42; median=25; n=5; modified_z=n\/a; relative_deviation=0.68/);
  assert.match(packet,/mean=64/);
  assert.match(packet,/co-location|sharing a location is not evidence/);
  assert.match(packet,/Owner decision:\*\* Pending/);
});

test('fallback unique peer group is explicitly a question, not a tuning decision', () => {
  const r = sample();
  r.worst_findings.item_power_outliers.push({item_id:'unique_item',placements:[],peer_group_fallback:true,peer_group:'all rarities fallback',rarity:'unique',direction:'high',score:95,group_median:56,group_n:5}); r.counts.outliers_total++;
  const p = buildDecisionPacket(r,SHA);
  assert.match(p,/fallback peer comparison/); assert.match(p,/fallback=true/); assert.match(p,/Keep existing rarity\/uniqueness rules/);
  assert.deepEqual(sortKeys(readKeys(p)),sortKeys(expectedKeys(r)));
});

test('zero flags emits coverage and does not imply proved balance', () => {
  const r=sample();for(const k of Object.keys(r.worst_findings)) r.worst_findings[k]=[]; r.counts.outliers_total=0;
  const p=buildDecisionPacket(r,SHA); assert.deepEqual(readKeys(p),[]);assert.match(p,/No checker flags. This does not prove game balance/);
});

test('unexpected categories, inconsistent counts and malformed identity fail closed', () => {
  const r=sample();r.worst_findings.future_flags=[];assert.throws(()=>findingRows(r),/Unknown finding category/);
  const a=sample();a.counts.outliers_total=5;assert.throws(()=>findingRows(a),/disagrees/);
  const b=sample();delete b.worst_findings.within_pocket_outliers;assert.throws(()=>findingRows(b),/Missing finding list/);
  const c=sample();c.worst_findings.enemy_strength_outliers[0].enemy_id='';assert.throws(()=>findingRows(c),/Malformed finding identity/);
  assert.throws(()=>buildDecisionPacket(sample(),'not-a-sha'),/full source commit/);
});

test('source commit verifies actual bytes and fails on changed source without touching repo fixtures', () => {
  const dir=mkdtempSync(path.join(tmpdir(),'era-packet-source-'));
  const git=(...args)=>execFileSync('git',args,{cwd:dir,encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim();
  try {
    git('init','-b','main');
    const files=['tools/era_balance/check_era_balance.mjs','content/enemy-fixtures/era_enemies_v0.json','content/item-fixtures/era_items_v0.json'];
    for(const file of files){mkdirSync(path.dirname(path.join(dir,file)),{recursive:true});writeFileSync(path.join(dir,file),'{}\n');}
    git('add',...files);git('-c','user.name=Test','-c','user.email=test@example.invalid','commit','-m','synthetic source');
    const sha=git('rev-parse','HEAD');assert.equal(sourceCommit(dir),sha);assert.equal(sourceCommit(dir,sha),sha);
    writeFileSync(path.join(dir,files[1]),'{"changed":true}\n');assert.throws(()=>sourceCommit(dir,sha),/Source mismatch/);
  } finally {rmSync(dir,{recursive:true,force:true});}
});

test('CLI produces same keys using explicit checkout source and rejects bad SHA', () => {
  const sha=execFileSync('git',['rev-parse','HEAD'],{cwd:ROOT,encoding:'utf8'}).trim();
  const args=['tools/era_balance_review/build_decision_packet.mjs','--main-commit'];
  const ok=spawnSync(process.execPath,[...args,sha],{cwd:ROOT,encoding:'utf8',maxBuffer:16*1024*1024});
  assert.equal(ok.status,0,ok.stderr);assert.match(ok.stdout,new RegExp(sha));assert.deepEqual(sortKeys(readKeys(ok.stdout)),sortKeys(expectedKeys(runChecker())));
  const bad=spawnSync(process.execPath,[...args,'bad'],{cwd:ROOT,encoding:'utf8'});assert.equal(bad.status,1);assert.match(bad.stderr,/full 40-character/);
});
