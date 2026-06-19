import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

export const PHASE11_RPG_BALANCE_MATRIX_PATH = "content/rpg-fixtures/phase11_rpg_balance_matrix_20260608.json";

const SHA256_PATTERN = /^sha256:[a-f0-9]{64}$/;

export const PHASE11_REQUIRED_RPG_BALANCE_CASES = [
  "origin_tutorial_level_two_award",
  "act_i_completion_midband_skill_point",
  "high_risk_pvp_reward_cap",
  "late_game_story_reward_cap",
  "noncombat_crafting_support_cadence",
] as const;

export interface Phase11RpgBalanceMatrix {
  schemaVersion: "phase11.rpg_balance_matrix.v1";
  matrixId: string;
  authority: "LOCAL_RPG_BALANCE_MATRIX_NOT_CANONICAL";
  canonicalAuthority: false;
  settlementAuthority: false;
  sourcePhases: string[];
  balancePolicy: {
    requiresXpRewardCaps: boolean;
    requiresLevelBandMultipliers: boolean;
    requiresSkillPointCadence: boolean;
    requiresSpeciesClassModifiers: boolean;
    requiresReputationCaps: boolean;
    requiresValidatorReviewForRewards: boolean;
    clientCanApplyOfficialProgression: boolean;
    clientCanApplyOfficialRewards: boolean;
    clientCanSettleEconomy: boolean;
  };
  tuning: {
    xpCurveFormula: "level * level * 100";
    maxLevel: number;
    maxXpAward: number;
    maxReputationDelta: number;
    skillPointEveryLevels: number;
    levelBandMultipliers: Record<string, number>;
  };
  cases: Phase11RpgBalanceCase[];
}

export interface Phase11RpgBalanceCase {
  caseId: string;
  speciesId: string;
  classId: string;
  startingLevel: number;
  startingXp: number;
  baseXp: number;
  levelBand: string;
  speciesModifier: number;
  classModifier: number;
  reputationDelta: number;
  expected: {
    awardedXp: number;
    afterXp: number;
    afterLevel: number;
    levelsGained: number;
    skillPointsAwarded: number;
    reputationDelta: number;
    withinCaps: boolean;
    officialRewardsAllowed: boolean;
  };
  reviewRequirements: string[];
  caseHash: string;
}

export function computePhase11RpgBalanceCaseHash(item: Phase11RpgBalanceCase): string {
  const { caseHash: _ignored, ...unsignedCase } = item;
  return stableHash(unsignedCase);
}

export interface Phase11RpgBalanceCaseResult {
  caseId: string;
  awardedXp: number;
  afterXp: number;
  afterLevel: number;
  levelsGained: number;
  skillPointsAwarded: number;
  reputationDelta: number;
  withinCaps: boolean;
  passed: boolean;
  errors: string[];
}

export interface Phase11RpgBalanceMatrixReport {
  schemaVersion: "phase11.rpg_balance_matrix_check.v1";
  authority: "non_canonical_rpg_balance_validator";
  canonicalAuthority: false;
  settlementAuthority: false;
  status: "passed" | "blocked" | "failed";
  matrixPath?: string;
  matrixId?: string;
  caseCount: number;
  coveredCaseIds: string[];
  missingCaseIds: string[];
  duplicateCaseIds: string[];
  maxObservedAwardedXp: number;
  maxObservedReputationDelta: number;
  results: Phase11RpgBalanceCaseResult[];
  blockers: string[];
  warnings: string[];
  checks: string[];
  matrixHash?: string;
  reportHash: string;
}

export function parsePhase11RpgBalanceMatrix(text: string): Phase11RpgBalanceMatrix {
  const parsed = JSON.parse(text) as Phase11RpgBalanceMatrix;
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("rpg_balance_matrix_json_not_object");
  }
  return parsed;
}

export function evaluatePhase11RpgBalanceMatrix(
  matrix: Phase11RpgBalanceMatrix,
  matrixPath = PHASE11_RPG_BALANCE_MATRIX_PATH,
): Phase11RpgBalanceMatrixReport {
  const blockers: string[] = [];
  const warnings = ["rpg_balance_matrix_is_local_fixture_only_not_production_balance_approval"];
  const checks: string[] = [];
  const cases = Array.isArray(matrix.cases) ? matrix.cases : [];

  if (matrix.schemaVersion !== "phase11.rpg_balance_matrix.v1") blockers.push("matrix_schema_invalid");
  else checks.push("matrix_schema_valid");
  if (matrix.authority !== "LOCAL_RPG_BALANCE_MATRIX_NOT_CANONICAL") blockers.push("matrix_authority_invalid");
  else checks.push("matrix_authority_non_canonical");
  if (matrix.canonicalAuthority !== false) blockers.push("matrix_claims_canonical_authority");
  else checks.push("matrix_non_canonical");
  if (matrix.settlementAuthority !== false) blockers.push("matrix_claims_settlement_authority");
  else checks.push("matrix_non_settlement");
  for (const phase of ["11", "21"]) {
    if (!matrix.sourcePhases?.includes(phase)) blockers.push(`matrix_missing_source_phase:${phase}`);
  }

  const policy = matrix.balancePolicy;
  if (policy?.requiresXpRewardCaps !== true) blockers.push("policy_missing_xp_reward_caps");
  if (policy?.requiresLevelBandMultipliers !== true) blockers.push("policy_missing_level_band_multipliers");
  if (policy?.requiresSkillPointCadence !== true) blockers.push("policy_missing_skill_point_cadence");
  if (policy?.requiresSpeciesClassModifiers !== true) blockers.push("policy_missing_species_class_modifiers");
  if (policy?.requiresReputationCaps !== true) blockers.push("policy_missing_reputation_caps");
  if (policy?.requiresValidatorReviewForRewards !== true) blockers.push("policy_missing_validator_reward_review");
  if (policy?.clientCanApplyOfficialProgression !== false) blockers.push("policy_allows_official_progression");
  if (policy?.clientCanApplyOfficialRewards !== false) blockers.push("policy_allows_official_rewards");
  if (policy?.clientCanSettleEconomy !== false) blockers.push("policy_allows_client_economy_settlement");

  if (matrix.tuning?.xpCurveFormula !== "level * level * 100") blockers.push("xp_curve_formula_drift");
  if (!Number.isInteger(matrix.tuning?.maxLevel) || matrix.tuning.maxLevel <= 0) blockers.push("max_level_invalid");
  if (!isFiniteNumber(matrix.tuning?.maxXpAward) || matrix.tuning.maxXpAward <= 0) blockers.push("max_xp_award_invalid");
  if (!isFiniteNumber(matrix.tuning?.maxReputationDelta) || matrix.tuning.maxReputationDelta <= 0) {
    blockers.push("max_reputation_delta_invalid");
  }
  if (!Number.isInteger(matrix.tuning?.skillPointEveryLevels) || matrix.tuning.skillPointEveryLevels <= 0) {
    blockers.push("skill_point_cadence_invalid");
  }

  const coveredCaseIds = cases.map((item) => item.caseId).filter(Boolean).sort();
  const missingCaseIds = PHASE11_REQUIRED_RPG_BALANCE_CASES.filter((caseId) => !coveredCaseIds.includes(caseId));
  const duplicateCaseIds = findDuplicates(cases.map((item) => item.caseId));
  if (missingCaseIds.length > 0) blockers.push("matrix_missing_required_rpg_balance_cases");
  else checks.push("matrix_required_rpg_balance_cases_present");
  if (duplicateCaseIds.length > 0) blockers.push("matrix_duplicate_case_ids");

  const results = cases.map((item) => evaluateCase(item, matrix));
  let maxObservedAwardedXp = 0;
  let maxObservedReputationDelta = 0;

  for (const item of cases) {
    const prefix = `case:${item.caseId || "missing_id"}`;
    if (!item.caseId?.trim()) blockers.push(`${prefix}:case_id_missing`);
    if (!item.speciesId?.trim()) blockers.push(`${prefix}:species_id_missing`);
    if (!item.classId?.trim()) blockers.push(`${prefix}:class_id_missing`);
    if (!Number.isInteger(item.startingLevel) || item.startingLevel < 1) blockers.push(`${prefix}:starting_level_invalid`);
    if (!Number.isInteger(item.startingXp) || item.startingXp < 0) blockers.push(`${prefix}:starting_xp_invalid`);
    if (!isFiniteNumber(item.baseXp) || item.baseXp < 0) blockers.push(`${prefix}:base_xp_invalid`);
    if (!item.levelBand?.trim()) blockers.push(`${prefix}:level_band_missing`);
    if (!isFiniteNumber(item.speciesModifier) || item.speciesModifier <= 0) blockers.push(`${prefix}:species_modifier_invalid`);
    if (!isFiniteNumber(item.classModifier) || item.classModifier <= 0) blockers.push(`${prefix}:class_modifier_invalid`);
    if (!SHA256_PATTERN.test(item.caseHash ?? "")) blockers.push(`${prefix}:case_hash_invalid`);
    else {
      const expectedCaseHash = computePhase11RpgBalanceCaseHash(item);
      if (item.caseHash !== expectedCaseHash) blockers.push(`${prefix}:case_hash_mismatch`);
    }
    if (item.expected?.officialRewardsAllowed !== false) blockers.push(`${prefix}:official_reward_boundary_missing`);
    for (const requirement of [
      "validator_review_for_rewards",
      "indexer_review_for_progression",
      "settlement_required_before_official_reward",
    ]) {
      if (!item.reviewRequirements?.includes(requirement)) blockers.push(`${prefix}:${requirement}_missing`);
    }
  }

  for (const result of results) {
    maxObservedAwardedXp = Math.max(maxObservedAwardedXp, result.awardedXp);
    maxObservedReputationDelta = Math.max(maxObservedReputationDelta, result.reputationDelta);
    if (!result.passed) blockers.push(`case_failed:${result.caseId}:${result.errors.join("|")}`);
  }
  if (results.every((result) => result.awardedXp <= matrix.tuning.maxXpAward)) checks.push("xp_reward_caps_enforced");
  if (results.every((result) => result.reputationDelta <= matrix.tuning.maxReputationDelta)) {
    checks.push("reputation_caps_enforced");
  }
  if (results.some((result) => result.skillPointsAwarded > 0)) checks.push("skill_point_cadence_exercised");
  if (results.every((result) => result.withinCaps)) checks.push("rpg_balance_outputs_within_caps");

  const uniqueBlockers = [...new Set(blockers)];
  return finalizePhase11RpgBalanceMatrixReport({
    schemaVersion: "phase11.rpg_balance_matrix_check.v1",
    authority: "non_canonical_rpg_balance_validator",
    canonicalAuthority: false,
    settlementAuthority: false,
    status: uniqueBlockers.length === 0 ? "passed" : "blocked",
    matrixPath,
    matrixId: matrix.matrixId,
    caseCount: cases.length,
    coveredCaseIds,
    missingCaseIds,
    duplicateCaseIds,
    maxObservedAwardedXp,
    maxObservedReputationDelta,
    results,
    blockers: uniqueBlockers,
    warnings,
    checks: [...new Set(checks)],
    matrixHash: stableHash(matrix),
  });
}

export function computePhase11RpgBalanceMatrixReportHash(
  report:
    | Phase11RpgBalanceMatrixReport
    | Omit<Phase11RpgBalanceMatrixReport, "reportHash">,
): string {
  const payload = { ...report } as Partial<Phase11RpgBalanceMatrixReport>;
  delete payload.reportHash;
  return stableHash(payload);
}

function finalizePhase11RpgBalanceMatrixReport(
  report: Omit<Phase11RpgBalanceMatrixReport, "reportHash">,
): Phase11RpgBalanceMatrixReport {
  return {
    ...report,
    reportHash: computePhase11RpgBalanceMatrixReportHash(report),
  };
}

export async function runPhase11RpgBalanceMatrixCli(
  argv = process.argv.slice(2),
  io: {
    readText?: (path: string) => Promise<string>;
    writeText?: (path: string, text: string) => Promise<void>;
    stdout?: (text: string) => void;
    stderr?: (text: string) => void;
  } = {},
): Promise<Phase11RpgBalanceMatrixReport> {
  const options = parseArgs(argv);
  const matrixPath = options.matrixPath ?? PHASE11_RPG_BALANCE_MATRIX_PATH;
  const readText = io.readText ?? ((path) => readFile(path, "utf8"));
  const writeText = io.writeText ?? ((path, text) => writeFile(path, text, "utf8"));
  const stdout = io.stdout ?? ((text) => process.stdout.write(text));
  const stderr = io.stderr ?? ((text) => process.stderr.write(text));
  try {
    const matrix = parsePhase11RpgBalanceMatrix(await readText(matrixPath));
    const report = evaluatePhase11RpgBalanceMatrix(matrix, matrixPath);
    const rendered = JSON.stringify(report, null, options.pretty ? 2 : 0);
    if (options.outPath) await writeText(options.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    if (report.status !== "passed") stderr(`Phase 11 RPG balance matrix ${report.status}: ${report.blockers.join(", ")}\n`);
    return report;
  } catch (error) {
    const report = finalizePhase11RpgBalanceMatrixReport({
      schemaVersion: "phase11.rpg_balance_matrix_check.v1",
      authority: "non_canonical_rpg_balance_validator",
      canonicalAuthority: false,
      settlementAuthority: false,
      status: "failed",
      matrixPath,
      caseCount: 0,
      coveredCaseIds: [],
      missingCaseIds: [...PHASE11_REQUIRED_RPG_BALANCE_CASES],
      duplicateCaseIds: [],
      maxObservedAwardedXp: 0,
      maxObservedReputationDelta: 0,
      results: [],
      blockers: [`phase11_rpg_balance_matrix_failed:${messageFromError(error)}`],
      warnings: [],
      checks: [],
    });
    const rendered = JSON.stringify(report, null, options.pretty ? 2 : 0);
    if (options.outPath) await writeText(options.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    stderr(`Phase 11 RPG balance matrix failed: ${messageFromError(error)}\n`);
    return report;
  }
}

function evaluateCase(item: Phase11RpgBalanceCase, matrix: Phase11RpgBalanceMatrix): Phase11RpgBalanceCaseResult {
  const errors: string[] = [];
  const levelBandMultiplier = matrix.tuning?.levelBandMultipliers?.[item.levelBand] ?? Number.NaN;
  const uncappedXp = Math.round(item.baseXp * levelBandMultiplier * item.speciesModifier * item.classModifier);
  const awardedXp = Math.min(matrix.tuning.maxXpAward, Math.max(0, uncappedXp));
  const afterXp = item.startingXp + awardedXp;
  const afterLevel = levelForXp(afterXp, matrix.tuning.maxLevel);
  const levelsGained = Math.max(0, afterLevel - item.startingLevel);
  const skillPointsAwarded = Math.floor((afterLevel - 1) / matrix.tuning.skillPointEveryLevels) -
    Math.floor((item.startingLevel - 1) / matrix.tuning.skillPointEveryLevels);
  const reputationDelta = Math.min(matrix.tuning.maxReputationDelta, Math.max(0, item.reputationDelta));
  const withinCaps = awardedXp <= matrix.tuning.maxXpAward && reputationDelta <= matrix.tuning.maxReputationDelta;

  if (!Number.isFinite(levelBandMultiplier)) errors.push("level_band_multiplier_missing");
  if (item.expected?.awardedXp !== awardedXp) errors.push("awarded_xp_mismatch");
  if (item.expected?.afterXp !== afterXp) errors.push("after_xp_mismatch");
  if (item.expected?.afterLevel !== afterLevel) errors.push("after_level_mismatch");
  if (item.expected?.levelsGained !== levelsGained) errors.push("levels_gained_mismatch");
  if (item.expected?.skillPointsAwarded !== skillPointsAwarded) errors.push("skill_points_mismatch");
  if (item.expected?.reputationDelta !== reputationDelta) errors.push("reputation_delta_mismatch");
  if (item.expected?.withinCaps !== withinCaps) errors.push("within_caps_mismatch");
  if (item.expected?.officialRewardsAllowed !== false) errors.push("official_reward_boundary_missing");

  return {
    caseId: item.caseId,
    awardedXp,
    afterXp,
    afterLevel,
    levelsGained,
    skillPointsAwarded,
    reputationDelta,
    withinCaps,
    passed: errors.length === 0,
    errors,
  };
}

function levelForXp(xp: number, maxLevel: number): number {
  let level = 1;
  for (let candidate = 1; candidate <= maxLevel; candidate += 1) {
    if (xp >= candidate * candidate * 100) level = candidate;
  }
  return level;
}

function parseArgs(argv: string[]): { matrixPath?: string; outPath?: string; pretty: boolean } {
  const input: { matrixPath?: string; outPath?: string; pretty: boolean } = { pretty: false };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--matrix") input.matrixPath = requireValue(argv, ++index, arg);
    else if (arg === "--out") input.outPath = requireValue(argv, ++index, arg);
    else if (arg === "--pretty") input.pretty = true;
    else if (arg === "--help" || arg === "-h") {
      throw new Error("usage: npm run rpg:balance-matrix -- [--matrix matrix.json] [--out report.json] [--pretty]");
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

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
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
  runPhase11RpgBalanceMatrixCli().then((report) => {
    process.exitCode = report.status === "passed" ? 0 : 2;
  });
}
