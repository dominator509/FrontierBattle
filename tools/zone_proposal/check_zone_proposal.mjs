#!/usr/bin/env node
// Read-only, offline validator for ONE zone proposal written from
// docs/contributing/world-zone-template.md.
// Usage: node tools/zone_proposal/check_zone_proposal.mjs <proposal.md>
// Exit 0 valid, 1 proposal errors, 2 bad arguments or unreadable input.
// It checks structure only. It fetches nothing and does not judge the writing.
import { readFileSync, realpathSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { hostOf } from "../history_sources/check_history_sources.mjs";

const content = (path) => new URL(`../../content/${path}`, import.meta.url);

const FIELDS = ["World ID", "Layer ID", "Era", "Status"];
const SECTIONS = ["Description", "Landmarks", "Enemies", "Items or rewards", "Lore", "Review questions"];
const COUNTS = { Landmarks: [3, 5], Enemies: [2, 2], "Items or rewards": [1, 2] };
const STATUS = "Proposed; not approved canon";
const FICTION = "Game fiction";
const HISTORY = "Real history or tradition";
const SOURCES = "Sources";
const NONE = /^["“]?none(\s*[—–-]\s*entirely fictional)?\.?["”]?\.?$/i;
// A bracketed run that is not a Markdown link is left-over template text.
const PLACEHOLDER = /\[[^\]\n]*\](?![([:])/g;
// Guide step 5: no token, minting, chain or settlement proposals. A bare "chain"
// is left alone, so physical chains and chain mail pass. Letter lookarounds
// (not \b) also catch these words inside link paths and snake_case IDs.
const PROHIBITED = new RegExp(
  "(?<![a-z])(?:" +
    [
      "nfts?",
      "non[\\s\\p{Pd}_]*fungibles?",
      "tokeni[sz](?:e|es|ed|ing|ation)",
      "minting",
      "minted",
      "mintable",
      // "mint" alone is also a herb, so only the verb form before an object.
      "mints?(?=\\s+(?:a|an|the|new|your|their|its|this|these|each|one)(?![a-z]))",
      "block[\\s\\p{Pd}_]*chains?",
      "(?:on|off)[\\p{Pd}_]*chain",
      "smart[\\s\\p{Pd}_]*contracts?",
      "crypto(?:currenc(?:y|ies)|assets?|coins?)?",
    ].join("|") +
    ")(?![a-z])",
  "giu",
);
// "Settlement" alone can be a village, so only the chain or payment sense is
// rejected: a chain or payment word right beside it.
const GAP = "[\\s\\p{Pd}_]+";
const SETTLEMENT = new RegExp(
  "(?<![a-z])(?:" +
    "(?:(?:on|off)[\\p{Pd}_]?chain|block[\\s\\p{Pd}_]?chain|(?<!(?:island|mountain)[\\s\\p{Pd}_])chain|" +
    "tokens?|nfts?|crypto(?:currency)?|payments?|wallets?|transactions?|ledger|financial|currency|assets?|canonical)" +
    `${GAP}settlements?` +
    "|" +
    `settlements?${GAP}(?:(?:on|off)[\\s\\p{Pd}_]?(?:(?:the|a)${GAP})?(?:block[\\s\\p{Pd}_]?)?chain` +
    `|of${GAP}(?:(?:the|a|all|these)${GAP})?(?:payments?|tokens?|nfts?|transactions?|trades|funds|assets|debts)` +
    "|layer|authority|contracts?|fees?|currency|transactions?)" +
    ")(?![a-z])",
  "giu",
);
// A "token" can be a clay token or a token of thanks, so only the crypto and
// economy uses are rejected. Unclear uses are left to the human reviewer.
const TOKEN = new RegExp(
  "(?<![a-z])(?:" +
    `(?:crypto(?:currency)?|block[\\s\\p{Pd}_]?chain|nfts?|governance|utility|reward|erc(?:[\\p{Pd}_ ]?\\d+)?)${GAP}tokens?` +
    "|" +
    `tokens?${GAP}(?:sales?|supply|supplies|econom(?:y|ies)|contracts?|holders?|airdrops?|gating|gated)` +
    "|" +
    `mint(?:s|ed|ing)?${GAP}(?:(?:a|an|the|new|your|their|its|this|these|each|one)${GAP}){0,2}tokens?` +
    ")(?![a-z])",
  "giu",
);
const URLS = /\bhttps?:[^\s)>\]"”]*/gi;

export function loadCatalog() {
  const read = (path) => JSON.parse(readFileSync(content(path), "utf8"));
  const layers = read("world-fixtures/era_layers_v0.json");
  const items = read("item-fixtures/era_items_v0.json");
  return {
    worldIds: layers.worlds.map((w) => w.world_id),
    layers: layers.layers.map(({ layer_id, world_id, era_direction }) => ({ layer_id, world_id, era_direction })),
    // Names a repeatable reward must not reuse.
    uniqueNames: items.items.filter((i) => i.one_of_a_kind === true).flatMap((i) => [i.item_id, i.name, i.display_name]).filter(Boolean),
  };
}

function outline(markdown) {
  const titles = [];
  const head = [];
  const sections = [];
  let current = null;
  const lines = markdown.replace(/^\uFEFF/, "").replace(/<!--[\s\S]*?-->/g, "").split(/\r?\n/);
  for (const line of lines) {
    const h1 = /^#\s+(.*)$/.exec(line);
    const h2 = /^##\s+(.*)$/.exec(line);
    if (h1) titles.push(h1[1].trim());
    else if (h2) {
      current = { name: h2[1].replace(/\s*\([^)]*\)\s*$/, "").trim(), lines: [] };
      sections.push(current);
    } else (current ? current.lines : head).push(line);
  }
  return { titles, head, sections };
}

// Top-level list items, with indented lines joined to the item above.
function bullets(lines) {
  const found = [];
  let open = false;
  for (const line of lines) {
    const item = /^(?:[-*+]|\d+\.)\s+(.*)$/.exec(line);
    if (item) {
      found.push(item[1].trim());
      open = true;
    } else if (open && /^\s+\S/.test(line)) found[found.length - 1] += ` ${line.trim()}`;
    else open = false;
  }
  return found;
}

function loreParts(lines) {
  const parts = [];
  let loose = "";
  for (const line of lines) {
    const label = /^\s*\*\*([^*]+?):\*\*(.*)$/.exec(line);
    if (label) parts.push({ label: label[1].replace(/\s*\(optional\)$/i, "").trim(), text: label[2].trim() });
    else if (parts.length > 0) parts.at(-1).text = `${parts.at(-1).text}\n${line}`.trim();
    else loose += line.trim();
  }
  return { parts, loose };
}

export function checkZoneProposal(markdown, catalog) {
  const errors = [];
  const fail = (where, message) => errors.push(`${where}: ${message}`);
  const { titles, head, sections } = outline(String(markdown));

  // The raw text, so comments and links are covered too.
  const banned = new Set(
    [PROHIBITED, SETTLEMENT, TOKEN]
      .flatMap((rule) => String(markdown).match(rule) ?? [])
      .map((w) => w.toLowerCase().replace(/\s+/g, " ")),
  );
  for (const word of banned) fail("prohibited", `guide step 5 rules out "${word}"`);

  if (titles.length !== 1 || titles[0] === "") fail("title", `expected one "# zone name" heading for one zone, found ${titles.length}`);
  for (const found of String(markdown).replace(/<!--[\s\S]*?-->/g, "").match(PLACEHOLDER) ?? []) {
    fail("placeholder", `template text left in: ${found}`);
  }

  const fields = {};
  for (const name of FIELDS) {
    const values = head.flatMap((line) => {
      const match = new RegExp(`^\\s*[-*+]\\s+\\*\\*${name}:\\*\\*(.*)$`).exec(line);
      return match ? [match[1].trim().replace(/^`(.*)`$/, "$1")] : [];
    });
    if (values.length !== 1 || values[0] === "") fail(name, `required exactly once, found ${values.filter(Boolean).length}`);
    else fields[name] = values[0];
  }
  const { "World ID": world, "Layer ID": layerId, Era: era, Status: status } = fields;
  if (world !== undefined && !catalog.worldIds.includes(world)) fail("World ID", `unknown world ${JSON.stringify(world)}`);
  const layer = catalog.layers.find((l) => l.layer_id === layerId);
  if (layerId !== undefined && !layer) fail("Layer ID", `unknown layer ${JSON.stringify(layerId)}`);
  if (layer && world !== undefined && layer.world_id !== world) fail("Layer ID", `belongs to ${layer.world_id}, not ${world}`);
  if (era !== undefined && !["past", "future"].includes(era.toLowerCase())) fail("Era", 'must be "past" or "future"');
  else if (era !== undefined && layer && era.toLowerCase() !== layer.era_direction) fail("Era", `layer is ${layer.era_direction}`);
  if (status !== undefined && status.replace(/\.$/, "") !== STATUS) fail("Status", `must be "${STATUS}"`);
  const others = new Set(String(markdown).match(/\b[a-z0-9_]+?__(?:past|future)_[a-z0-9_]+\b/g) ?? []);
  others.delete(layerId);
  if (others.size > 0) fail("Layer ID", `one zone, one era, but also names ${[...others].join(", ")}`);

  for (const { name } of sections) if (!SECTIONS.includes(name)) fail("sections", `unexpected "## ${name}"`);
  const body = {};
  for (const name of SECTIONS) {
    const matches = sections.filter((s) => s.name === name);
    if (matches.length !== 1) fail(name, `section required exactly once, found ${matches.length}`);
    else if (matches[0].lines.join("").trim() === "") fail(name, "section is empty");
    else body[name] = matches[0].lines;
  }

  if (body.Description) {
    const sentences = body.Description.join(" ").split(/[.!?]+(?=\s|$)/).filter((s) => s.trim() !== "");
    if (sentences.length < 2 || sentences.length > 4) fail("Description", `needs 2 to 4 sentences, found ${sentences.length}`);
  }
  for (const [name, [min, max]] of Object.entries(COUNTS)) {
    if (!body[name]) continue;
    const entries = bullets(body[name]);
    if (entries.length < min || entries.length > max) {
      fail(name, `needs ${min === max ? min : `${min} to ${max}`} list items, found ${entries.length}`);
    }
    for (const [i, entry] of entries.entries()) {
      const where = `${name} ${i + 1}`;
      if (!/^\S.*?\s+[—–-]\s+\S/.test(entry)) fail(where, 'expected "name — details"');
      if (name !== "Items or rewards") continue;
      const flag = (label) => [...entry.matchAll(new RegExp(`\\b${label}:\\s*\\**\\s*([a-z]+)`, "gi"))].map((m) => m[1].toLowerCase());
      if (flag("repeatable").join() !== "yes") fail(where, 'must state "repeatable: yes" once');
      if (flag("one-of-a-kind").join() !== "no") fail(where, 'must state "one-of-a-kind: no" once');
      for (const unique of catalog.uniqueNames) {
        if (entry.toLowerCase().includes(unique.toLowerCase())) fail(where, `names the one-of-a-kind item ${unique}`);
      }
    }
  }

  if (body.Lore) {
    const { parts, loose } = loreParts(body.Lore);
    if (loose !== "") fail("Lore", "text outside a label: every line must be game fiction, history or sources");
    for (const { label } of parts) if (![FICTION, HISTORY, SOURCES].includes(label)) fail("Lore", `unexpected label "${label}"`);
    const only = (label, required) => {
      const found = parts.filter((p) => p.label === label);
      if (found.length > 1 || (required && found.length === 0)) fail("Lore", `"${label}" required ${required ? "exactly" : "at most"} once`);
      return found[0]?.text.trim();
    };
    const fiction = only(FICTION, true);
    const history = only(HISTORY, false);
    const sources = only(SOURCES, true);
    if (fiction === "") fail(FICTION, "is empty");
    if (fiction?.match(URLS)) fail(FICTION, "cites a link; keep sourced history apart from fiction");
    if (history === "") fail(HISTORY, 'is empty; write "None" or leave the label out');
    if (sources === "") fail(SOURCES, "is empty");
    const links = sources?.match(URLS) ?? [];
    const claims = history !== undefined && history !== "" && !NONE.test(history);
    if (claims && links.length === 0) fail(SOURCES, "real history or tradition needs an HTTPS link");
    if (history?.match(URLS) && links.length === 0) fail(SOURCES, "put the link under Sources");
    if (sources && links.length === 0 && !NONE.test(sources)) fail(SOURCES, 'give an HTTPS link or "None — entirely fictional"');
  }
  for (const url of String(markdown).match(URLS) ?? []) {
    if (!/^https:\/\//i.test(url) || hostOf(url) === "") fail("link", `must be HTTPS with a host: ${url}`);
  }

  return { ok: errors.length === 0, errors };
}

function main(args) {
  if (args.length !== 1 || args[0].startsWith("-")) {
    console.error("usage: node tools/zone_proposal/check_zone_proposal.mjs <proposal.md>");
    return 2;
  }
  try {
    const result = checkZoneProposal(readFileSync(args[0], "utf8"), loadCatalog());
    console.log(JSON.stringify(result, null, 2));
    return result.ok ? 0 : 1;
  } catch (error) {
    console.error(`zone proposal check: ${error.message}`);
    return 2;
  }
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = main(process.argv.slice(2));
}
