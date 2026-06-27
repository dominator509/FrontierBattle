import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

export const PHASE21_WORLD_STREAMING_STRESS_MATRIX_PATH =
  "content/world-fixtures/phase21_world_streaming_stress_matrix_20260606.json";

const SHA256_PATTERN = /^sha256:[a-f0-9]{64}$/;

export const PHASE21_REQUIRED_WORLD_STRESS_CASES = [
  "nine_chunk_neighbor_ring",
  "anchor_dense_mobile_pathing",
  "twenty_five_chunk_desktop_sweep",
  "web_export_streaming_cap",
  "procedural_seed_replay_stability",
] as const;

export const PHASE21_REQUIRED_WORLD_PLATFORM_BUDGETS = [
  "mobile_low_memory",
  "desktop_standard",
  "web_export",
] as const;

export interface Phase21WorldStreamingStressMatrix {
  schemaVersion: "phase21.world_streaming_stress_matrix.v1";
  matrixId: string;
  authority: "CLIENT_WORLD_STREAMING_STRESS_NOT_CANONICAL";
  canonicalAuthority: false;
  settlementAuthority: false;
  sourcePhases: string[];
  validationPolicy: {
    requiresDeterministicStressHash: boolean;
    requiresMemoryBudgetAssertions: boolean;
    requiresMinimapProjectionCoverage: boolean;
    requiresProceduralPreviewBoundary: boolean;
    clientCanRegisterCanonRegion: boolean;
    clientCanSettleLocation: boolean;
  };
  platformBudgets: Phase21WorldPlatformBudget[];
  stressCases: Phase21WorldStressCase[];
}

export interface Phase21WorldPlatformBudget {
  profileId: string;
  maxLoadedChunks: number;
  maxEstimatedBytes: number;
  maxMinimapCells: number;
}

export interface Phase21WorldStressCase {
  caseId: string;
  phase: "12";
  scenarioKind: "chunk_streaming" | "memory_budget" | "procedural_generation";
  regionManifestRef: string;
  chunkFixtureRef: string;
  loadedChunkCount: number;
  neighborDepth: number;
  tileCountPerChunk: number;
  poiAnchorsPerChunk: number;
  encounterAnchorsPerChunk: number;
  eventAnchorsPerChunk: number;
  minimapCellCount: number;
  proceduralGenerator: {
    generatorId: string;
    generatorVersion: string;
    seed: string;
    inputHash: string;
    authority: "local_preview_only";
    requiresCanonApproval: boolean;
  };
  memoryEstimate: {
    estimatedBytes: number;
    tileBytes: number;
    anchorBytes: number;
    chunkOverheadBytes: number;
    minimapBytes: number;
  };
  expectedOutcomes: string[];
  warnings: string[];
  stressHash: string;
}

export function computePhase21WorldStressCaseHash(item: Phase21WorldStressCase): string {
  const { stressHash: _ignored, ...unsignedCase } = item;
  return stableHash(unsignedCase);
}

export function computePhase21WorldStressGeneratorInputHash(item: Phase21WorldStressCase): string {
  const { inputHash: _ignoredInputHash, ...generatorWithoutHash } = item.proceduralGenerator;
  return stableHash({
    schemaVersion: "phase21.world_streaming_stress_generator_input_hash.v1",
    caseId: item.caseId,
    phase: item.phase,
    scenarioKind: item.scenarioKind,
    regionManifestRef: item.regionManifestRef,
    chunkFixtureRef: item.chunkFixtureRef,
    loadedChunkCount: item.loadedChunkCount,
    neighborDepth: item.neighborDepth,
    tileCountPerChunk: item.tileCountPerChunk,
    poiAnchorsPerChunk: item.poiAnchorsPerChunk,
    encounterAnchorsPerChunk: item.encounterAnchorsPerChunk,
    eventAnchorsPerChunk: item.eventAnchorsPerChunk,
    minimapCellCount: item.minimapCellCount,
    proceduralGenerator: generatorWithoutHash,
    memoryEstimate: item.memoryEstimate,
    expectedOutcomes: item.expectedOutcomes,
  });
}

export interface Phase21WorldStreamingStressReport {
  schemaVersion: "phase21.world_streaming_stress_matrix_check.v1";
  authority: "non_canonical_world_streaming_stress_validator";
  canonicalAuthority: false;
  settlementAuthority: false;
  status: "passed" | "blocked" | "failed";
  matrixPath?: string;
  matrixId?: string;
  stressCaseCount: number;
  platformBudgetCount: number;
  coveredStressCaseIds: string[];
  coveredPlatformBudgetIds: string[];
  missingStressCaseIds: string[];
  missingPlatformBudgetIds: string[];
  duplicateCaseIds: string[];
  blockers: string[];
  warnings: string[];
  checks: string[];
  matrixHash?: string;
  reportHash: string;
}

export function parsePhase21WorldStreamingStressMatrix(text: string): Phase21WorldStreamingStressMatrix {
  const parsed = JSON.parse(text) as Phase21WorldStreamingStressMatrix;
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("world_streaming_stress_matrix_json_not_object");
  }
  return parsed;
}

export function evaluatePhase21WorldStreamingStressMatrix(
  matrix: Phase21WorldStreamingStressMatrix,
  matrixPath = PHASE21_WORLD_STREAMING_STRESS_MATRIX_PATH,
): Phase21WorldStreamingStressReport {
  const blockers: string[] = [];
  const warnings: string[] = [];
  const checks: string[] = [];
  const platformBudgets = Array.isArray(matrix.platformBudgets) ? matrix.platformBudgets : [];
  const stressCases = Array.isArray(matrix.stressCases) ? matrix.stressCases : [];
  const budgetById = new Map(platformBudgets.map((budget) => [budget.profileId, budget]));

  if (matrix.schemaVersion !== "phase21.world_streaming_stress_matrix.v1") blockers.push("matrix_schema_invalid");
  else checks.push("matrix_schema_valid");
  if (matrix.authority !== "CLIENT_WORLD_STREAMING_STRESS_NOT_CANONICAL") blockers.push("matrix_authority_invalid");
  else checks.push("matrix_authority_non_canonical");
  if (matrix.canonicalAuthority !== false) blockers.push("matrix_claims_canonical_authority");
  else checks.push("matrix_non_canonical");
  if (matrix.settlementAuthority !== false) blockers.push("matrix_claims_settlement_authority");
  else checks.push("matrix_non_settlement");
  if (!matrix.sourcePhases?.includes("12") || !matrix.sourcePhases?.includes("21")) {
    blockers.push("matrix_missing_required_source_phases");
  } else checks.push("matrix_source_phases_present");

  if (matrix.validationPolicy?.requiresDeterministicStressHash !== true) {
    blockers.push("matrix_policy_missing_deterministic_hash_requirement");
  }
  if (matrix.validationPolicy?.requiresMemoryBudgetAssertions !== true) {
    blockers.push("matrix_policy_missing_memory_budget_requirement");
  }
  if (matrix.validationPolicy?.requiresMinimapProjectionCoverage !== true) {
    blockers.push("matrix_policy_missing_minimap_requirement");
  }
  if (matrix.validationPolicy?.requiresProceduralPreviewBoundary !== true) {
    blockers.push("matrix_policy_missing_procedural_boundary");
  }
  if (matrix.validationPolicy?.clientCanRegisterCanonRegion !== false) blockers.push("matrix_policy_allows_canon_region");
  if (matrix.validationPolicy?.clientCanSettleLocation !== false) blockers.push("matrix_policy_allows_location_settlement");

  const coveredStressCaseIds = stressCases.map((item) => item.caseId);
  const coveredPlatformBudgetIds = platformBudgets.map((item) => item.profileId);
  const missingStressCaseIds = PHASE21_REQUIRED_WORLD_STRESS_CASES.filter((id) => !coveredStressCaseIds.includes(id));
  const missingPlatformBudgetIds = PHASE21_REQUIRED_WORLD_PLATFORM_BUDGETS.filter(
    (id) => !coveredPlatformBudgetIds.includes(id),
  );
  const duplicateCaseIds = findDuplicates(coveredStressCaseIds);

  if (missingStressCaseIds.length > 0) blockers.push("matrix_missing_required_stress_cases");
  else checks.push("matrix_required_stress_cases_present");
  if (missingPlatformBudgetIds.length > 0) blockers.push("matrix_missing_required_platform_budgets");
  else checks.push("matrix_required_platform_budgets_present");
  if (duplicateCaseIds.length > 0) blockers.push("matrix_duplicate_stress_case_ids");

  for (const budget of platformBudgets) {
    const prefix = `platform_budget:${budget.profileId || "missing_id"}`;
    if (!budget.profileId?.trim()) blockers.push(`${prefix}:profile_id_missing`);
    if (!positiveInteger(budget.maxLoadedChunks)) blockers.push(`${prefix}:max_loaded_chunks_invalid`);
    if (!positiveInteger(budget.maxEstimatedBytes)) blockers.push(`${prefix}:max_estimated_bytes_invalid`);
    if (!positiveInteger(budget.maxMinimapCells)) blockers.push(`${prefix}:max_minimap_cells_invalid`);
  }

  for (const item of stressCases) {
    const prefix = `stress_case:${item.caseId || "missing_id"}`;
    if (item.phase !== "12") blockers.push(`${prefix}:phase_not_12`);
    if (!["chunk_streaming", "memory_budget", "procedural_generation"].includes(item.scenarioKind)) {
      blockers.push(`${prefix}:scenario_kind_invalid`);
    }
    if (!item.regionManifestRef?.trim()) blockers.push(`${prefix}:region_manifest_ref_missing`);
    if (!item.chunkFixtureRef?.trim()) blockers.push(`${prefix}:chunk_fixture_ref_missing`);
    if (!positiveInteger(item.loadedChunkCount)) blockers.push(`${prefix}:loaded_chunk_count_invalid`);
    if (!Number.isInteger(item.neighborDepth) || item.neighborDepth < 0) blockers.push(`${prefix}:neighbor_depth_invalid`);
    if (!positiveInteger(item.tileCountPerChunk)) blockers.push(`${prefix}:tile_count_invalid`);
    if (!Number.isInteger(item.minimapCellCount) || item.minimapCellCount < item.loadedChunkCount) {
      blockers.push(`${prefix}:minimap_cell_count_invalid`);
    }
    validateMemoryEstimate(item, blockers, prefix);
    validateProceduralGenerator(item, blockers, checks, prefix);
    validateBudgetFit(item, budgetById, blockers, prefix);
    if (!item.expectedOutcomes?.includes("minimap_projection_stable")) blockers.push(`${prefix}:minimap_projection_missing`);
    if (!item.expectedOutcomes?.includes("anchor_projection_stable")) blockers.push(`${prefix}:anchor_projection_missing`);
    if (!item.warnings?.includes("client_cache_not_canonical")) blockers.push(`${prefix}:client_cache_warning_missing`);
    if (!item.warnings?.includes("procedural_preview_requires_canon_approval")) {
      blockers.push(`${prefix}:procedural_preview_warning_missing`);
    }
    if (!SHA256_PATTERN.test(item.stressHash ?? "")) blockers.push(`${prefix}:stress_hash_invalid`);
    else if (matrix.validationPolicy?.requiresDeterministicStressHash === true) {
      const expectedStressHash = computePhase21WorldStressCaseHash(item);
      if (item.stressHash !== expectedStressHash) blockers.push(`${prefix}:stress_hash_mismatch`);
    }
  }

  if (stressCases.length > PHASE21_REQUIRED_WORLD_STRESS_CASES.length) warnings.push("matrix_contains_extra_stress_cases");

  return finalizePhase21WorldStreamingStressReport({
    schemaVersion: "phase21.world_streaming_stress_matrix_check.v1",
    authority: "non_canonical_world_streaming_stress_validator",
    canonicalAuthority: false,
    settlementAuthority: false,
    status: blockers.length === 0 ? "passed" : "blocked",
    matrixPath,
    matrixId: matrix.matrixId,
    stressCaseCount: stressCases.length,
    platformBudgetCount: platformBudgets.length,
    coveredStressCaseIds,
    coveredPlatformBudgetIds,
    missingStressCaseIds,
    missingPlatformBudgetIds,
    duplicateCaseIds,
    blockers: Array.from(new Set(blockers)),
    warnings,
    checks,
    matrixHash: stableHash(matrix),
  });
}

export function computePhase21WorldStreamingStressReportHash(
  report:
    | Phase21WorldStreamingStressReport
    | Omit<Phase21WorldStreamingStressReport, "reportHash">,
): string {
  const payload = { ...report } as Partial<Phase21WorldStreamingStressReport>;
  delete payload.reportHash;
  return stableHash(payload);
}

function finalizePhase21WorldStreamingStressReport(
  report: Omit<Phase21WorldStreamingStressReport, "reportHash">,
): Phase21WorldStreamingStressReport {
  return {
    ...report,
    reportHash: computePhase21WorldStreamingStressReportHash(report),
  };
}

export async function runPhase21WorldStreamingStressMatrixCli(
  argv = process.argv.slice(2),
  io: {
    readText?: (path: string) => Promise<string>;
    writeText?: (path: string, text: string) => Promise<void>;
    stdout?: (text: string) => void;
    stderr?: (text: string) => void;
  } = {},
): Promise<Phase21WorldStreamingStressReport> {
  const input = parseArgs(argv);
  const readText = io.readText ?? ((path) => readFile(path, "utf8"));
  const writeText = io.writeText ?? ((path, text) => writeFile(path, text, "utf8"));
  const stdout = io.stdout ?? ((text) => process.stdout.write(text));
  const stderr = io.stderr ?? ((text) => process.stderr.write(text));
  const matrixPath = input.matrixPath ?? PHASE21_WORLD_STREAMING_STRESS_MATRIX_PATH;
  try {
    const matrix = parsePhase21WorldStreamingStressMatrix(await readText(matrixPath));
    const report = evaluatePhase21WorldStreamingStressMatrix(matrix, matrixPath);
    const rendered = JSON.stringify(report, null, input.pretty ? 2 : 0);
    if (input.outPath) await writeText(input.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    if (report.status !== "passed") stderr(`Phase 21 world streaming stress ${report.status}: ${report.blockers.join(", ")}\n`);
    return report;
  } catch (error) {
    const report = finalizePhase21WorldStreamingStressReport({
      schemaVersion: "phase21.world_streaming_stress_matrix_check.v1",
      authority: "non_canonical_world_streaming_stress_validator",
      canonicalAuthority: false,
      settlementAuthority: false,
      status: "failed",
      matrixPath,
      stressCaseCount: 0,
      platformBudgetCount: 0,
      coveredStressCaseIds: [],
      coveredPlatformBudgetIds: [],
      missingStressCaseIds: [...PHASE21_REQUIRED_WORLD_STRESS_CASES],
      missingPlatformBudgetIds: [...PHASE21_REQUIRED_WORLD_PLATFORM_BUDGETS],
      duplicateCaseIds: [],
      blockers: [`world_streaming_stress_matrix_failed:${messageFromError(error)}`],
      warnings: [],
      checks: [],
    });
    const rendered = JSON.stringify(report, null, input.pretty ? 2 : 0);
    if (input.outPath) await writeText(input.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    stderr(`Phase 21 world streaming stress failed: ${messageFromError(error)}\n`);
    return report;
  }
}

function validateMemoryEstimate(item: Phase21WorldStressCase, blockers: string[], prefix: string): void {
  const memory = item.memoryEstimate;
  if (!memory || typeof memory !== "object") {
    blockers.push(`${prefix}:memory_estimate_missing`);
    return;
  }
  for (const key of ["estimatedBytes", "tileBytes", "anchorBytes", "chunkOverheadBytes", "minimapBytes"] as const) {
    if (!positiveInteger(memory[key])) blockers.push(`${prefix}:memory_${key}_invalid`);
  }
  const expectedMinimum =
    item.loadedChunkCount * item.tileCountPerChunk * 256 +
    item.loadedChunkCount *
      (item.poiAnchorsPerChunk + item.encounterAnchorsPerChunk + item.eventAnchorsPerChunk) *
      128 +
    item.minimapCellCount * 16;
  if (positiveInteger(memory.estimatedBytes) && memory.estimatedBytes < expectedMinimum) {
    blockers.push(`${prefix}:memory_estimate_below_required_minimum`);
  }
}

function validateProceduralGenerator(
  item: Phase21WorldStressCase,
  blockers: string[],
  checks: string[],
  prefix: string,
): void {
  const generator = item.proceduralGenerator;
  if (!generator || typeof generator !== "object") {
    blockers.push(`${prefix}:procedural_generator_missing`);
    return;
  }
  if (!generator.generatorId?.trim()) blockers.push(`${prefix}:generator_id_missing`);
  if (!generator.generatorVersion?.trim()) blockers.push(`${prefix}:generator_version_missing`);
  if (!generator.seed?.trim()) blockers.push(`${prefix}:generator_seed_missing`);
  if (!SHA256_PATTERN.test(generator.inputHash ?? "")) blockers.push(`${prefix}:generator_input_hash_invalid`);
  else if (generator.inputHash !== computePhase21WorldStressGeneratorInputHash(item)) {
    blockers.push(`${prefix}:generator_input_hash_mismatch`);
  } else {
    checks.push(`${prefix}:generator_input_hash_verified`);
  }
  if (generator.authority !== "local_preview_only") blockers.push(`${prefix}:generator_not_local_preview_only`);
  if (generator.requiresCanonApproval !== true) blockers.push(`${prefix}:generator_canon_approval_boundary_missing`);
}

function validateBudgetFit(
  item: Phase21WorldStressCase,
  budgets: Map<string, Phase21WorldPlatformBudget>,
  blockers: string[],
  prefix: string,
): void {
  const requiredBudgetIds = expectedBudgetIdsForCase(item);
  for (const budgetId of requiredBudgetIds) {
    const budget = budgets.get(budgetId);
    if (!budget) {
      blockers.push(`${prefix}:required_budget_missing:${budgetId}`);
      continue;
    }
    if (item.loadedChunkCount > budget.maxLoadedChunks) blockers.push(`${prefix}:loaded_chunks_exceed_${budgetId}`);
    if (item.memoryEstimate?.estimatedBytes > budget.maxEstimatedBytes) blockers.push(`${prefix}:memory_exceeds_${budgetId}`);
    if (item.minimapCellCount > budget.maxMinimapCells) blockers.push(`${prefix}:minimap_cells_exceed_${budgetId}`);
  }
}

function expectedBudgetIdsForCase(item: Phase21WorldStressCase): string[] {
  if (item.caseId === "twenty_five_chunk_desktop_sweep") return ["desktop_standard"];
  if (item.caseId === "web_export_streaming_cap") return ["web_export"];
  return ["mobile_low_memory"];
}

function positiveInteger(value: unknown): value is number {
  return Number.isInteger(value) && Number(value) > 0;
}

function parseArgs(argv: string[]): { matrixPath?: string; outPath?: string; pretty: boolean } {
  const parsed: { matrixPath?: string; outPath?: string; pretty: boolean } = { pretty: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    const value = argv[i + 1];
    if (arg === "--matrix") {
      parsed.matrixPath = value;
      i += 1;
    } else if (arg === "--out") {
      parsed.outPath = value;
      i += 1;
    } else if (arg === "--pretty") {
      parsed.pretty = true;
    } else if (arg === "--help" || arg === "-h") {
      throw new Error("usage: npm run world:stress-validate -- --matrix <matrix.json> [--out report.json] [--pretty]");
    } else {
      throw new Error(`unknown_arg:${arg}`);
    }
  }
  return parsed;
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
  return `sha256:${createHash("sha256").update(JSON.stringify(canonicalize(value))).digest("hex")}`;
}

function canonicalize(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(canonicalize);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>)
        .sort(([left], [right]) => left.localeCompare(right))
        .map(([key, item]) => [key, canonicalize(item)]),
    );
  }
  return value;
}

function messageFromError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  runPhase21WorldStreamingStressMatrixCli().then((report) => {
    process.exitCode = report.status === "passed" ? 0 : 2;
  });
}
