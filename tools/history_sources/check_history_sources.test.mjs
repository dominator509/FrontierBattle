import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { auditHistorySources, FIXTURES, hostOf, loadFixtures } from "./check_history_sources.mjs";

const { test } = process.env.VITEST ? await import("vitest") : await import("node:test");

const CLI = fileURLToPath(new URL("./check_history_sources.mjs", import.meta.url));
const URL_OK = "https://example.org/page";

const synthetic = () => ({
  era_items: { items: [{ item_id: "i1", content_kind: "historical", history: { summary: "s", sources: [URL_OK] }, game_fiction: { description: "d" } }] },
  era_lore: { entries: [{ lore_id: "l1", content_kind: "historical", historical_claim: { text: "t", sources: [URL_OK] } }] },
  holy_lance: { relics: [{ relic_id: "r1", history: { summary: "s", sources: [URL_OK] }, game_fiction: { description: "d" } }] },
  rumors: { rumors: [
    { rumor_id: "u1", content_kind: "history", text: "t", source_url: URL_OK },
    { rumor_id: "u2", content_kind: "game_fiction", text: "t" },
  ] },
  side_quest: {
    fixture_id: "q1",
    content_kind: "game_fiction",
    boss: { content_kind: "game_fiction", description: "d" },
    steps: [{ step_id: "s1", content_kind: "game_fiction", objective: "o" }],
    history: { historical_claims: [], note: "n" },
  },
  spear_thief_rumors: { rumors: [{ rumor_id: "t1", content_kind: "game_fiction", text: "t" }] },
});

// Returns "rule id" strings for the findings after one change to clean data.
function findingsAfter(change) {
  const docs = synthetic();
  change(docs);
  return auditHistorySources(docs).findings.map((f) => `${f.rule} ${f.id}`);
}
const item = (d) => d.era_items.items[0];
const lore = (d) => d.era_lore.entries[0];
const relic = (d) => d.holy_lance.relics[0];
const rumor = (d) => d.rumors.rumors[0];
const fiction = (d) => d.rumors.rumors[1];

test("clean data has no findings", () => {
  assert.deepEqual(findingsAfter(() => {}), []);
});

test("host detection", () => {
  assert.equal(hostOf("https://en.wikipedia.org/wiki/Holy_Lance"), "en.wikipedia.org");
  for (const url of ["https://", "https:///lance", "https://?q=1", "https://#a", "https://:443/x", "https://user@/x", "https:lance", "/wiki/Holy_Lance", "not a url", "", 5, null]) {
    assert.equal(hostOf(url), "", String(url));
  }
});

test("flags historical entries with no HTTPS source", () => {
  assert.deepEqual(findingsAfter((d) => { delete item(d).history.sources; }), ["no_https_source i1"]);
  assert.deepEqual(findingsAfter((d) => { lore(d).historical_claim.sources = []; }), ["no_https_source l1"]);
  assert.deepEqual(findingsAfter((d) => { relic(d).history.sources = ["http://example.org/x"]; }), ["no_https_source r1"]);
  assert.deepEqual(findingsAfter((d) => { delete rumor(d).source_url; }), ["no_https_source u1"]);
  assert.deepEqual(findingsAfter((d) => { delete lore(d).historical_claim; }), ["no_https_source l1"]);
});

test("accepts sources beside the history text, and one HTTPS source among others", () => {
  assert.deepEqual(findingsAfter((d) => { Object.assign(item(d), { history: "text", sources: [URL_OK] }); }), []);
  assert.deepEqual(findingsAfter((d) => { relic(d).history.sources = ["http://example.org/x", URL_OK]; }), []);
});

test("flags source URLs with no host, wherever they are", () => {
  assert.deepEqual(findingsAfter((d) => { rumor(d).source_url = "https:///lance"; }), ["url_without_host u1", "no_https_source u1"]);
  assert.deepEqual(findingsAfter((d) => { item(d).history.sources.push("https://"); }), ["url_without_host i1"]);
});

test("flags game fiction presented as history, and unclear labels", () => {
  const flagged = (change, id) => assert.ok(findingsAfter(change).includes(`fiction_as_history ${id}`), id);
  flagged((d) => { item(d).content_kind = "game_fiction"; }, "i1");
  flagged((d) => { delete lore(d).historical_claim; lore(d).game_fiction = { text: "t" }; }, "l1");
  flagged((d) => { relic(d).game_fiction.history = { summary: "s", sources: [URL_OK] }; }, "r1");
  flagged((d) => { fiction(d).source_url = URL_OK; }, "u2");
  flagged((d) => { delete fiction(d).content_kind; }, "u2");
  flagged((d) => { rumor(d).content_kind = "legend"; }, "u1");
  flagged((d) => { item(d).era_layer_ids = ["a__future_b"]; }, "i1");
});

const quest = (d) => d.side_quest;
const claimsOf = (d) => quest(d).history.historical_claims;

test("an empty claim list is valid and not counted as historical", () => {
  const { counts, findings } = auditHistorySources(synthetic());
  assert.deepEqual(findings, []);
  assert.deepEqual(counts.side_quest, { records: 1, historical: 0 });
});

test("flags a quest claim with no HTTPS source", () => {
  const where = (change) => {
    const docs = synthetic();
    change(docs);
    return auditHistorySources(docs).findings.map((f) => `${f.rule} ${f.id} ${f.detail}`);
  };
  const missing = ["no_https_source q1 history.historical_claims.0"];
  for (const claim of ["a bare claim", { text: "t" }, { text: "t", sources: [] }, { text: "t", source_url: "http://example.org" }, null]) {
    assert.deepEqual(where((d) => claimsOf(d).push(claim)), missing, JSON.stringify(claim));
  }
  // A source beside the list does not cover a claim.
  assert.deepEqual(where((d) => { claimsOf(d).push({ text: "t" }); quest(d).history.sources = [URL_OK]; }).filter((f) => f.startsWith("no_https_source q1 history.historical_claims")), missing);
  assert.deepEqual(where((d) => { quest(d).history.historical_claims = "a claim"; }), missing);
  assert.deepEqual(where((d) => claimsOf(d).push({ text: "t", sources: [URL_OK] }, { text: "t", source_url: URL_OK })), []);
  assert.deepEqual(findingsAfter((d) => claimsOf(d).push({ text: "t", source_url: "https:///x" })), ["url_without_host q1", "no_https_source q1"]);
});

test("still checks history blocks, part labels and spear thief rumors", () => {
  assert.ok(findingsAfter((d) => { quest(d).history.summary = "s"; }).includes("no_https_source q1"));
  assert.ok(findingsAfter((d) => { quest(d).history = {}; }).includes("no_https_source q1"));
  assert.deepEqual(findingsAfter((d) => { quest(d).steps[0].content_kind = "history"; }), ["no_https_source q1"]);
  assert.deepEqual(findingsAfter((d) => { quest(d).boss.game_fiction = { historical_claims: [{ sources: [URL_OK] }] }; }), ["fiction_as_history q1"]);
  assert.deepEqual(findingsAfter((d) => { d.spear_thief_rumors.rumors[0].content_kind = "history"; }), ["no_https_source t1"]);
  assert.deepEqual(findingsAfter((d) => { d.spear_thief_rumors.rumors[0].source_url = URL_OK; }), ["fiction_as_history t1"]);
});

test("throws on a missing or empty list instead of passing", () => {
  for (const change of [(d) => { delete d.rumors; }, (d) => { d.holy_lance.relics = []; }, (d) => { d.era_lore.entries = [null]; }, (d) => { delete d.side_quest; }, (d) => { d.side_quest = {}; }, (d) => { d.spear_thief_rumors.rumors = []; }]) {
    const docs = synthetic();
    change(docs);
    assert.throws(() => auditHistorySources(docs), /expected a non-empty/);
  }
});

test("audits all six repo fixtures", () => {
  const { counts } = auditHistorySources(loadFixtures());
  assert.deepEqual(Object.keys(counts), ["era_items", "era_lore", "holy_lance", "rumors", "side_quest", "spear_thief_rumors"]);
  for (const c of Object.values(counts)) assert.ok(c.records > 0);
  for (const name of ["era_items", "era_lore", "holy_lance", "rumors"]) assert.ok(counts[name].historical > 0, name);
});

// Findings in the real content are the audit's output, not a test failure.
test("command reports, exits by finding count, and leaves fixtures unchanged", () => {
  const read = () => FIXTURES.map(({ path }) => readFileSync(path, "utf8"));
  const before = read();
  const json = spawnSync(process.execPath, [CLI, "--json"], { encoding: "utf8" });
  assert.equal(json.status, JSON.parse(json.stdout).findings.length === 0 ? 0 : 1, json.stderr);
  const text = spawnSync(process.execPath, [CLI], { encoding: "utf8" });
  assert.equal(text.status, json.status);
  assert.match(text.stdout, /Total findings: \d+/);
  assert.equal(spawnSync(process.execPath, [CLI, "--bogus"]).status, 2);
  assert.deepEqual(read(), before);
});
