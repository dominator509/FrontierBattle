import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

export const PHASE21_GAMEPLAY_BREADTH_MATRIX_PATH =
  "content/gameplay-fixtures/phase21_gameplay_breadth_matrix_20260606.json";

const SHA256_PATTERN = /^sha256:[a-f0-9]{64}$/;

export const PHASE21_REQUIRED_COMBAT_CASES = [
  "ranged_blocked_los",
  "melee_engagement",
  "status_dot_and_stun",
  "multi_objective_extract",
  "retreat_failure",
  "nonlethal_resolution",
] as const;

export const PHASE21_REQUIRED_RPG_LEGALITY_CASES = [
  "species_class_equipment_allowed",
  "species_equipment_restricted",
  "skill_requires_level",
  "preview_reward_noncanonical",
] as const;

export interface Phase21GameplayBreadthMatrix {
  schemaVersion: "phase21.gameplay_breadth_matrix.v1";
  matrixId: string;
  authority: "CLIENT_GAMEPLAY_FIXTURE_BREADTH_NOT_CANONICAL";
  canonicalAuthority: false;
  settlementAuthority: false;
  sourcePhases: string[];
  validationPolicy: {
    requiresDeterministicFixtureHash: boolean;
    requiresValidatorReviewForRewards: boolean;
    requiresIndexerReviewForProgression: boolean;
    clientCanApplyOfficialRewards: boolean;
    clientCanApplyOfficialProgression: boolean;
    clientCanSettleCanon: boolean;
  };
  combatCases: Phase21GameplayCombatCase[];
  rpgLegalityCases: Phase21GameplayRpgLegalityCase[];
}

export interface Phase21GameplayCombatCase {
  caseId: string;
  phase: "10";
  fixtureRef: string;
  scenarioKind: string;
  terrainProfile: string;
  expectedOutcome: string;
  commandTypes: string[];
  statusEffects: string[];
  objectiveTypes: string[];
  riskFlags: string[];
  reviewRequirements: string[];
  fixtureHash: string;
}

export interface Phase21GameplayRpgLegalityCase {
  caseId: string;
  phase: "11";
  speciesId: string;
  classId: string;
  equipmentRefs: string[];
  skillRefs: string[];
  level: number;
  expectedLegality: "allowed" | "blocked";
  balanceBand: string;
  reviewRequirements: string[];
  canonicalAuthority: false;
  fixtureHash: string;
}

export interface Phase21GameplayBreadthMatrixReport {
  schemaVersion: "phase21.gameplay_breadth_matrix_check.v1";
  authority: "non_canonical_gameplay_breadth_validator";
  canonicalAuthority: false;
  settlementAuthority: false;
  status: "passed" | "blocked" | "failed";
  matrixPath?: string;
  matrixId?: string;
  combatCaseCount: number;
  rpgLegalityCaseCount: number;
  coveredCombatCaseIds: string[];
  coveredRpgLegalityCaseIds: string[];
  missingCombatCaseIds: string[];
  missingRpgLegalityCaseIds: string[];
  duplicateCaseIds: string[];
  blockers: string[];
  warnings: string[];
  checks: string[];
  matrixHash?: string;
  reportHash: string;
}

export function computePhase21GameplayCombatFixtureHash(item: Phase21GameplayCombatCase): string {
  const { fixtureHash: _fixtureHash, ...unsignedCase } = item;
  return stableHash(unsignedCase);
}

export function computePhase21GameplayRpgLegalityFixtureHash(item: Phase21GameplayRpgLegalityCase): string {
  const { fixtureHash: _fixtureHash, ...unsignedCase } = item;
  return stableHash(unsignedCase);
}

export function parsePhase21GameplayBreadthMatrix(text: string): Phase21GameplayBreadthMatrix {
  const parsed = JSON.parse(text) as Phase21GameplayBreadthMatrix;
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("gameplay_breadth_matrix_json_not_object");
  }
  return parsed;
}

export function evaluatePhase21GameplayBreadthMatrix(
  matrix: Phase21GameplayBreadthMatrix,
  matrixPath = PHASE21_GAMEPLAY_BREADTH_MATRIX_PATH,
): Phase21GameplayBreadthMatrixReport {
  const blockers: string[] = [];
  const warnings: string[] = [];
  const checks: string[] = [];
  const combatCases = Array.isArray(matrix.combatCases) ? matrix.combatCases : [];
  const rpgLegalityCases = Array.isArray(matrix.rpgLegalityCases) ? matrix.rpgLegalityCases : [];

  if (matrix.schemaVersion !== "phase21.gameplay_breadth_matrix.v1") blockers.push("matrix_schema_invalid");
  else checks.push("matrix_schema_valid");
  if (matrix.authority !== "CLIENT_GAMEPLAY_FIXTURE_BREADTH_NOT_CANONICAL") {
    blockers.push("matrix_authority_invalid");
  } else checks.push("matrix_authority_non_canonical");
  if (matrix.canonicalAuthority !== false) blockers.push("matrix_claims_canonical_authority");
  else checks.push("matrix_non_canonical");
  if (matrix.settlementAuthority !== false) blockers.push("matrix_claims_settlement_authority");
  else checks.push("matrix_non_settlement");
  if (!matrix.sourcePhases?.includes("10") || !matrix.sourcePhases?.includes("11") || !matrix.sourcePhases?.includes("21")) {
    blockers.push("matrix_missing_required_source_phases");
  } else checks.push("matrix_source_phases_present");

  if (matrix.validationPolicy?.requiresDeterministicFixtureHash !== true) {
    blockers.push("matrix_policy_missing_deterministic_hash_requirement");
  }
  if (matrix.validationPolicy?.requiresValidatorReviewForRewards !== true) {
    blockers.push("matrix_policy_missing_validator_reward_review");
  }
  if (matrix.validationPolicy?.requiresIndexerReviewForProgression !== true) {
    blockers.push("matrix_policy_missing_indexer_progression_review");
  }
  if (matrix.validationPolicy?.clientCanApplyOfficialRewards !== false) {
    blockers.push("matrix_policy_allows_official_rewards");
  }
  if (matrix.validationPolicy?.clientCanApplyOfficialProgression !== false) {
    blockers.push("matrix_policy_allows_official_progression");
  }
  if (matrix.validationPolicy?.clientCanSettleCanon !== false) blockers.push("matrix_policy_allows_client_settlement");

  const coveredCombatCaseIds = combatCases.map((item) => item.caseId);
  const coveredRpgLegalityCaseIds = rpgLegalityCases.map((item) => item.caseId);
  const missingCombatCaseIds = PHASE21_REQUIRED_COMBAT_CASES.filter((id) => !coveredCombatCaseIds.includes(id));
  const missingRpgLegalityCaseIds = PHASE21_REQUIRED_RPG_LEGALITY_CASES.filter(
    (id) => !coveredRpgLegalityCaseIds.includes(id),
  );
  const duplicateCaseIds = findDuplicates([...coveredCombatCaseIds, ...coveredRpgLegalityCaseIds]);

  if (missingCombatCaseIds.length > 0) blockers.push("matrix_missing_required_combat_cases");
  else checks.push("matrix_required_combat_cases_present");
  if (missingRpgLegalityCaseIds.length > 0) blockers.push("matrix_missing_required_rpg_legality_cases");
  else checks.push("matrix_required_rpg_legality_cases_present");
  if (duplicateCaseIds.length > 0) blockers.push("matrix_duplicate_case_ids");

  for (const item of combatCases) {
    const prefix = `combat_case:${item.caseId || "missing_id"}`;
    if (item.phase !== "10") blockers.push(`${prefix}:phase_not_10`);
    if (!item.fixtureRef?.trim()) blockers.push(`${prefix}:fixture_ref_missing`);
    if (!item.scenarioKind?.trim()) blockers.push(`${prefix}:scenario_kind_missing`);
    if (!item.expectedOutcome?.trim()) blockers.push(`${prefix}:expected_outcome_missing`);
    if (!Array.isArray(item.commandTypes) || item.commandTypes.length === 0) blockers.push(`${prefix}:commands_missing`);
    if (!Array.isArray(item.objectiveTypes) || item.objectiveTypes.length === 0) blockers.push(`${prefix}:objectives_missing`);
    if (!item.riskFlags?.includes("validator_required_for_rewards")) blockers.push(`${prefix}:reward_review_flag_missing`);
    if (!item.riskFlags?.includes("no_settlement")) blockers.push(`${prefix}:no_settlement_flag_missing`);
    if (!item.reviewRequirements?.includes("anti_cheat_replay_required")) {
      blockers.push(`${prefix}:anti_cheat_replay_review_missing`);
    }
    if (!item.reviewRequirements?.includes("validator_review_for_rewards")) {
      blockers.push(`${prefix}:validator_reward_review_missing`);
    }
    if (!SHA256_PATTERN.test(item.fixtureHash ?? "")) blockers.push(`${prefix}:fixture_hash_invalid`);
    else if (item.fixtureHash !== computePhase21GameplayCombatFixtureHash(item)) {
      blockers.push(`${prefix}:fixture_hash_mismatch`);
    }
  }

  for (const item of rpgLegalityCases) {
    const prefix = `rpg_case:${item.caseId || "missing_id"}`;
    if (item.phase !== "11") blockers.push(`${prefix}:phase_not_11`);
    if (!item.speciesId?.trim()) blockers.push(`${prefix}:species_missing`);
    if (!item.classId?.trim()) blockers.push(`${prefix}:class_missing`);
    if (!Array.isArray(item.equipmentRefs) || item.equipmentRefs.length === 0) blockers.push(`${prefix}:equipment_missing`);
    if (!Array.isArray(item.skillRefs) || item.skillRefs.length === 0) blockers.push(`${prefix}:skills_missing`);
    if (!Number.isInteger(item.level) || item.level < 1) blockers.push(`${prefix}:level_invalid`);
    if (item.expectedLegality !== "allowed" && item.expectedLegality !== "blocked") {
      blockers.push(`${prefix}:expected_legality_invalid`);
    }
    if (!item.balanceBand?.trim()) blockers.push(`${prefix}:balance_band_missing`);
    if (item.canonicalAuthority !== false) blockers.push(`${prefix}:claims_canonical_authority`);
    if (!item.reviewRequirements?.includes("indexer_review_for_progression")) {
      blockers.push(`${prefix}:indexer_progression_review_missing`);
    }
    if (!item.reviewRequirements?.includes("validator_review_for_rewards")) {
      blockers.push(`${prefix}:validator_reward_review_missing`);
    }
    if (item.caseId === "preview_reward_noncanonical") {
      if (!item.reviewRequirements?.includes("settlement_required_before_official_reward")) {
        blockers.push(`${prefix}:settlement_reward_boundary_missing`);
      }
    }
    if (!SHA256_PATTERN.test(item.fixtureHash ?? "")) blockers.push(`${prefix}:fixture_hash_invalid`);
    else if (item.fixtureHash !== computePhase21GameplayRpgLegalityFixtureHash(item)) {
      blockers.push(`${prefix}:fixture_hash_mismatch`);
    }
  }

  if (combatCases.length > PHASE21_REQUIRED_COMBAT_CASES.length || rpgLegalityCases.length > PHASE21_REQUIRED_RPG_LEGALITY_CASES.length) {
    warnings.push("matrix_contains_extra_cases_for_future_breadth");
  }

  return finalizePhase21GameplayBreadthMatrixReport({
    schemaVersion: "phase21.gameplay_breadth_matrix_check.v1",
    authority: "non_canonical_gameplay_breadth_validator",
    canonicalAuthority: false,
    settlementAuthority: false,
    status: blockers.length === 0 ? "passed" : "blocked",
    matrixPath,
    matrixId: matrix.matrixId,
    combatCaseCount: combatCases.length,
    rpgLegalityCaseCount: rpgLegalityCases.length,
    coveredCombatCaseIds,
    coveredRpgLegalityCaseIds,
    missingCombatCaseIds,
    missingRpgLegalityCaseIds,
    duplicateCaseIds,
    blockers: Array.from(new Set(blockers)),
    warnings,
    checks,
    matrixHash: stableHash(matrix),
  });
}

export function computePhase21GameplayBreadthMatrixReportHash(
  report:
    | Phase21GameplayBreadthMatrixReport
    | Omit<Phase21GameplayBreadthMatrixReport, "reportHash">,
): string {
  const payload = { ...report } as Partial<Phase21GameplayBreadthMatrixReport>;
  delete payload.reportHash;
  return stableHash(payload);
}

function finalizePhase21GameplayBreadthMatrixReport(
  report: Omit<Phase21GameplayBreadthMatrixReport, "reportHash">,
): Phase21GameplayBreadthMatrixReport {
  return {
    ...report,
    reportHash: computePhase21GameplayBreadthMatrixReportHash(report),
  };
}

export async function runPhase21GameplayBreadthMatrixCli(
  argv = process.argv.slice(2),
  io: {
    readText?: (path: string) => Promise<string>;
    writeText?: (path: string, text: string) => Promise<void>;
    stdout?: (text: string) => void;
    stderr?: (text: string) => void;
  } = {},
): Promise<Phase21GameplayBreadthMatrixReport> {
  const input = parseArgs(argv);
  const readText = io.readText ?? ((path) => readFile(path, "utf8"));
  const writeText = io.writeText ?? ((path, text) => writeFile(path, text, "utf8"));
  const stdout = io.stdout ?? ((text) => process.stdout.write(text));
  const stderr = io.stderr ?? ((text) => process.stderr.write(text));
  const matrixPath = input.matrixPath ?? PHASE21_GAMEPLAY_BREADTH_MATRIX_PATH;
  try {
    const matrix = parsePhase21GameplayBreadthMatrix(await readText(matrixPath));
    const report = evaluatePhase21GameplayBreadthMatrix(matrix, matrixPath);
    const rendered = JSON.stringify(report, null, input.pretty ? 2 : 0);
    if (input.outPath) await writeText(input.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    if (report.status !== "passed") stderr(`Phase 21 gameplay breadth ${report.status}: ${report.blockers.join(", ")}\n`);
    return report;
  } catch (error) {
    const report = finalizePhase21GameplayBreadthMatrixReport({
      schemaVersion: "phase21.gameplay_breadth_matrix_check.v1",
      authority: "non_canonical_gameplay_breadth_validator",
      canonicalAuthority: false,
      settlementAuthority: false,
      status: "failed",
      matrixPath,
      combatCaseCount: 0,
      rpgLegalityCaseCount: 0,
      coveredCombatCaseIds: [],
      coveredRpgLegalityCaseIds: [],
      missingCombatCaseIds: [...PHASE21_REQUIRED_COMBAT_CASES],
      missingRpgLegalityCaseIds: [...PHASE21_REQUIRED_RPG_LEGALITY_CASES],
      duplicateCaseIds: [],
      blockers: [`gameplay_breadth_matrix_failed:${messageFromError(error)}`],
      warnings: [],
      checks: [],
    });
    const rendered = JSON.stringify(report, null, input.pretty ? 2 : 0);
    if (input.outPath) await writeText(input.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    stderr(`Phase 21 gameplay breadth failed: ${messageFromError(error)}\n`);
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
      throw new Error("usage: npm run gameplay:validate -- --matrix <matrix.json> [--out report.json] [--pretty]");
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
  runPhase21GameplayBreadthMatrixCli().then((report) => {
    process.exitCode = report.status === "passed" ? 0 : 2;
  });
}
