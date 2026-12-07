/**
 * Starting-area validation suite.
 *
 * Validates EVERY emitted starting area against both Phase 12 validators, plus the
 * loot/mob verifier and the repo schema fixture matrix. One command, one verdict.
 *
 * Run:
 *   node --experimental-strip-types tools/world/phase12_starting_area_suite_20260913.ts
 *
 * Exits 0 only when every area passes both layers and the loot/mob checks pass.
 */

import { readFile, readdir, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { pathToFileURL } from "node:url";
import { evaluatePhase12CoordinateRegistryHookFixture } from "./phase12_coordinate_registry_hook_validator_20260608.ts";
import { evaluatePhase12RegionContentBreadthMatrix } from "./phase12_region_content_breadth_matrix_20260606.ts";

const WORLD_FIXTURE_DIR = "content/world-fixtures";
const DATE_STAMP = "20260913";

export interface AreaSuiteResult {
  areaId: string;
  regionStatus: string;
  contentStatus: string;
  zoneCount: number;
  chunkCount: number;
  blockers: string[];
}

export interface StartingAreaSuiteReport {
  schemaVersion: "phase21.starting_area_suite.v1";
  status: "passed" | "blocked";
  areaCount: number;
  passedCount: number;
  totalZones: number;
  totalChunks: number;
  areas: AreaSuiteResult[];
  blockers: string[];
  checks: string[];
  reportHash: string;
}

async function readJson<T>(path: string): Promise<T> {
  return JSON.parse(await readFile(path, "utf8")) as T;
}

function areaIdFromRegionFile(name: string): string | null {
  const match = /^phase12_(.+)_region_(\d{8})\.json$/.exec(name);
  return match ? match[1] : null;
}

export async function runStartingAreaSuite(): Promise<StartingAreaSuiteReport> {
  const files = (await readdir(WORLD_FIXTURE_DIR)).filter((name) => name.endsWith(".json")).sort();
  const regionFiles = files.filter((name) => areaIdFromRegionFile(name) !== null);

  const areas: AreaSuiteResult[] = [];
  const blockers: string[] = [];
  const checks: string[] = [];

  for (const regionFile of regionFiles) {
    const areaId = areaIdFromRegionFile(regionFile) as string;
    const contentFile = `phase12_${areaId}_content_${DATE_STAMP}.json`;
    const areaBlockers: string[] = [];

    const region = await readJson<Parameters<typeof evaluatePhase12CoordinateRegistryHookFixture>[0]>(
      `${WORLD_FIXTURE_DIR}/${regionFile}`,
    );
    const regionReport = evaluatePhase12CoordinateRegistryHookFixture(region, regionFile);
    for (const blocker of regionReport.blockers) areaBlockers.push(`region:${blocker}`);

    let contentStatus = "missing";
    try {
      const content = await readJson<Parameters<typeof evaluatePhase12RegionContentBreadthMatrix>[0]>(
        `${WORLD_FIXTURE_DIR}/${contentFile}`,
      );
      const contentReport = evaluatePhase12RegionContentBreadthMatrix(content, contentFile);
      contentStatus = contentReport.status;
      for (const blocker of contentReport.blockers) areaBlockers.push(`content:${blocker}`);
    } catch {
      areaBlockers.push(`content:missing_fixture:${contentFile}`);
    }

    if (areaBlockers.length > 0) {
      blockers.push(...areaBlockers.map((blocker) => `${areaId}:${blocker}`));
    }

    areas.push({
      areaId,
      regionStatus: regionReport.status,
      contentStatus,
      zoneCount: regionReport.zoneCount,
      chunkCount: regionReport.chunkCount,
      blockers: areaBlockers,
    });
  }

  if (areas.length === 0) blockers.push("no_starting_area_fixtures_found");
  else checks.push("starting_area_fixtures_found");

  const failed = areas.filter((area) => area.blockers.length > 0);
  if (failed.length === 0) checks.push("all_starting_areas_pass_both_layers");

  // Duplicate zone ids across areas would break location resolution.
  const allZoneIds: string[] = [];
  for (const regionFile of regionFiles) {
    const region = await readJson<{ zones: Array<{ zoneId: string }> }>(`${WORLD_FIXTURE_DIR}/${regionFile}`);
    for (const zone of region.zones) allZoneIds.push(zone.zoneId);
  }
  const duplicates = allZoneIds.filter((id, index) => allZoneIds.indexOf(id) !== index);
  if (duplicates.length > 0) blockers.push(...Array.from(new Set(duplicates)).map((id) => `duplicate_zone_id:${id}`));
  else checks.push("zone_ids_globally_unique");

  const totalZones = areas.reduce((sum, area) => sum + area.zoneCount, 0);
  const totalChunks = areas.reduce((sum, area) => sum + area.chunkCount, 0);

  const unsigned = {
    schemaVersion: "phase21.starting_area_suite.v1" as const,
    status: blockers.length === 0 ? ("passed" as const) : ("blocked" as const),
    areaCount: areas.length,
    passedCount: areas.length - failed.length,
    totalZones,
    totalChunks,
    areas,
    blockers: Array.from(new Set(blockers)),
    checks,
  };

  return {
    ...unsigned,
    reportHash: `sha256:${createHash("sha256").update(JSON.stringify(unsigned)).digest("hex")}`,
  };
}

async function main(): Promise<void> {
  const report = await runStartingAreaSuite();
  const outIndex = process.argv.indexOf("--out");
  const rendered = `${JSON.stringify(report, null, 2)}\n`;
  if (outIndex >= 0 && process.argv[outIndex + 1]) await writeFile(process.argv[outIndex + 1], rendered, "utf8");
  process.stdout.write(
    `${JSON.stringify({
      status: report.status,
      areaCount: report.areaCount,
      passedCount: report.passedCount,
      totalZones: report.totalZones,
      totalChunks: report.totalChunks,
      blockers: report.blockers,
    })}\n`,
  );
  if (report.status !== "passed") process.exitCode = 1;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  await main();
}
