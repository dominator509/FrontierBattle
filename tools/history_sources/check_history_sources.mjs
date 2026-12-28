#!/usr/bin/env node
// Offline, read-only audit of how historical claims cite their sources.
// It checks structure only: it fetches nothing and does not judge any claim.
//
// Usage: node tools/history_sources/check_history_sources.mjs [--json]
// Exit 0: no findings. Exit 1: findings. Exit 2: a fixture cannot be audited.
import { readFileSync, realpathSync } from "node:fs";
import { fileURLToPath } from "node:url";

const fixture = (path) => fileURLToPath(new URL(`../../content/${path}`, import.meta.url));

export const FIXTURES = Object.freeze([
  { name: "era_items", path: fixture("item-fixtures/era_items_v0.json"), list: "items", id: "item_id", labelled: true },
  { name: "era_lore", path: fixture("lore-fixtures/era_lore_v0.json"), list: "entries", id: "lore_id", labelled: true },
  // Relics carry no content_kind: history and game_fiction are separate blocks.
  { name: "holy_lance", path: fixture("relic-fixtures/holy_lance_v0.json"), list: "relics", id: "relic_id", labelled: false },
  { name: "rumors", path: fixture("quest-fixtures/holy_lance_rumors_v0.json"), list: "rumors", id: "rumor_id", labelled: true },
]);

export const RULES = Object.freeze({
  no_https_source: "historical entry with no HTTPS source",
  url_without_host: "source URL with no host",
  fiction_as_history: "labels present game fiction as history, or do not say which it is",
});

const HISTORY_LABELS = ["history", "historical"];
const HISTORY_KEYS = ["history", "historical_claim"];
const SOURCE_KEYS = ["sources", "source_url"];

const isObject = (value) => value !== null && typeof value === "object" && !Array.isArray(value);

// The text between "scheme://" and the path, minus any user info and port.
// new URL() is not enough: it reads "https:///page" as host "page".
export function hostOf(url) {
  if (typeof url !== "string") return "";
  const authority = /^[a-z][a-z0-9+.-]*:\/\/([^/?#\\]*)/i.exec(url)?.[1] ?? "";
  if (authority === "" || /\s/.test(authority)) return "";
  try {
    return new URL(url).hostname;
  } catch {
    return "";
  }
}

const isHttps = (url) => hostOf(url) !== "" && /^https:\/\//i.test(url);

// Every object nested in a record, including the record, with its key path.
function* objects(node, path = []) {
  if (Array.isArray(node)) {
    for (const [i, child] of node.entries()) yield* objects(child, [...path, String(i)]);
  } else if (isObject(node)) {
    yield [node, path];
    for (const [key, child] of Object.entries(node)) yield* objects(child, [...path, key]);
  }
}

function sourcesOf(node) {
  return SOURCE_KEYS.filter((key) => node?.[key] !== undefined && node[key] !== null).flatMap((key) =>
    (Array.isArray(node[key]) ? node[key] : [node[key]]).map((url) => ({ key, url })),
  );
}

function auditRecord(record, labelled, add) {
  const label = record.content_kind;
  const isHistory = HISTORY_LABELS.includes(label);
  const isFiction = label === "game_fiction";
  const blocks = [];

  for (const [node, path] of objects(record)) {
    for (const { key, url } of sourcesOf(node)) {
      if (hostOf(url) === "") add("url_without_host", `${[...path, key].join(".")}: ${JSON.stringify(url)}`);
    }
    for (const key of HISTORY_KEYS) {
      if (node[key] === undefined || node[key] === null) continue;
      blocks.push({ key, block: node[key], parent: node, path: [...path, key] });
    }
  }

  for (const { block, parent, path } of blocks) {
    // Sources may sit inside the block or beside it.
    const sources = [...sourcesOf(block), ...sourcesOf(parent)];
    if (!sources.some(({ url }) => isHttps(url))) add("no_https_source", path.join("."));
    if (path.includes("game_fiction")) add("fiction_as_history", `${path.join(".")} sits inside game_fiction`);
  }

  if (isHistory && blocks.length === 0) {
    // A rumor states its claim in "text" and cites it on the record itself.
    const citesItself = typeof record.text === "string";
    if (!sourcesOf(record).some(({ url }) => isHttps(url))) add("no_https_source", "record");
    if (!citesItself && record.game_fiction !== undefined) {
      add("fiction_as_history", `labelled ${label} but its only text is game_fiction`);
    }
  }

  if (!labelled) return;
  if (!isHistory && !isFiction) {
    add("fiction_as_history", `content_kind is ${JSON.stringify(label) ?? "missing"}`);
  }
  if (isFiction) {
    for (const { path } of blocks) add("fiction_as_history", `labelled game_fiction but has ${path.join(".")}`);
    if (sourcesOf(record).length > 0) add("fiction_as_history", "labelled game_fiction but cites a source");
  }
  const layers = Array.isArray(record.era_layer_ids) ? record.era_layer_ids : [];
  if (isHistory && layers.length > 0 && layers.every((id) => String(id).includes("__future_"))) {
    add("fiction_as_history", `labelled ${label} but placed only in future era layers`);
  }
}

// documents: { era_items, era_lore, holy_lance, rumors } as parsed JSON.
export function auditHistorySources(documents) {
  const findings = [];
  const counts = {};
  for (const { name, list, id, labelled } of FIXTURES) {
    const records = documents[name]?.[list];
    if (!Array.isArray(records) || records.length === 0 || !records.every(isObject)) {
      throw new Error(`${name}: expected a non-empty "${list}" array of objects`);
    }
    let historical = 0;
    for (const [i, record] of records.entries()) {
      if (HISTORY_LABELS.includes(record.content_kind) || HISTORY_KEYS.some((key) => record[key] != null)) historical += 1;
      auditRecord(record, labelled, (rule, detail) =>
        findings.push({ rule, fixture: name, id: record[id] ?? `#${i}`, detail }),
      );
    }
    counts[name] = { records: records.length, historical };
  }
  return { counts, findings };
}

export function formatAudit({ counts, findings }) {
  return [
    "History source audit (structure only, offline)",
    "",
    ...Object.entries(counts).map(
      ([name, c]) =>
        `${name}: ${c.records} records, ${c.historical} historical, ${findings.filter((f) => f.fixture === name).length} findings`,
    ),
    "",
    ...Object.entries(RULES).flatMap(([rule, title]) => {
      const hits = findings.filter((f) => f.rule === rule);
      return [`${title}: ${hits.length}`, ...hits.map((f) => `  ${f.fixture} ${f.id}: ${f.detail}`)];
    }),
    "",
    `Total findings: ${findings.length}`,
  ].join("\n");
}

export function loadFixtures() {
  return Object.fromEntries(FIXTURES.map(({ name, path }) => [name, JSON.parse(readFileSync(path, "utf8"))]));
}

function main(args) {
  if (args.some((arg) => arg !== "--json")) {
    console.error("usage: node tools/history_sources/check_history_sources.mjs [--json]");
    return 2;
  }
  try {
    const report = auditHistorySources(loadFixtures());
    console.log(args.includes("--json") ? JSON.stringify(report, null, 2) : formatAudit(report));
    return report.findings.length === 0 ? 0 : 1;
  } catch (error) {
    console.error(`history_sources FAILED: ${error.message}`);
    return 2;
  }
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = main(process.argv.slice(2));
}
