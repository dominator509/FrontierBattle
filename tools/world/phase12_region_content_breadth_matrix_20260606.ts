import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

export const PHASE12_REGION_CONTENT_BREADTH_MATRIX_PATH =
  "content/world-fixtures/phase12_region_content_breadth_matrix_20260606.json";

const SHA256_PATTERN = /^sha256:[a-f0-9]{64}$/;

export const PHASE12_REQUIRED_REGION_CONTENT_CATEGORIES = [
  "terrain_taxonomy",
  "biome_catalog",
  "poi_taxonomy",
  "dungeon_format",
  "city_layout",
  "base_layout",
  "ship_layout",
  "travel_route",
  "encounter_anchor",
  "map_event",
] as const;

export interface Phase12RegionContentBreadthMatrix {
  schemaVersion: "phase12.region_content_breadth_matrix.v1";
  matrixId: string;
  authority: "LOCAL_REGION_CONTENT_BREADTH_NOT_CANONICAL";
  canonicalAuthority: false;
  settlementAuthority: false;
  sourcePhase: "12";
  regionManifestRef: string;
  chunkFixtureRef: string;
  validationPolicy: {
    requiresContentAddressedRefs: boolean;
    requiresTravelWarnings: boolean;
    requiresEncounterAnchors: boolean;
    requiresMinimapCoverage: boolean;
    requiresLocalMemoryEstimate: boolean;
    clientCanCanonizeRegion: boolean;
    clientCanSettleLocation: boolean;
  };
  requiredCategories: string[];
  cases: Phase12RegionContentCase[];
}

export interface Phase12RegionContentCase {
  caseId: string;
  categories: string[];
  regionId: string;
  zoneId: string;
  chunkKey: string;
  terrainTags: string[];
  biomeTags: string[];
  poiTypes: string[];
  layoutProfile: {
    layoutType: "city" | "wilderness" | "dungeon" | "base" | "ship";
    entranceAnchors: string[];
    safeReturnAnchors: string[];
    restrictedZones: string[];
  };
  travelWarnings: string[];
  encounterAnchors: string[];
  mapEvents: string[];
  memoryEstimateBytes: number;
  contentHash: string;
}

export function computePhase12RegionContentHash(item: Phase12RegionContentCase): string {
  const { contentHash: _ignored, ...unsignedCase } = item;
  return stableHash(unsignedCase);
}

export interface Phase12RegionContentBreadthReport {
  schemaVersion: "phase12.region_content_breadth_matrix_check.v1";
  authority: "non_canonical_phase12_region_content_breadth_validator";
  canonicalAuthority: false;
  settlementAuthority: false;
  status: "passed" | "blocked" | "failed";
  matrixPath?: string;
  matrixId?: string;
  caseCount: number;
  coveredCategories: string[];
  missingCategories: string[];
  duplicateCaseIds: string[];
  blockers: string[];
  warnings: string[];
  checks: string[];
  matrixHash?: string;
  reportHash: string;
}

export function parsePhase12RegionContentBreadthMatrix(text: string): Phase12RegionContentBreadthMatrix {
  const parsed = JSON.parse(text) as Phase12RegionContentBreadthMatrix;
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("phase12_region_content_breadth_matrix_json_not_object");
  }
  return parsed;
}

export function evaluatePhase12RegionContentBreadthMatrix(
  matrix: Phase12RegionContentBreadthMatrix,
  matrixPath = PHASE12_REGION_CONTENT_BREADTH_MATRIX_PATH,
): Phase12RegionContentBreadthReport {
  const blockers: string[] = [];
  const warnings: string[] = [];
  const checks: string[] = [];
  const cases = Array.isArray(matrix.cases) ? matrix.cases : [];

  if (matrix.schemaVersion !== "phase12.region_content_breadth_matrix.v1") blockers.push("matrix_schema_invalid");
  else checks.push("matrix_schema_valid");
  if (matrix.authority !== "LOCAL_REGION_CONTENT_BREADTH_NOT_CANONICAL") blockers.push("matrix_authority_invalid");
  else checks.push("matrix_authority_non_canonical");
  if (matrix.canonicalAuthority !== false) blockers.push("matrix_claims_canonical_authority");
  else checks.push("matrix_non_canonical");
  if (matrix.settlementAuthority !== false) blockers.push("matrix_claims_settlement_authority");
  else checks.push("matrix_non_settlement");
  if (matrix.sourcePhase !== "12") blockers.push("matrix_source_phase_invalid");
  else checks.push("matrix_source_phase_12");
  if (!matrix.regionManifestRef?.trim()) blockers.push("matrix_region_manifest_ref_missing");
  if (!matrix.chunkFixtureRef?.trim()) blockers.push("matrix_chunk_fixture_ref_missing");

  if (matrix.validationPolicy?.requiresContentAddressedRefs !== true) {
    blockers.push("matrix_policy_missing_content_addressed_refs");
  }
  if (matrix.validationPolicy?.requiresTravelWarnings !== true) blockers.push("matrix_policy_missing_travel_warnings");
  if (matrix.validationPolicy?.requiresEncounterAnchors !== true) blockers.push("matrix_policy_missing_encounter_anchors");
  if (matrix.validationPolicy?.requiresMinimapCoverage !== true) blockers.push("matrix_policy_missing_minimap_coverage");
  if (matrix.validationPolicy?.requiresLocalMemoryEstimate !== true) {
    blockers.push("matrix_policy_missing_local_memory_estimate");
  }
  if (matrix.validationPolicy?.clientCanCanonizeRegion !== false) blockers.push("matrix_policy_allows_client_canon");
  if (matrix.validationPolicy?.clientCanSettleLocation !== false) {
    blockers.push("matrix_policy_allows_client_location_settlement");
  }

  const declaredCategories = Array.isArray(matrix.requiredCategories) ? matrix.requiredCategories : [];
  const missingDeclaredCategories = PHASE12_REQUIRED_REGION_CONTENT_CATEGORIES.filter(
    (category) => !declaredCategories.includes(category),
  );
  if (missingDeclaredCategories.length > 0) blockers.push("matrix_missing_required_category_declarations");
  else checks.push("matrix_required_categories_declared");

  const duplicateCaseIds = findDuplicates(cases.map((item) => item.caseId));
  if (duplicateCaseIds.length > 0) blockers.push("matrix_duplicate_case_ids");

  const coveredCategories = Array.from(new Set(cases.flatMap((item) => item.categories ?? []))).sort();
  const missingCategories = PHASE12_REQUIRED_REGION_CONTENT_CATEGORIES.filter(
    (category) => !coveredCategories.includes(category),
  );
  if (missingCategories.length > 0) blockers.push("matrix_missing_required_category_cases");
  else checks.push("matrix_required_category_cases_present");

  const requiredCategorySet = new Set(PHASE12_REQUIRED_REGION_CONTENT_CATEGORIES);
  for (const item of cases) {
    const prefix = `region_content_case:${item.caseId || "missing_id"}`;
    if (!item.caseId?.trim()) blockers.push(`${prefix}:case_id_missing`);
    if (!Array.isArray(item.categories) || item.categories.length === 0) blockers.push(`${prefix}:categories_missing`);
    for (const category of item.categories ?? []) {
      if (!requiredCategorySet.has(category as (typeof PHASE12_REQUIRED_REGION_CONTENT_CATEGORIES)[number])) {
        blockers.push(`${prefix}:unknown_category:${category}`);
      }
    }
    if (!item.regionId?.trim()) blockers.push(`${prefix}:region_id_missing`);
    if (!item.zoneId?.trim()) blockers.push(`${prefix}:zone_id_missing`);
    if (!item.chunkKey?.trim()) blockers.push(`${prefix}:chunk_key_missing`);
    if (!Array.isArray(item.terrainTags) || item.terrainTags.length === 0) blockers.push(`${prefix}:terrain_tags_missing`);
    if (!Array.isArray(item.biomeTags) || item.biomeTags.length === 0) blockers.push(`${prefix}:biome_tags_missing`);
    if (!Array.isArray(item.poiTypes) || item.poiTypes.length === 0) blockers.push(`${prefix}:poi_types_missing`);
    if (!item.layoutProfile?.layoutType) blockers.push(`${prefix}:layout_type_missing`);
    if (!Array.isArray(item.layoutProfile?.entranceAnchors) || item.layoutProfile.entranceAnchors.length === 0) {
      blockers.push(`${prefix}:entrance_anchors_missing`);
    }
    if (!Array.isArray(item.layoutProfile?.safeReturnAnchors) || item.layoutProfile.safeReturnAnchors.length === 0) {
      blockers.push(`${prefix}:safe_return_anchors_missing`);
    }
    if (!Array.isArray(item.layoutProfile?.restrictedZones)) blockers.push(`${prefix}:restricted_zones_missing`);
    if (!Array.isArray(item.travelWarnings) || item.travelWarnings.length === 0) {
      blockers.push(`${prefix}:travel_warnings_missing`);
    }
    if (!Array.isArray(item.encounterAnchors) || item.encounterAnchors.length === 0) {
      blockers.push(`${prefix}:encounter_anchors_missing`);
    }
    if (!Array.isArray(item.mapEvents) || item.mapEvents.length === 0) blockers.push(`${prefix}:map_events_missing`);
    if (!Number.isInteger(item.memoryEstimateBytes) || item.memoryEstimateBytes <= 0) {
      blockers.push(`${prefix}:memory_estimate_invalid`);
    }
    if (!SHA256_PATTERN.test(item.contentHash ?? "")) blockers.push(`${prefix}:content_hash_invalid`);
    else {
      const expectedContentHash = computePhase12RegionContentHash(item);
      if (item.contentHash !== expectedContentHash) blockers.push(`${prefix}:content_hash_mismatch`);
    }
    if (item.categories?.includes("dungeon_format") && item.layoutProfile?.layoutType !== "dungeon") {
      blockers.push(`${prefix}:dungeon_layout_type_mismatch`);
    }
    if (item.categories?.includes("city_layout") && item.layoutProfile?.layoutType !== "city") {
      blockers.push(`${prefix}:city_layout_type_mismatch`);
    }
    if (item.categories?.includes("base_layout") && item.layoutProfile?.layoutType !== "base") {
      blockers.push(`${prefix}:base_layout_type_mismatch`);
    }
    if (item.categories?.includes("ship_layout") && item.layoutProfile?.layoutType !== "ship") {
      blockers.push(`${prefix}:ship_layout_type_mismatch`);
    }
  }

  return finalizePhase12RegionContentBreadthReport({
    schemaVersion: "phase12.region_content_breadth_matrix_check.v1",
    authority: "non_canonical_phase12_region_content_breadth_validator",
    canonicalAuthority: false,
    settlementAuthority: false,
    status: blockers.length === 0 ? "passed" : "blocked",
    matrixPath,
    matrixId: matrix.matrixId,
    caseCount: cases.length,
    coveredCategories,
    missingCategories,
    duplicateCaseIds,
    blockers: Array.from(new Set(blockers)),
    warnings,
    checks,
    matrixHash: stableHash(matrix),
  });
}

export function computePhase12RegionContentBreadthReportHash(
  report:
    | Phase12RegionContentBreadthReport
    | Omit<Phase12RegionContentBreadthReport, "reportHash">,
): string {
  const payload = { ...report } as Partial<Phase12RegionContentBreadthReport>;
  delete payload.reportHash;
  return stableHash(payload);
}

function finalizePhase12RegionContentBreadthReport(
  report: Omit<Phase12RegionContentBreadthReport, "reportHash">,
): Phase12RegionContentBreadthReport {
  return {
    ...report,
    reportHash: computePhase12RegionContentBreadthReportHash(report),
  };
}

export async function runPhase12RegionContentBreadthMatrixCli(
  argv = process.argv.slice(2),
  io: {
    readText?: (path: string) => Promise<string>;
    writeText?: (path: string, text: string) => Promise<void>;
    stdout?: (text: string) => void;
    stderr?: (text: string) => void;
  } = {},
): Promise<Phase12RegionContentBreadthReport> {
  const input = parseArgs(argv);
  const readText = io.readText ?? ((path) => readFile(path, "utf8"));
  const writeText = io.writeText ?? ((path, text) => writeFile(path, text, "utf8"));
  const stdout = io.stdout ?? ((text) => process.stdout.write(text));
  const stderr = io.stderr ?? ((text) => process.stderr.write(text));
  const matrixPath = input.matrixPath ?? PHASE12_REGION_CONTENT_BREADTH_MATRIX_PATH;
  try {
    const matrix = parsePhase12RegionContentBreadthMatrix(await readText(matrixPath));
    const report = evaluatePhase12RegionContentBreadthMatrix(matrix, matrixPath);
    const rendered = JSON.stringify(report, null, input.pretty ? 2 : 0);
    if (input.outPath) await writeText(input.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    if (report.status !== "passed") {
      stderr(`Phase 12 region content breadth ${report.status}: ${report.blockers.join(", ")}\n`);
    }
    return report;
  } catch (error) {
    const report = finalizePhase12RegionContentBreadthReport({
      schemaVersion: "phase12.region_content_breadth_matrix_check.v1",
      authority: "non_canonical_phase12_region_content_breadth_validator",
      canonicalAuthority: false,
      settlementAuthority: false,
      status: "failed",
      matrixPath,
      caseCount: 0,
      coveredCategories: [],
      missingCategories: [...PHASE12_REQUIRED_REGION_CONTENT_CATEGORIES],
      duplicateCaseIds: [],
      blockers: [`phase12_region_content_breadth_matrix_failed:${messageFromError(error)}`],
      warnings: [],
      checks: [],
    });
    const rendered = JSON.stringify(report, null, input.pretty ? 2 : 0);
    if (input.outPath) await writeText(input.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    stderr(`Phase 12 region content breadth failed: ${messageFromError(error)}\n`);
    return report;
  }
}

function parseArgs(argv: string[]): { matrixPath?: string; outPath?: string; pretty: boolean } {
  const input: { matrixPath?: string; outPath?: string; pretty: boolean } = { pretty: false };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--matrix") input.matrixPath = requireValue(argv, ++index, arg);
    else if (arg === "--out") input.outPath = requireValue(argv, ++index, arg);
    else if (arg === "--pretty") input.pretty = true;
    else if (arg === "--help" || arg === "-h") {
      throw new Error("usage: npm run world:content-breadth -- [--matrix matrix.json] [--out report.json] [--pretty]");
    } else {
      throw new Error(`unknown_arg:${arg}`);
    }
  }
  return input;
}

function findDuplicates(values: string[]): string[] {
  const seen = new Set<string>();
  const duplicates = new Set<string>();
  for (const value of values) {
    if (seen.has(value)) duplicates.add(value);
    seen.add(value);
  }
  return Array.from(duplicates).sort();
}

function stableHash(value: unknown): string {
  return `sha256:${createHash("sha256").update(JSON.stringify(stableJson(value))).digest("hex")}`;
}

function stableJson(value: unknown): unknown {
  if (Array.isArray(value)) return value.map((item) => stableJson(item));
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>)
        .sort(([left], [right]) => left.localeCompare(right))
        .map(([key, entry]) => [key, stableJson(entry)]),
    );
  }
  return value;
}

function requireValue(argv: string[], index: number, flag: string): string {
  const value = argv[index];
  if (!value || value.startsWith("--")) throw new Error(`missing_value:${flag}`);
  return value;
}

function messageFromError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  runPhase12RegionContentBreadthMatrixCli().then((report) => {
    process.exitCode = report.status === "passed" ? 0 : 2;
  });
}
