import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

export const PHASE12_PROCEDURAL_PREVIEW_PLAN_PATH =
  "content/world-fixtures/phase12_procedural_preview_plan_20260608.json";

const SHA256_PATTERN = /^sha256:[a-f0-9]{64}$/;

export const PHASE12_REQUIRED_PROCEDURAL_ANCHOR_KINDS = [
  "safe_return",
  "encounter",
  "poi",
  "map_event",
] as const;

export interface Phase12ProceduralPreviewPlan {
  schemaVersion: "phase12.procedural_preview_plan.v1";
  planId: string;
  authority: "LOCAL_PROCEDURAL_PREVIEW_NOT_CANONICAL";
  canonicalAuthority: false;
  settlementAuthority: false;
  sourcePhase: "12";
  sourceManifestRef: string;
  baseChunkRef: string;
  generator: {
    generatorId: string;
    generatorVersion: string;
    seed: string;
    inputHash: string;
    authority: "local_preview_only";
    requiresProtocolApproval: true;
  };
  activationPolicy: {
    requiresOutputValidation: boolean;
    requiresResultHash: boolean;
    requiresProtocolApprovedGeneratorVersion: boolean;
    clientCanRegisterCanonRegion: boolean;
    clientCanSettleLocation: boolean;
    clientCanMintRewards: boolean;
  };
  constraints: {
    chunkRadius: number;
    chunkSize: number;
    maxChunks: number;
    minWalkableTiles: number;
    memoryBudgetBytes: number;
    requiredAnchorKinds: string[];
    allowedTerrain: string[];
    allowedSafety: string[];
  };
  expectedOutput: {
    chunkCount: number;
    tileCount: number;
    anchorKindCount: number;
    warnings: string[];
  };
}

export interface Phase12ProceduralPreviewChunk {
  chunkKey: string;
  coordinate: { chunkX: number; chunkY: number; layer: 0 };
  zoneId: string;
  safety: string;
  tiles: Array<{
    x: number;
    y: number;
    terrain: string;
    blocked: boolean;
    interaction: string;
  }>;
  anchors: Array<{ anchorId: string; anchorKind: string; x: number; y: number; reviewAuthority: string }>;
  contentHash: string;
}

export interface Phase12ProceduralPreviewOutput {
  schemaVersion: "phase12.procedural_preview_output.v1";
  authority: "PROCEDURAL_PREVIEW_OUTPUT_NOT_CANONICAL";
  canonicalAuthority: false;
  settlementAuthority: false;
  generatorFingerprint: string;
  sourceManifestRef: string;
  chunks: Phase12ProceduralPreviewChunk[];
  tileCount: number;
  walkableTileCount: number;
  anchorKinds: string[];
  memoryEstimateBytes: number;
  warnings: string[];
  previewHash: string;
}

export interface Phase12ProceduralPreviewReport {
  schemaVersion: "phase12.procedural_preview_check.v1";
  authority: "non_canonical_phase12_procedural_preview_validator";
  canonicalAuthority: false;
  settlementAuthority: false;
  status: "passed" | "blocked" | "failed";
  planPath?: string;
  planId?: string;
  generatorFingerprint?: string;
  chunkCount: number;
  tileCount: number;
  walkableTileCount: number;
  anchorKinds: string[];
  memoryEstimateBytes: number;
  previewHash?: string;
  blockers: string[];
  warnings: string[];
  checks: string[];
  reportHash: string;
}

export function parsePhase12ProceduralPreviewPlan(text: string): Phase12ProceduralPreviewPlan {
  const parsed = JSON.parse(text) as Phase12ProceduralPreviewPlan;
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("phase12_procedural_preview_plan_json_not_object");
  }
  return parsed;
}

export function buildPhase12ProceduralPreviewOutput(plan: Phase12ProceduralPreviewPlan): Phase12ProceduralPreviewOutput {
  const radius = plan.constraints.chunkRadius;
  const chunkSize = plan.constraints.chunkSize;
  const chunks: Phase12ProceduralPreviewChunk[] = [];
  for (let chunkY = -radius; chunkY <= radius; chunkY += 1) {
    for (let chunkX = -radius; chunkX <= radius; chunkX += 1) {
      chunks.push(buildChunk(plan, chunkX, chunkY, chunkSize));
    }
  }
  const tileCount = chunks.reduce((sum, chunk) => sum + chunk.tiles.length, 0);
  const walkableTileCount = chunks.reduce((sum, chunk) => sum + chunk.tiles.filter((tile) => !tile.blocked).length, 0);
  const anchorKinds = Array.from(new Set(chunks.flatMap((chunk) => chunk.anchors.map((anchor) => anchor.anchorKind)))).sort();
  const memoryEstimateBytes = chunks.length * chunkSize * chunkSize * 128 + chunks.length * 512;
  const outputWithoutHash = {
    schemaVersion: "phase12.procedural_preview_output.v1" as const,
    authority: "PROCEDURAL_PREVIEW_OUTPUT_NOT_CANONICAL" as const,
    canonicalAuthority: false as const,
    settlementAuthority: false as const,
    generatorFingerprint: generatorFingerprint(plan),
    sourceManifestRef: plan.sourceManifestRef,
    chunks,
    tileCount,
    walkableTileCount,
    anchorKinds,
    memoryEstimateBytes,
    warnings: ["procedural_preview_requires_protocol_approval", "client_cache_not_canonical"],
  };
  return {
    ...outputWithoutHash,
    previewHash: stableHash(outputWithoutHash),
  };
}

export function evaluatePhase12ProceduralPreviewPlan(
  plan: Phase12ProceduralPreviewPlan,
  planPath = PHASE12_PROCEDURAL_PREVIEW_PLAN_PATH,
): Phase12ProceduralPreviewReport {
  const blockers: string[] = [];
  const checks: string[] = [];

  if (plan.schemaVersion !== "phase12.procedural_preview_plan.v1") blockers.push("plan_schema_invalid");
  else checks.push("procedural_preview_plan_schema_valid");
  if (plan.authority !== "LOCAL_PROCEDURAL_PREVIEW_NOT_CANONICAL") blockers.push("plan_authority_invalid");
  else checks.push("procedural_preview_plan_not_canonical");
  if (plan.canonicalAuthority !== false) blockers.push("plan_claims_canonical_authority");
  else checks.push("procedural_preview_plan_no_canon_authority");
  if (plan.settlementAuthority !== false) blockers.push("plan_claims_settlement_authority");
  else checks.push("procedural_preview_plan_no_settlement_authority");
  if (plan.sourcePhase !== "12") blockers.push("plan_source_phase_invalid");
  if (!plan.sourceManifestRef?.trim()) blockers.push("source_manifest_ref_missing");
  if (!plan.baseChunkRef?.trim()) blockers.push("base_chunk_ref_missing");
  if (!plan.generator?.generatorId?.trim()) blockers.push("generator_id_missing");
  if (!plan.generator?.generatorVersion?.trim()) blockers.push("generator_version_missing");
  if (!plan.generator?.seed?.trim()) blockers.push("generator_seed_missing");
  if (!SHA256_PATTERN.test(plan.generator?.inputHash ?? "")) blockers.push("generator_input_hash_invalid");
  else if (plan.generator.inputHash !== computePhase12ProceduralPreviewGeneratorInputHash(plan)) {
    blockers.push("generator_input_hash_mismatch");
  } else {
    checks.push("procedural_preview_generator_input_hash_verified");
  }
  if (plan.generator?.authority !== "local_preview_only") blockers.push("generator_not_local_preview_only");
  if (plan.generator?.requiresProtocolApproval !== true) blockers.push("generator_protocol_approval_boundary_missing");

  if (plan.activationPolicy?.requiresOutputValidation !== true) blockers.push("output_validation_missing");
  if (plan.activationPolicy?.requiresResultHash !== true) blockers.push("result_hash_missing");
  if (plan.activationPolicy?.requiresProtocolApprovedGeneratorVersion !== true) {
    blockers.push("protocol_approved_generator_version_boundary_missing");
  }
  if (plan.activationPolicy?.clientCanRegisterCanonRegion !== false) blockers.push("client_region_registration_allowed");
  if (plan.activationPolicy?.clientCanSettleLocation !== false) blockers.push("client_location_settlement_allowed");
  if (plan.activationPolicy?.clientCanMintRewards !== false) blockers.push("client_reward_minting_allowed");

  if (!Number.isInteger(plan.constraints?.chunkRadius) || plan.constraints.chunkRadius < 0) blockers.push("chunk_radius_invalid");
  if (!Number.isInteger(plan.constraints?.chunkSize) || plan.constraints.chunkSize < 2) blockers.push("chunk_size_invalid");
  if (!Number.isInteger(plan.constraints?.maxChunks) || plan.constraints.maxChunks <= 0) blockers.push("max_chunks_invalid");
  if (!Number.isInteger(plan.constraints?.minWalkableTiles) || plan.constraints.minWalkableTiles <= 0) {
    blockers.push("min_walkable_tiles_invalid");
  }
  if (!Number.isInteger(plan.constraints?.memoryBudgetBytes) || plan.constraints.memoryBudgetBytes <= 0) {
    blockers.push("memory_budget_invalid");
  }
  for (const anchorKind of PHASE12_REQUIRED_PROCEDURAL_ANCHOR_KINDS) {
    if (!plan.constraints?.requiredAnchorKinds?.includes(anchorKind)) blockers.push(`required_anchor_kind_missing:${anchorKind}`);
  }

  const output = buildPhase12ProceduralPreviewOutput(plan);
  const replayOutput = buildPhase12ProceduralPreviewOutput(plan);
  if (output.previewHash !== replayOutput.previewHash) blockers.push("procedural_preview_hash_not_deterministic");
  else checks.push("procedural_preview_hash_deterministic");
  if (output.chunks.length !== plan.expectedOutput?.chunkCount) blockers.push("generated_chunk_count_mismatch");
  else checks.push("procedural_preview_chunk_count_matches_plan");
  if (output.chunks.length > plan.constraints.maxChunks) blockers.push("generated_chunk_count_exceeds_max");
  if (output.tileCount !== plan.expectedOutput?.tileCount) blockers.push("generated_tile_count_mismatch");
  if (output.walkableTileCount < plan.constraints.minWalkableTiles) blockers.push("generated_tile_count_below_floor");
  if (output.memoryEstimateBytes > plan.constraints.memoryBudgetBytes) blockers.push("generated_memory_budget_exceeded");
  const missingAnchorKinds = PHASE12_REQUIRED_PROCEDURAL_ANCHOR_KINDS.filter((kind) => !output.anchorKinds.includes(kind));
  if (missingAnchorKinds.length > 0) blockers.push("generated_anchor_coverage_missing");
  else checks.push("procedural_preview_anchor_coverage_present");
  for (const warning of plan.expectedOutput?.warnings ?? []) {
    if (!output.warnings.includes(warning)) blockers.push(`expected_warning_missing:${warning}`);
  }
  if (output.canonicalAuthority !== false) blockers.push("output_claims_canonical_authority");
  if (output.settlementAuthority !== false) blockers.push("output_claims_settlement_authority");
  if (output.authority !== "PROCEDURAL_PREVIEW_OUTPUT_NOT_CANONICAL") blockers.push("output_authority_invalid");
  if (!SHA256_PATTERN.test(output.previewHash)) blockers.push("generated_result_hash_invalid");
  else checks.push("procedural_preview_result_hash_present");

  return finalizePhase12ProceduralPreviewReport({
    schemaVersion: "phase12.procedural_preview_check.v1",
    authority: "non_canonical_phase12_procedural_preview_validator",
    canonicalAuthority: false,
    settlementAuthority: false,
    status: blockers.length === 0 ? "passed" : "blocked",
    planPath,
    planId: plan.planId,
    generatorFingerprint: output.generatorFingerprint,
    chunkCount: output.chunks.length,
    tileCount: output.tileCount,
    walkableTileCount: output.walkableTileCount,
    anchorKinds: output.anchorKinds,
    memoryEstimateBytes: output.memoryEstimateBytes,
    previewHash: output.previewHash,
    blockers: Array.from(new Set(blockers)),
    warnings: output.warnings,
    checks,
  });
}

export function computePhase12ProceduralPreviewReportHash(
  report:
    | Phase12ProceduralPreviewReport
    | Omit<Phase12ProceduralPreviewReport, "reportHash">,
): string {
  const payload = { ...report } as Partial<Phase12ProceduralPreviewReport>;
  delete payload.reportHash;
  return stableHash(payload);
}

function finalizePhase12ProceduralPreviewReport(
  report: Omit<Phase12ProceduralPreviewReport, "reportHash">,
): Phase12ProceduralPreviewReport {
  return {
    ...report,
    reportHash: computePhase12ProceduralPreviewReportHash(report),
  };
}

export async function runPhase12ProceduralPreviewCli(
  argv = process.argv.slice(2),
  io: {
    readText?: (path: string) => Promise<string>;
    writeText?: (path: string, text: string) => Promise<void>;
    stdout?: (text: string) => void;
    stderr?: (text: string) => void;
  } = {},
): Promise<Phase12ProceduralPreviewReport> {
  const input = parseArgs(argv);
  const planPath = input.planPath ?? PHASE12_PROCEDURAL_PREVIEW_PLAN_PATH;
  const readText = io.readText ?? ((path) => readFile(path, "utf8"));
  const writeText = io.writeText ?? ((path, text) => writeFile(path, text, "utf8"));
  const stdout = io.stdout ?? ((text) => process.stdout.write(text));
  const stderr = io.stderr ?? ((text) => process.stderr.write(text));
  try {
    const report = evaluatePhase12ProceduralPreviewPlan(parsePhase12ProceduralPreviewPlan(await readText(planPath)), planPath);
    const rendered = JSON.stringify(report, null, input.pretty ? 2 : 0);
    if (input.outPath) await writeText(input.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    if (report.status !== "passed") stderr(`Phase 12 procedural preview ${report.status}: ${report.blockers.join(", ")}\n`);
    return report;
  } catch (error) {
    const report = finalizePhase12ProceduralPreviewReport({
      schemaVersion: "phase12.procedural_preview_check.v1",
      authority: "non_canonical_phase12_procedural_preview_validator",
      canonicalAuthority: false,
      settlementAuthority: false,
      status: "failed",
      planPath,
      chunkCount: 0,
      tileCount: 0,
      walkableTileCount: 0,
      anchorKinds: [],
      memoryEstimateBytes: 0,
      blockers: [`phase12_procedural_preview_failed:${messageFromError(error)}`],
      warnings: [],
      checks: [],
    });
    const rendered = JSON.stringify(report, null, input.pretty ? 2 : 0);
    if (input.outPath) await writeText(input.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    stderr(`Phase 12 procedural preview failed: ${messageFromError(error)}\n`);
    return report;
  }
}

export function computePhase12ProceduralPreviewGeneratorInputHash(plan: Phase12ProceduralPreviewPlan): string {
  return stableHash({
    schemaVersion: "phase12.procedural_preview_generator_input_hash.v1",
    planId: plan.planId,
    sourcePhase: plan.sourcePhase,
    sourceManifestRef: plan.sourceManifestRef,
    baseChunkRef: plan.baseChunkRef,
    generatorId: plan.generator?.generatorId,
    generatorVersion: plan.generator?.generatorVersion,
    seed: plan.generator?.seed,
    constraints: plan.constraints,
    expectedOutput: plan.expectedOutput,
  });
}

function buildChunk(plan: Phase12ProceduralPreviewPlan, chunkX: number, chunkY: number, chunkSize: number): Phase12ProceduralPreviewChunk {
  const terrain = plan.constraints.allowedTerrain;
  const safety = safetyForCoordinate(plan, chunkX, chunkY);
  const zoneId = `preview_${safety}_${chunkX}_${chunkY}`;
  const tiles: Phase12ProceduralPreviewChunk["tiles"] = [];
  for (let y = 0; y < chunkSize; y += 1) {
    for (let x = 0; x < chunkSize; x += 1) {
      const terrainIndex = deterministicInt(`${plan.generator.seed}:${chunkX}:${chunkY}:${x}:${y}:terrain`, terrain.length);
      const selectedTerrain = terrain[terrainIndex] ?? "grass";
      const edgeWall = x === 0 && y === 0 && safety !== "safe";
      tiles.push({
        x,
        y,
        terrain: edgeWall ? "wall" : selectedTerrain,
        blocked: edgeWall,
        interaction: interactionForTile(x, y, chunkSize, safety),
      });
    }
  }
  const anchors = [
    { anchorId: `${zoneId}_safe_return`, anchorKind: "safe_return", x: 0, y: chunkSize - 1, reviewAuthority: "validator_review_required" },
    { anchorId: `${zoneId}_encounter`, anchorKind: "encounter", x: chunkSize - 1, y: chunkSize - 1, reviewAuthority: "validator_review_required" },
    { anchorId: `${zoneId}_poi`, anchorKind: "poi", x: Math.floor(chunkSize / 2), y: Math.floor(chunkSize / 2), reviewAuthority: "content_review_required" },
    { anchorId: `${zoneId}_map_event`, anchorKind: "map_event", x: chunkSize - 1, y: 0, reviewAuthority: "governance_review_required" },
  ];
  const chunkWithoutHash = {
    chunkKey: `preview/dev_region_borderlands/${zoneId}/${chunkX}/${chunkY}/0`,
    coordinate: { chunkX, chunkY, layer: 0 as const },
    zoneId,
    safety,
    tiles,
    anchors,
  };
  return {
    ...chunkWithoutHash,
    contentHash: stableHash(chunkWithoutHash),
  };
}

function safetyForCoordinate(plan: Phase12ProceduralPreviewPlan, chunkX: number, chunkY: number): string {
  if (chunkX === 0 && chunkY === 0) return "safe";
  const options = plan.constraints.allowedSafety.filter((item) => item !== "safe");
  return options[deterministicInt(`${plan.generator.seed}:${chunkX}:${chunkY}:safety`, options.length)] ?? "hostile";
}

function interactionForTile(x: number, y: number, chunkSize: number, safety: string): string {
  if (x === chunkSize - 1 && y === chunkSize - 1) return `encounter_preview:${safety}`;
  if (x === chunkSize - 1 && y === 0) return "map_event_preview";
  if (x === Math.floor(chunkSize / 2) && y === Math.floor(chunkSize / 2)) return "poi_preview";
  return "none";
}

function generatorFingerprint(plan: Phase12ProceduralPreviewPlan): string {
  return stableHash({
    generatorId: plan.generator.generatorId,
    generatorVersion: plan.generator.generatorVersion,
    seed: plan.generator.seed,
    inputHash: plan.generator.inputHash,
  });
}

function deterministicInt(input: string, modulo: number): number {
  if (modulo <= 0) return 0;
  return Number.parseInt(createHash("sha256").update(input).digest("hex").slice(0, 8), 16) % modulo;
}

function parseArgs(argv: string[]): { planPath?: string; outPath?: string; pretty: boolean } {
  const input: { planPath?: string; outPath?: string; pretty: boolean } = { pretty: false };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--plan") input.planPath = requireValue(argv, ++index, arg);
    else if (arg === "--out") input.outPath = requireValue(argv, ++index, arg);
    else if (arg === "--pretty") input.pretty = true;
    else if (arg === "--help" || arg === "-h") {
      throw new Error("usage: npm run world:procedural-preview -- [--plan plan.json] [--out report.json] [--pretty]");
    } else {
      throw new Error(`unknown_arg:${arg}`);
    }
  }
  return input;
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
  runPhase12ProceduralPreviewCli().then((report) => {
    process.exitCode = report.status === "passed" ? 0 : 2;
  });
}
