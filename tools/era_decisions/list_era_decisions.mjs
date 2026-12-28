#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const REPO_ROOT = resolve(fileURLToPath(new URL("../..", import.meta.url)));

export const DEFAULT_FIXTURE_REL_PATHS = [
  "content/world-fixtures/era_layers_v0.json",
  "content/enemy-fixtures/era_enemies_v0.json",
  "content/item-fixtures/era_items_v0.json",
  "content/lore-fixtures/era_lore_v0.json",
  "content/relic-fixtures/holy_lance_v0.json",
  "content/quest-fixtures/holy_lance_rumors_v0.json",
];

export const DEFAULT_PATHS = DEFAULT_FIXTURE_REL_PATHS.map((relPath) =>
  resolve(REPO_ROOT, relPath)
);

const DECISION_STATUSES = new Set(["proposed", "undecided"]);

const IGNORED_KEYS = new Set([
  "id",
  "name",
  "display_name",
  "title",
  "label",
  "summary",
  "description",
  "text",
  "note",
  "notes",
  "lore_note",
  "special_effect",
  "rule",
]);

const RECORD_ID_KEYS = [
  ["enemy_id", "enemy"],
  ["item_id", "item"],
  ["relic_id", "relic"],
  ["rumor_id", "rumor"],
  ["entry_id", "lore_entry"],
  ["quest_id", "quest"],
  ["layer_id", "era_layer"],
  ["world_id", "world"],
  ["id", "record"],
];

function extractRecordContext(obj) {
  if (!obj || typeof obj !== "object" || Array.isArray(obj)) {
    return null;
  }
  for (const [key, type] of RECORD_ID_KEYS) {
    if (typeof obj[key] === "string" && obj[key].trim().length > 0) {
      return { record_id: obj[key], record_type: type };
    }
  }
  return null;
}

function isIgnoredKey(key) {
  const lower = key.toLowerCase();
  return IGNORED_KEYS.has(lower) || lower.endsWith("_id");
}

function normalizeStatus(value) {
  if (typeof value !== "string") return null;
  const trimmed = value.trim().toLowerCase();
  return DECISION_STATUSES.has(trimmed) ? trimmed : null;
}

/**
 * Walk a parsed fixture object and collect every field marked "proposed" or "undecided".
 * Keys strictly off status values rather than entity/boss names, and never fills in decisions.
 */
export function collectDecisionsFromData(data, fileLabel = "<memory>") {
  const decisions = [];

  function walk(node, path, nearestContext, isArrayElement) {
    if (Array.isArray(node)) {
      for (let i = 0; i < node.length; i += 1) {
        walk(node[i], `${path}[${i}]`, nearestContext, true);
      }
      return;
    }

    if (!node || typeof node !== "object") {
      return;
    }

    const ownCtx = (!nearestContext || isArrayElement) ? extractRecordContext(node) : null;
    const ctx = ownCtx ?? nearestContext;

    for (const [key, value] of Object.entries(node)) {
      const nextPath = path ? `${path}.${key}` : key;
      if (typeof value === "string") {
        if (!isIgnoredKey(key)) {
          const status = normalizeStatus(value);
          if (status) {
            decisions.push({
              file: fileLabel,
              path: nextPath,
              field: key,
              status,
              record_id: ctx ? ctx.record_id : null,
              record_type: ctx ? ctx.record_type : null,
            });
          }
        }
      } else if (value && typeof value === "object") {
        walk(value, nextPath, ctx, false);
      }
    }
  }

  walk(data, "", null, false);
  return decisions;
}

/**
 * Read a list of JSON fixture files and build a full decision inventory report.
 */
export function collectEraDecisions(filePaths = DEFAULT_PATHS, options = {}) {
  const repoRoot = options.repoRoot ? resolve(options.repoRoot) : REPO_ROOT;
  const statusFilter = options.statusFilter ? normalizeStatus(options.statusFilter) : null;

  const errors = [];
  const files = [];
  const allDecisions = [];

  for (const rawPath of filePaths) {
    const absPath = resolve(rawPath);
    const relPath = relative(repoRoot, absPath).replace(/\\/g, "/");
    const label = relPath.startsWith("..") ? absPath : relPath;

    let parsed;
    try {
      const content = readFileSync(absPath, "utf8");
      parsed = JSON.parse(content);
    } catch (err) {
      errors.push(`${label}: ${err instanceof Error ? err.message : String(err)}`);
      continue;
    }

    if (!parsed || typeof parsed !== "object") {
      errors.push(`${label}: top-level JSON value must be an object or array`);
      continue;
    }

    const found = collectDecisionsFromData(parsed, label);
    const filtered = statusFilter
      ? found.filter((entry) => entry.status === statusFilter)
      : found;

    files.push(label);
    allDecisions.push(...filtered);
  }

  const byFile = {};
  const byField = {};
  let proposed = 0;
  let undecided = 0;

  for (const label of files) {
    byFile[label] = { total: 0, proposed: 0, undecided: 0 };
  }

  for (const entry of allDecisions) {
    if (entry.status === "proposed") proposed += 1;
    if (entry.status === "undecided") undecided += 1;

    if (!byFile[entry.file]) {
      byFile[entry.file] = { total: 0, proposed: 0, undecided: 0 };
    }
    byFile[entry.file].total += 1;
    byFile[entry.file][entry.status] += 1;

    if (!byField[entry.field]) {
      byField[entry.field] = { total: 0, proposed: 0, undecided: 0 };
    }
    byField[entry.field].total += 1;
    byField[entry.field][entry.status] += 1;
  }

  return {
    files,
    errors,
    summary: {
      total: allDecisions.length,
      proposed,
      undecided,
      by_file: byFile,
      by_field: byField,
    },
    decisions: allDecisions,
  };
}

export function formatTextReport(report) {
  const lines = [];
  lines.push(
    `Era/Relic/Boss Decision Inventory: ${report.summary.total} fields ` +
      `(${report.summary.undecided} undecided, ${report.summary.proposed} proposed)`
  );
  lines.push("");
  lines.push("By file:");
  for (const [file, counts] of Object.entries(report.summary.by_file)) {
    lines.push(
      `  ${file}: ${counts.total} total (${counts.undecided} undecided, ${counts.proposed} proposed)`
    );
  }
  lines.push("");
  lines.push("By field:");
  for (const [field, counts] of Object.entries(report.summary.by_field).sort(([a], [b]) =>
    a.localeCompare(b)
  )) {
    lines.push(
      `  ${field}: ${counts.total} total (${counts.undecided} undecided, ${counts.proposed} proposed)`
    );
  }
  lines.push("");
  lines.push("Entries:");
  for (const d of report.decisions) {
    const ctx = d.record_id ? ` [${d.record_type}:${d.record_id}]` : "";
    lines.push(`  [${d.status}] ${d.file} :: ${d.path}${ctx}`);
  }
  return lines.join("\n");
}

function parseCliArgs(argv) {
  let json = false;
  let statusFilter = null;
  const positional = [];

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--json") {
      json = true;
    } else if (arg === "--status") {
      const next = argv[i + 1];
      if (!next || !DECISION_STATUSES.has(next.toLowerCase())) {
        return { error: `Invalid --status value "${next ?? ""}". Expected "proposed" or "undecided".` };
      }
      statusFilter = next.toLowerCase();
      i += 1;
    } else if (arg.startsWith("--status=")) {
      const val = arg.slice("--status=".length).toLowerCase();
      if (!DECISION_STATUSES.has(val)) {
        return { error: `Invalid --status value "${val}". Expected "proposed" or "undecided".` };
      }
      statusFilter = val;
    } else if (arg.startsWith("-")) {
      return { error: `Unknown flag: ${arg}` };
    } else {
      positional.push(arg);
    }
  }

  return { json, statusFilter, paths: positional.length > 0 ? positional : DEFAULT_PATHS };
}

function main() {
  const parsed = parseCliArgs(process.argv.slice(2));
  if (parsed.error) {
    console.error(parsed.error);
    process.exit(1);
  }

  const report = collectEraDecisions(parsed.paths, { statusFilter: parsed.statusFilter });

  if (report.errors.length > 0) {
    for (const err of report.errors) {
      console.error(`ERROR: ${err}`);
    }
    process.exit(1);
  }

  if (parsed.json) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(formatTextReport(report));
  }
}

const isEntrypoint =
  process.argv[1] && resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url));

if (isEntrypoint) {
  main();
}
