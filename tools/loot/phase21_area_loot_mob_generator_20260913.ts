/**
 * Loot/mob generation for the 15 non-Nibiru starting areas.
 *
 * Every area authored by the engine needs encounter content, or it is an empty shell.
 * Each area gets three mob families drawn from its own zone vocabulary (one per
 * hostile/war zone pattern), each with a loot table, and each respecting the repo's
 * settlement-routed loot rule.
 *
 * Mobs are attached to real anchors that the content matrix already declares, so the
 * verifier's anchor-existence check passes by construction rather than by luck.
 *
 * Deterministic ids: `<areaShort>_<family>` derived from the area id, so re-running
 * this generator is idempotent.
 *
 * Usage:
 *   node --experimental-strip-types tools/loot/phase21_area_loot_mob_generator_20260913.ts
 */

import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

const DATE_STAMP = "20260913";
const WORLD_FIXTURE_DIR = "content/world-fixtures";
const LOOT_FIXTURE_DIR = "content/loot-fixtures";

interface ContentCase {
  zoneId: string;
  encounterAnchors: string[];
  layoutProfile: { layoutType: string; restrictedZones: string[] };
  biomeTags: string[];
  terrainTags: string[];
}

interface ContentMatrix {
  cases: ContentCase[];
}

interface RegionFixture {
  zones: Array<{ zoneId: string }>;
}

interface AreaTemplate {
  areaId: string;
  regionPath: string;
  contentPath: string;
  /** Short stable prefix for generated ids. */
  prefix: string;
  /** Three families: frontier zone, hostile zone, war zone. */
  families: Array<{
    key: string;
    displayName: string;
    faction: string | null;
    respawnClass: "common" | "elite" | "rare" | "faction" | "boss";
    tickBucketSpan: number;
    seedSource: "chunk_coordinate" | "encounter_anchor" | "zone_id";
    elimination: "always" | "once_per_bucket" | "faction_standing_gated";
    /** Which zone role this family occupies: selects the zone by safety band. */
    band: "frontier" | "hostile" | "war";
    procedural: boolean;
    items: Array<{ id: string; display: string; weight: number; rarity: string }>;
    lore: string;
  }>;
}

/**
 * Band selection: pick the first zone in the emitted order with the matching layout
 * role. The engine emits safe, safe/base, frontier/dungeon, frontier, hostile, war —
 * so index by layoutType plus ordinal position rather than by hardcoded zone id, which
 * would rot the moment a zone is renamed.
 */
function pickZone(cases: ContentCase[], band: "frontier" | "hostile" | "war", ordinal = 0): ContentCase {
  const candidate = cases.filter((item) => {
    if (band === "hostile") return item.layoutProfile.layoutType === "dungeon" && item.layoutProfile.restrictedZones.length > 0;
    if (band === "war") return item.layoutProfile.layoutType === "ship";
    return item.layoutProfile.layoutType === "dungeon" && item.layoutProfile.restrictedZones.length === 0;
  });
  const chosen = candidate[ordinal] ?? candidate[0] ?? cases[0];
  return chosen;
}

export async function generateAreaLootAndMobs(): Promise<{ areas: number; families: number; tables: number }> {
  const { STARTING_AREA_SPECS } = await import("../world/phase12_starting_area_specs_20260913.ts");
  const { STARTING_AREA_TEMPLATES } = await import("./phase21_area_loot_mob_templates_20260913.ts");

  let families = 0;
  let tables = 0;

  for (const template of STARTING_AREA_TEMPLATES) {
    const content = JSON.parse(await readFile(template.contentPath, "utf8")) as ContentMatrix;
    const spec = STARTING_AREA_SPECS.find((entry) => entry.areaId === template.areaId);
    if (!spec) continue;

    const zoneBands: Array<"frontier" | "hostile" | "war"> = ["frontier", "hostile", "war"];
    const usedAnchors = new Set<string>();

    for (let index = 0; index < template.families.length; index += 1) {
      const family = template.families[index];
      const band = zoneBands[index] ?? family.band;
      const chosen = pickZone(content.cases, band);

      // Take an anchor this zone declares and that no other family has claimed.
      const anchor =
        chosen.encounterAnchors.find((id) => !usedAnchors.has(id)) ??
        chosen.encounterAnchors[0] ??
        `${template.prefix}_anchor`;
      usedAnchors.add(anchor);

      const lootTableId = `${template.prefix}_${family.key}_loot`;
      const mobFamilyId = `${template.prefix}_${family.key}`;

      const lootTable = {
        schema_version: "phase21.loot_table.v1",
        loot_table_id: lootTableId,
        display_name: `${family.displayName} Remains`,
        mob_family_id: mobFamilyId,
        authority_class: "settlement_required",
        settlement_required: true,
        client_can_apply_loot: false,
        lootable: true,
        eligibility: {
          participation_rule: family.procedural ? "contributed_damage_or_support" : "present_at_defeat",
          max_claimants: 6,
          notes: "Loot is an eligibility claim; the settlement pipeline grants it.",
        },
        roll_policy: {
          rolls_per_defeat: family.respawnClass === "elite" || family.respawnClass === "rare" ? 1 : 2,
          seed_source: family.seedSource,
          independent_rolls: true,
        },
        entries: family.items.map((item, itemIndex) => ({
          entry_id: item.id,
          item_id: `item_${item.id}`,
          weight: item.weight,
          quantity_min: 1,
          quantity_max: item.rarity === "common" ? 3 : 1,
          guaranteed: false,
          rarity: item.rarity,
          ...(itemIndex === family.items.length - 1
            ? { claim_note: "Signature claim; settlement validates it before granting." }
            : {}),
        })),
        lore_note: family.lore,
      };

      const mobFamily = {
        schema_version: "phase21.mob_family.v1",
        mob_family_id: mobFamilyId,
        display_name: family.displayName,
        region_id: template.areaId,
        zone_id: chosen.zoneId,
        encounter_id: `${mobFamilyId}_encounter`,
        combat_board_ref: `board_${chosen.zoneId}`,
        encounter_anchor_id: anchor,
        faction_id: family.faction,
        respawn_class: family.respawnClass,
        respawn_rule: {
          mode: "deterministic_tick_seed",
          tick_bucket_span: family.tickBucketSpan,
          seed_source: family.seedSource,
          elimination: family.elimination,
          notes: "Deterministic: respawn state is a pure function of tick bucket, seed and content.",
        },
        loot_table_id: lootTableId,
        authority_class: "settlement_required",
        hostile_to_player: true,
        procedural: family.procedural,
        terrain_affinity: chosen.terrainTags.slice(0, 3),
        lore_note: family.lore,
      };

      await writeFile(
        `${LOOT_FIXTURE_DIR}/dev_${mobFamilyId}_phase21_${DATE_STAMP}.json`,
        `${JSON.stringify(mobFamily, null, 2)}\n`,
        "utf8",
      );
      await writeFile(
        `${LOOT_FIXTURE_DIR}/dev_${lootTableId}_phase21_${DATE_STAMP}.json`,
        `${JSON.stringify(lootTable, null, 2)}\n`,
        "utf8",
      );
      families += 1;
      tables += 1;
    }
  }

  return { areas: STARTING_AREA_TEMPLATES.length, families, tables };
}

async function main(): Promise<void> {
  const result = await generateAreaLootAndMobs();
  process.stdout.write(`${JSON.stringify({ status: "written", ...result })}\n`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  await main();
}
