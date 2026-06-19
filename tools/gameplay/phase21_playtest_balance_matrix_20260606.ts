import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

export const PHASE21_PLAYTEST_BALANCE_MATRIX_PATH =
  "content/gameplay-fixtures/phase21_playtest_balance_matrix_20260606.json";

const SHA256_PATTERN = /^sha256:[a-f0-9]{64}$/;

export const PHASE21_REQUIRED_PLAYTEST_SCENARIO_KINDS = [
  "origin_tutorial",
  "ranged_pressure",
  "melee_pressure",
  "status_control",
  "multi_objective",
  "nonlethal_resolution",
  "retreat_failure",
  "world_traversal",
] as const;

export interface Phase21PlaytestBalanceMatrix {
  schemaVersion: "phase21.playtest_balance_matrix.v1";
  matrixId: string;
  authority: "LOCAL_PLAYTEST_BALANCE_MATRIX_NOT_CANONICAL";
  canonicalAuthority: false;
  settlementAuthority: false;
  sourcePhases: string[];
  validationPolicy: {
    requiresDeterministicScenarioHash: boolean;
    requiresAllOriginFamilies: boolean;
    requiresCombatRpgWorldCoverage: boolean;
    requiresValidatorReviewForRewards: boolean;
    requiresIndexerReviewForProgression: boolean;
    clientCanApplyOfficialRewards: boolean;
    clientCanApplyOfficialProgression: boolean;
    clientCanSettleCanon: boolean;
  };
  requiredOriginFamilies: string[];
  requiredScenarioKinds: string[];
  metricBudgets: {
    minScenarioCount: number;
    maxPreviewRewardDelta: number;
    maxExpectedDownedUnits: number;
    maxExpectedTurnCount: number;
    minNonlethalScenarioCount: number;
    minWorldTraversalScenarioCount: number;
  };
  scenarios: Phase21PlaytestBalanceScenario[];
}

export interface Phase21PlaytestBalanceScenario {
  scenarioId: string;
  scenarioKind: string;
  phaseCoverage: string[];
  originFamilyCoverage: string[];
  startingAreaId: string;
  combatArchetype: string;
  rpgArchetype: string;
  worldArchetype: string;
  expectedTurnCount: number;
  expectedDownedUnits: number;
  previewRewardDelta: number;
  nonlethalAvailable: boolean;
  validatorReviewRequired: boolean;
  indexerProgressionReviewRequired: boolean;
  settlementRequiredBeforeOfficialReward: boolean;
  scenarioHash: string;
}

export interface Phase21PlaytestBalanceMatrixReport {
  schemaVersion: "phase21.playtest_balance_matrix_check.v1";
  authority: "non_canonical_playtest_balance_validator";
  canonicalAuthority: false;
  settlementAuthority: false;
  status: "passed" | "blocked" | "failed";
  matrixPath?: string;
  matrixId?: string;
  scenarioCount: number;
  coveredScenarioKinds: string[];
  missingScenarioKinds: string[];
  coveredOriginFamilies: string[];
  missingOriginFamilies: string[];
  duplicateScenarioIds: string[];
  nonlethalScenarioCount: number;
  worldTraversalScenarioCount: number;
  maxObservedPreviewRewardDelta: number;
  maxObservedExpectedDownedUnits: number;
  maxObservedExpectedTurnCount: number;
  blockers: string[];
  warnings: string[];
  checks: string[];
  matrixHash?: string;
  reportHash: string;
}

export function computePhase21PlaytestScenarioHash(scenario: Phase21PlaytestBalanceScenario): string {
  const { scenarioHash: _scenarioHash, ...unsignedScenario } = scenario;
  return stableHash(unsignedScenario);
}

export function parsePhase21PlaytestBalanceMatrix(text: string): Phase21PlaytestBalanceMatrix {
  const parsed = JSON.parse(text) as Phase21PlaytestBalanceMatrix;
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("playtest_balance_matrix_json_not_object");
  }
  return parsed;
}

export function evaluatePhase21PlaytestBalanceMatrix(
  matrix: Phase21PlaytestBalanceMatrix,
  matrixPath = PHASE21_PLAYTEST_BALANCE_MATRIX_PATH,
): Phase21PlaytestBalanceMatrixReport {
  const blockers: string[] = [];
  const warnings: string[] = [];
  const checks: string[] = [];
  const scenarios = Array.isArray(matrix.scenarios) ? matrix.scenarios : [];
  const budgets = matrix.metricBudgets ?? {};

  if (matrix.schemaVersion !== "phase21.playtest_balance_matrix.v1") blockers.push("matrix_schema_invalid");
  else checks.push("matrix_schema_valid");
  if (matrix.authority !== "LOCAL_PLAYTEST_BALANCE_MATRIX_NOT_CANONICAL") blockers.push("matrix_authority_invalid");
  else checks.push("matrix_authority_non_canonical");
  if (matrix.canonicalAuthority !== false) blockers.push("matrix_claims_canonical_authority");
  else checks.push("matrix_non_canonical");
  if (matrix.settlementAuthority !== false) blockers.push("matrix_claims_settlement_authority");
  else checks.push("matrix_non_settlement");
  for (const phase of ["10", "11", "12", "21"]) {
    if (!matrix.sourcePhases?.includes(phase)) blockers.push(`matrix_missing_source_phase:${phase}`);
  }
  if (blockers.every((blocker) => !blocker.startsWith("matrix_missing_source_phase:"))) checks.push("matrix_source_phases_present");

  if (matrix.validationPolicy?.requiresDeterministicScenarioHash !== true) blockers.push("matrix_policy_missing_deterministic_hash_requirement");
  if (matrix.validationPolicy?.requiresAllOriginFamilies !== true) blockers.push("matrix_policy_missing_origin_family_requirement");
  if (matrix.validationPolicy?.requiresCombatRpgWorldCoverage !== true) blockers.push("matrix_policy_missing_combat_rpg_world_requirement");
  if (matrix.validationPolicy?.requiresValidatorReviewForRewards !== true) blockers.push("matrix_policy_missing_validator_reward_review");
  if (matrix.validationPolicy?.requiresIndexerReviewForProgression !== true) blockers.push("matrix_policy_missing_indexer_progression_review");
  if (matrix.validationPolicy?.clientCanApplyOfficialRewards !== false) blockers.push("matrix_policy_allows_official_rewards");
  if (matrix.validationPolicy?.clientCanApplyOfficialProgression !== false) blockers.push("matrix_policy_allows_official_progression");
  if (matrix.validationPolicy?.clientCanSettleCanon !== false) blockers.push("matrix_policy_allows_client_settlement");

  const requiredOriginFamilies = Array.isArray(matrix.requiredOriginFamilies) ? matrix.requiredOriginFamilies : [];
  const coveredOriginFamilies = Array.from(new Set(scenarios.flatMap((scenario) => scenario.originFamilyCoverage ?? []))).sort();
  const missingOriginFamilies = requiredOriginFamilies.filter((origin) => !coveredOriginFamilies.includes(origin));
  if (missingOriginFamilies.length > 0) blockers.push("matrix_missing_origin_family_coverage");
  else checks.push("matrix_origin_family_coverage_complete");

  const requiredScenarioKinds = Array.isArray(matrix.requiredScenarioKinds)
    ? matrix.requiredScenarioKinds
    : [...PHASE21_REQUIRED_PLAYTEST_SCENARIO_KINDS];
  const coveredScenarioKinds = Array.from(new Set(scenarios.map((scenario) => scenario.scenarioKind))).sort();
  const missingScenarioKinds = requiredScenarioKinds.filter((kind) => !coveredScenarioKinds.includes(kind));
  if (missingScenarioKinds.length > 0) blockers.push("matrix_missing_scenario_kind_coverage");
  else checks.push("matrix_scenario_kind_coverage_complete");

  const duplicateScenarioIds = findDuplicates(scenarios.map((scenario) => scenario.scenarioId));
  if (duplicateScenarioIds.length > 0) blockers.push("matrix_duplicate_scenario_ids");
  else checks.push("matrix_scenario_ids_unique");

  const nonlethalScenarioCount = scenarios.filter((scenario) => scenario.nonlethalAvailable).length;
  const worldTraversalScenarioCount = scenarios.filter((scenario) => scenario.scenarioKind === "world_traversal").length;
  const maxObservedPreviewRewardDelta = maxNumber(scenarios.map((scenario) => scenario.previewRewardDelta));
  const maxObservedExpectedDownedUnits = maxNumber(scenarios.map((scenario) => scenario.expectedDownedUnits));
  const maxObservedExpectedTurnCount = maxNumber(scenarios.map((scenario) => scenario.expectedTurnCount));

  if (scenarios.length < Number(budgets.minScenarioCount ?? 0)) blockers.push("matrix_scenario_count_below_budget");
  else checks.push("matrix_scenario_count_budget_met");
  if (maxObservedPreviewRewardDelta > Number(budgets.maxPreviewRewardDelta ?? 0)) blockers.push("matrix_preview_reward_delta_over_budget");
  else checks.push("matrix_preview_reward_delta_within_budget");
  if (maxObservedExpectedDownedUnits > Number(budgets.maxExpectedDownedUnits ?? 0)) blockers.push("matrix_expected_downed_units_over_budget");
  else checks.push("matrix_expected_downed_units_within_budget");
  if (maxObservedExpectedTurnCount > Number(budgets.maxExpectedTurnCount ?? 0)) blockers.push("matrix_expected_turn_count_over_budget");
  else checks.push("matrix_expected_turn_count_within_budget");
  if (nonlethalScenarioCount < Number(budgets.minNonlethalScenarioCount ?? 0)) blockers.push("matrix_nonlethal_count_below_budget");
  else checks.push("matrix_nonlethal_count_budget_met");
  if (worldTraversalScenarioCount < Number(budgets.minWorldTraversalScenarioCount ?? 0)) {
    blockers.push("matrix_world_traversal_count_below_budget");
  } else checks.push("matrix_world_traversal_count_budget_met");

  for (const scenario of scenarios) {
    const prefix = `scenario:${scenario.scenarioId || "missing_id"}`;
    if (!scenario.scenarioId?.trim()) blockers.push(`${prefix}:id_missing`);
    if (!scenario.scenarioKind?.trim()) blockers.push(`${prefix}:kind_missing`);
    if (!Array.isArray(scenario.phaseCoverage) || scenario.phaseCoverage.length === 0) blockers.push(`${prefix}:phase_coverage_missing`);
    if (!Array.isArray(scenario.originFamilyCoverage) || scenario.originFamilyCoverage.length === 0) {
      blockers.push(`${prefix}:origin_family_coverage_missing`);
    }
    if (!scenario.startingAreaId?.trim()) blockers.push(`${prefix}:starting_area_missing`);
    if (!scenario.combatArchetype?.trim()) blockers.push(`${prefix}:combat_archetype_missing`);
    if (!scenario.rpgArchetype?.trim()) blockers.push(`${prefix}:rpg_archetype_missing`);
    if (!scenario.worldArchetype?.trim()) blockers.push(`${prefix}:world_archetype_missing`);
    if (!Number.isInteger(scenario.expectedTurnCount) || scenario.expectedTurnCount < 1) blockers.push(`${prefix}:expected_turn_count_invalid`);
    if (!Number.isInteger(scenario.expectedDownedUnits) || scenario.expectedDownedUnits < 0) blockers.push(`${prefix}:expected_downed_units_invalid`);
    if (!Number.isInteger(scenario.previewRewardDelta) || scenario.previewRewardDelta < 0) blockers.push(`${prefix}:preview_reward_delta_invalid`);
    if (scenario.validatorReviewRequired !== true) blockers.push(`${prefix}:validator_reward_review_missing`);
    if (scenario.indexerProgressionReviewRequired !== true) blockers.push(`${prefix}:indexer_progression_review_missing`);
    if (scenario.settlementRequiredBeforeOfficialReward !== true) blockers.push(`${prefix}:settlement_reward_boundary_missing`);
    if (!SHA256_PATTERN.test(scenario.scenarioHash ?? "")) blockers.push(`${prefix}:scenario_hash_invalid`);
    else if (scenario.scenarioHash !== computePhase21PlaytestScenarioHash(scenario)) {
      blockers.push(`${prefix}:scenario_hash_mismatch`);
    }
  }

  if (requiredOriginFamilies.length < 18) warnings.push("matrix_origin_family_list_smaller_than_canon_species_count");

  return finalizePhase21PlaytestBalanceMatrixReport({
    schemaVersion: "phase21.playtest_balance_matrix_check.v1",
    authority: "non_canonical_playtest_balance_validator",
    canonicalAuthority: false,
    settlementAuthority: false,
    status: blockers.length === 0 ? "passed" : "blocked",
    matrixPath,
    matrixId: matrix.matrixId,
    scenarioCount: scenarios.length,
    coveredScenarioKinds,
    missingScenarioKinds,
    coveredOriginFamilies,
    missingOriginFamilies,
    duplicateScenarioIds,
    nonlethalScenarioCount,
    worldTraversalScenarioCount,
    maxObservedPreviewRewardDelta,
    maxObservedExpectedDownedUnits,
    maxObservedExpectedTurnCount,
    blockers: Array.from(new Set(blockers)),
    warnings,
    checks,
    matrixHash: stableHash(matrix),
  });
}

export function computePhase21PlaytestBalanceMatrixReportHash(
  report:
    | Phase21PlaytestBalanceMatrixReport
    | Omit<Phase21PlaytestBalanceMatrixReport, "reportHash">,
): string {
  const payload = { ...report } as Partial<Phase21PlaytestBalanceMatrixReport>;
  delete payload.reportHash;
  return stableHash(payload);
}

function finalizePhase21PlaytestBalanceMatrixReport(
  report: Omit<Phase21PlaytestBalanceMatrixReport, "reportHash">,
): Phase21PlaytestBalanceMatrixReport {
  return {
    ...report,
    reportHash: computePhase21PlaytestBalanceMatrixReportHash(report),
  };
}

export async function runPhase21PlaytestBalanceMatrixCli(
  argv = process.argv.slice(2),
  io: {
    readText?: (path: string) => Promise<string>;
    writeText?: (path: string, text: string) => Promise<void>;
    stdout?: (text: string) => void;
    stderr?: (text: string) => void;
  } = {},
): Promise<Phase21PlaytestBalanceMatrixReport> {
  const input = parseArgs(argv);
  const readText = io.readText ?? ((path) => readFile(path, "utf8"));
  const writeText = io.writeText ?? ((path, text) => writeFile(path, text, "utf8"));
  const stdout = io.stdout ?? ((text) => process.stdout.write(text));
  const stderr = io.stderr ?? ((text) => process.stderr.write(text));
  const matrixPath = input.matrixPath ?? PHASE21_PLAYTEST_BALANCE_MATRIX_PATH;
  try {
    const matrix = parsePhase21PlaytestBalanceMatrix(await readText(matrixPath));
    const report = evaluatePhase21PlaytestBalanceMatrix(matrix, matrixPath);
    const rendered = JSON.stringify(report, null, input.pretty ? 2 : 0);
    if (input.outPath) await writeText(input.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    if (report.status !== "passed") stderr(`Phase 21 playtest balance ${report.status}: ${report.blockers.join(", ")}\n`);
    return report;
  } catch (error) {
    const report = finalizePhase21PlaytestBalanceMatrixReport({
      schemaVersion: "phase21.playtest_balance_matrix_check.v1",
      authority: "non_canonical_playtest_balance_validator",
      canonicalAuthority: false,
      settlementAuthority: false,
      status: "failed",
      matrixPath,
      scenarioCount: 0,
      coveredScenarioKinds: [],
      missingScenarioKinds: [...PHASE21_REQUIRED_PLAYTEST_SCENARIO_KINDS],
      coveredOriginFamilies: [],
      missingOriginFamilies: [],
      duplicateScenarioIds: [],
      nonlethalScenarioCount: 0,
      worldTraversalScenarioCount: 0,
      maxObservedPreviewRewardDelta: 0,
      maxObservedExpectedDownedUnits: 0,
      maxObservedExpectedTurnCount: 0,
      blockers: [`playtest_balance_matrix_failed:${messageFromError(error)}`],
      warnings: [],
      checks: [],
    });
    const rendered = JSON.stringify(report, null, input.pretty ? 2 : 0);
    if (input.outPath) await writeText(input.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    stderr(`Phase 21 playtest balance failed: ${messageFromError(error)}\n`);
    return report;
  }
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
      throw new Error("usage: npm run gameplay:playtest-balance -- --matrix <matrix.json> [--out report.json] [--pretty]");
    } else {
      throw new Error(`unknown_arg:${arg}`);
    }
  }
  return parsed;
}

function maxNumber(values: number[]): number {
  return values.reduce((max, value) => Math.max(max, Number(value) || 0), 0);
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
  runPhase21PlaytestBalanceMatrixCli().then((report) => {
    process.exitCode = report.status === "passed" ? 0 : 2;
  });
}
