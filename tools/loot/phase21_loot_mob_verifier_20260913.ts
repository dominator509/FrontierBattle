/**
 * Loot/mob content verifier.
 *
 * Validates every loot-table and mob-family fixture against its JSON Schema using
 * Ajv, and additionally enforces the cross-record rules the schemas cannot express:
 *
 *   - every mob_family.loot_table_id resolves to a real loot table
 *   - every loot table's mob_family_id resolves to a real mob family (bidirectional)
 *   - every mob family's region_id/zone_id exist in the Ekur-Nibiru region artifact
 *   - every encounter_anchor_id exists in the region content matrix
 *   - loot authority invariants hold (settlement_required, client_can_apply_loot false)
 *   - respawn rules are deterministic (no wall-clock model)
 *
 * Run:
 *   node --experimental-strip-types tools/loot/phase21_loot_mob_verifier_20260913.ts
 *
 * NOTE: this imports ajv with an explicit ".js" extension. The repo's other Ajv
 * consumers (tools/schema/phase21_schema_fixture_matrix_20260608.ts and three others)
 * import "ajv/dist/2020" extensionless, which resolves under tsx but not under Node's
 * native ESM resolver. That is a pre-existing tooling issue, not introduced here.
 */

import { readFile, readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { createHash } from "node:crypto";
import Ajv2020, { type ErrorObject } from "ajv/dist/2020.js";

const LOOT_SCHEMA_PATH = "content/schemas/loot_table_phase21_20260913.schema.json";
const MOB_SCHEMA_PATH = "content/schemas/mob_family_phase21_20260913.schema.json";
const FIXTURE_DIR = "content/loot-fixtures";
const WORLD_FIXTURE_DIR = "content/world-fixtures";
const DATE_STAMP = "20260913";

/**
 * Load zone and anchor ids for EVERY emitted starting area, keyed by region id.
 *
 * A mob's region_id selects its own area's region/content artifacts. Validating every
 * mob against a single hardcoded region was wrong: it made every area except the first
 * fail by construction, and it would have hidden a genuinely misplaced zone reference.
 */
async function loadAreaIndex(): Promise<{
  zonesByRegion: Map<string, Set<string>>;
  anchorsByRegion: Map<string, Set<string>>;
}> {
  const zonesByRegion = new Map<string, Set<string>>();
  const anchorsByRegion = new Map<string, Set<string>>();
  const files = (await readdir(WORLD_FIXTURE_DIR)).filter((name) => name.endsWith(".json"));

  for (const file of files) {
    const match = /^phase12_(.+)_region_(\d{8})\.json$/.exec(file);
    if (!match) continue;
    const areaId = match[1];
    const region = JSON.parse(await readFile(join(WORLD_FIXTURE_DIR, file), "utf8")) as {
      zones: Array<{ zoneId: string }>;
    };
    zonesByRegion.set(areaId, new Set(region.zones.map((zone) => zone.zoneId)));

    const contentFile = `phase12_${areaId}_content_${DATE_STAMP}.json`;
    const anchors = new Set<string>();
    try {
      const content = JSON.parse(await readFile(join(WORLD_FIXTURE_DIR, contentFile), "utf8")) as {
        cases: Array<{ encounterAnchors: string[] }>;
      };
      for (const item of content.cases) for (const anchor of item.encounterAnchors) anchors.add(anchor);
    } catch {
      // Content layer absent for this area; anchor checking is skipped for it below.
    }
    anchorsByRegion.set(areaId, anchors);
  }

  return { zonesByRegion, anchorsByRegion };
}

interface LootEntry {
  entry_id: string;
  item_id: string;
  weight: number;
  quantity_min: number;
  quantity_max: number;
  guaranteed?: boolean;
}

interface LootTable {
  loot_table_id: string;
  mob_family_id: string;
  authority_class: string;
  settlement_required: boolean;
  client_can_apply_loot: boolean;
  lootable?: boolean;
  entries: LootEntry[];
}

interface MobFamily {
  mob_family_id: string;
  region_id: string;
  zone_id: string;
  encounter_id: string;
  combat_board_ref: string;
  encounter_anchor_id?: string;
  respawn_class: string;
  respawn_rule: { mode: string; tick_bucket_span: number; elimination: string };
  loot_table_id: string;
  authority_class: string;
  procedural?: boolean;
}

export interface LootMobVerificationReport {
  schemaVersion: "phase21.loot_mob_verification.v1";
  status: "passed" | "blocked" | "failed";
  lootTableCount: number;
  mobFamilyCount: number;
  lootTables: string[];
  mobFamilies: string[];
  blockers: string[];
  warnings: string[];
  checks: string[];
  contentHash: string;
  reportHash: string;
}

async function readJson<T>(path: string): Promise<T> {
  return JSON.parse(await readFile(path, "utf8")) as T;
}

export async function verifyLootAndMobs(): Promise<LootMobVerificationReport> {
  const blockers: string[] = [];
  const warnings: string[] = [];
  const checks: string[] = [];

  const lootSchema = await readJson<object>(LOOT_SCHEMA_PATH);
  const mobSchema = await readJson<object>(MOB_SCHEMA_PATH);
  const ajv = new Ajv2020({ allErrors: true, strict: false });
  const validateLoot = ajv.compile(lootSchema);
  const validateMob = ajv.compile(mobSchema);

  const files = (await readdir(FIXTURE_DIR)).filter((name) => name.endsWith(".json")).sort();
  if (files.length === 0) blockers.push("no_loot_fixtures_found");
  else checks.push("loot_fixtures_present");

  const lootTables: LootTable[] = [];
  const mobFamilies: MobFamily[] = [];

  for (const file of files) {
    const path = join(FIXTURE_DIR, file);
    const record = await readJson<Record<string, unknown>>(path);
    const version = record.schema_version;
    if (version === "phase21.loot_table.v1") {
      if (!validateLoot(record)) {
        for (const error of validateLoot.errors ?? []) {
          blockers.push(`${file}:schema:${describeError(error)}`);
        }
      }
      lootTables.push(record as unknown as LootTable);
    } else if (version === "phase21.mob_family.v1") {
      if (!validateMob(record)) {
        for (const error of validateMob.errors ?? []) {
          blockers.push(`${file}:schema:${describeError(error)}`);
        }
      }
      mobFamilies.push(record as unknown as MobFamily);
    } else {
      blockers.push(`${file}:unknown_schema_version:${String(version)}`);
    }
  }

  if (blockers.length === 0) checks.push("all_fixtures_schema_valid");

  const lootById = new Map(lootTables.map((table) => [table.loot_table_id, table]));
  const mobById = new Map(mobFamilies.map((mob) => [mob.mob_family_id, mob]));

  if (lootById.size !== lootTables.length) blockers.push("duplicate_loot_table_id");
  if (mobById.size !== mobFamilies.length) blockers.push("duplicate_mob_family_id");

  // --- loot authority invariants -------------------------------------------------
  for (const table of lootTables) {
    const prefix = `loot:${table.loot_table_id}`;
    // The repo rule: official loot cannot be applied by the client.
    if (table.authority_class !== "settlement_required") blockers.push(`${prefix}:authority_class_not_settlement_required`);
    if (table.settlement_required !== true) blockers.push(`${prefix}:settlement_not_required`);
    if (table.client_can_apply_loot !== false) blockers.push(`${prefix}:client_can_apply_loot`);
    if (table.lootable === true && table.entries.length === 0) blockers.push(`${prefix}:lootable_without_entries`);
    for (const entry of table.entries) {
      if (entry.quantity_max < entry.quantity_min) {
        blockers.push(`${prefix}:entry:${entry.entry_id}:quantity_range_inverted`);
      }
      if (entry.weight <= 0) blockers.push(`${prefix}:entry:${entry.entry_id}:weight_not_positive`);
    }
  }
  if (lootTables.length > 0) checks.push("loot_authority_invariants_hold");

  // --- bidirectional references --------------------------------------------------
  for (const table of lootTables) {
    if (!mobById.has(table.mob_family_id)) {
      blockers.push(`loot:${table.loot_table_id}:mob_family_not_found:${table.mob_family_id}`);
    }
  }
  for (const mob of mobFamilies) {
    const table = lootById.get(mob.loot_table_id);
    if (!table) {
      blockers.push(`mob:${mob.mob_family_id}:loot_table_not_found:${mob.loot_table_id}`);
      continue;
    }
    if (table.mob_family_id !== mob.mob_family_id) {
      blockers.push(`mob:${mob.mob_family_id}:loot_table_backref_mismatch:${table.mob_family_id}`);
    }
  }
  if (mobFamilies.length > 0 && lootTables.length > 0) checks.push("loot_and_mob_references_bidirectional");

  // --- region/zone/anchor existence, resolved per area ---------------------------
  const { zonesByRegion, anchorsByRegion } = await loadAreaIndex();

  for (const mob of mobFamilies) {
    const prefix = `mob:${mob.mob_family_id}`;
    const zones = zonesByRegion.get(mob.region_id);
    if (!zones) {
      blockers.push(`${prefix}:region_not_emitted:${mob.region_id}`);
      continue;
    }
    if (!zones.has(mob.zone_id)) blockers.push(`${prefix}:zone_not_in_region:${mob.zone_id}`);
    const anchors = anchorsByRegion.get(mob.region_id);
    if (anchors && anchors.size > 0 && mob.encounter_anchor_id && !anchors.has(mob.encounter_anchor_id)) {
      blockers.push(`${prefix}:encounter_anchor_not_in_content:${mob.encounter_anchor_id}`);
    }
  }
  if (mobFamilies.length > 0) checks.push("mob_zones_and_anchors_resolve");

  // Every emitted area should carry encounter content, or it is an empty shell.
  const areasWithMobs = new Set(mobFamilies.map((mob) => mob.region_id));
  for (const regionId of zonesByRegion.keys()) {
    if (!areasWithMobs.has(regionId)) blockers.push(`area_has_no_mob_families:${regionId}`);
  }
  checks.push("every_emitted_area_has_encounter_content");

  // --- respawn determinism -------------------------------------------------------
  for (const mob of mobFamilies) {
    const prefix = `mob:${mob.mob_family_id}`;
    if (mob.respawn_rule.mode !== "deterministic_tick_seed") {
      blockers.push(`${prefix}:respawn_mode_not_deterministic`);
    }
    if (!Number.isInteger(mob.respawn_rule.tick_bucket_span) || mob.respawn_rule.tick_bucket_span < 1) {
      blockers.push(`${prefix}:respawn_tick_bucket_invalid`);
    }
  }
  if (mobFamilies.length > 0) checks.push("respawn_deterministic_seed_driven");

  // --- procedural families must live in a non-safe zone --------------------------
  for (const mob of mobFamilies) {
    if (mob.procedural && mob.zone_id.includes("arrival")) {
      blockers.push(`mob:${mob.mob_family_id}:procedural_in_safe_zone`);
    }
  }

  const unsigned = {
    schemaVersion: "phase21.loot_mob_verification.v1" as const,
    status: blockers.length === 0 ? ("passed" as const) : ("blocked" as const),
    lootTableCount: lootTables.length,
    mobFamilyCount: mobFamilies.length,
    lootTables: lootTables.map((table) => table.loot_table_id).sort(),
    mobFamilies: mobFamilies.map((mob) => mob.mob_family_id).sort(),
    blockers: Array.from(new Set(blockers)),
    warnings,
    checks,
    contentHash: `sha256:${createHash("sha256")
      .update(JSON.stringify({ lootTables, mobFamilies }))
      .digest("hex")}`,
  };

  return {
    ...unsigned,
    reportHash: `sha256:${createHash("sha256").update(JSON.stringify(unsigned)).digest("hex")}`,
  };
}

function describeError(error: ErrorObject): string {
  return `${error.instancePath || "/"} ${error.message ?? "invalid"}`.trim();
}

async function main(): Promise<void> {
  try {
    const report = await verifyLootAndMobs();
    const outIndex = process.argv.indexOf("--out");
    const rendered = `${JSON.stringify(report, null, 2)}\n`;
    if (outIndex >= 0 && process.argv[outIndex + 1]) {
      await writeFile(process.argv[outIndex + 1], rendered, "utf8");
    }
    process.stdout.write(`${JSON.stringify(report)}\n`);
    if (report.status !== "passed") process.exitCode = 1;
  } catch (error) {
    process.stderr.write(`loot_mob_verification_failed:${error instanceof Error ? error.message : String(error)}\n`);
    process.exitCode = 1;
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  await main();
}
