import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import {
  evaluatePhase15AccountDeviceSessionRiskPolicy,
  type Phase15RiskPolicyCommandConfirmation,
  type Phase15RiskPolicyPairEvent,
  type Phase15RiskPolicyParticipant,
} from "../../networking/anti-cheat/phase15_account_device_session_risk_policy_20260601";
import type { Phase15SessionType } from "../../networking/session-runtime/phase15_session_runtime_20260527";

export const PHASE11_PVP_ANTI_FARM_XP_MATRIX_PATH =
  "content/rpg-fixtures/phase11_pvp_anti_farm_xp_matrix_20260608.json";

export const PHASE11_REQUIRED_PVP_ANTI_FARM_XP_CASES = [
  "ranked_pvp_clean_xp_review",
  "lootable_arena_repeated_pair_xp_quarantine",
  "hostile_zone_restricted_trust_xp_hold",
] as const;

const REQUIRED_REVIEW_REQUIREMENTS = [
  "anti_cheat_replay_required",
  "validator_review_for_rewards",
  "indexer_review_for_progression",
  "settlement_required_before_official_reward",
  "pair_event_anti_farm_check",
  "device_session_risk_check",
] as const;

const PVP_SESSION_TYPES = new Set<Phase15SessionType>([
  "friendly_pvp",
  "ranked_pvp",
  "lootable_arena",
  "hostile_zone_pvp",
  "bounty_pursuit",
]);

export type Phase11PvpAntiFarmDecision = "review_required" | "hold_for_review" | "quarantine_xp";

export interface Phase11PvpAntiFarmXpMatrix {
  schemaVersion: "phase11.pvp_anti_farm_xp_matrix.v1";
  matrixId: string;
  authority: "LOCAL_PVP_ANTI_FARM_XP_MATRIX_NOT_CANONICAL";
  canonicalAuthority: false;
  settlementAuthority: false;
  sourcePhases: string[];
  policy: {
    requiresReplayValidation: boolean;
    requiresValidatorReviewForRewards: boolean;
    requiresIndexerReviewForProgression: boolean;
    requiresSettlementBeforeOfficialXp: boolean;
    requiresPairEventAntiFarm: boolean;
    requiresDeviceSessionRiskReview: boolean;
    clientCanApplyOfficialXp: boolean;
    clientCanBypassAntiFarm: boolean;
    clientCanSettleRewards: boolean;
  };
  thresholds: {
    highValueXpThreshold: number;
    repeatedPairEventThreshold: number;
    maxPreviewXpWhenClean: number;
    maxPreviewXpWhenReviewRequired: number;
  };
  cases: Phase11PvpAntiFarmXpCase[];
}

export interface Phase11PvpAntiFarmXpCase {
  caseId: string;
  sessionId: string;
  sessionType: Phase15SessionType;
  participants: Phase15RiskPolicyParticipant[];
  pairEvents: Phase15RiskPolicyPairEvent[];
  commandConfirmations: Phase15RiskPolicyCommandConfirmation[];
  requestedXp: number;
  expectedPreviewXp: number;
  expectedAntiFarmDecision: Phase11PvpAntiFarmDecision;
  expectedRiskFlags: string[];
  reviewRequirements: string[];
  officialXpAllowed: false;
}

export interface Phase11PvpAntiFarmXpCaseReport {
  caseId: string;
  sessionId: string;
  sessionType: Phase15SessionType;
  requestedXp: number;
  previewXp: number;
  officialXpAllowed: false;
  antiFarmDecision: Phase11PvpAntiFarmDecision;
  repeatedPairEvents: number;
  riskFlags: string[];
  riskPolicyMode: "advisory" | "standard" | "strict" | "quarantine";
  blockers: string[];
  checks: string[];
}

export interface Phase11PvpAntiFarmXpMatrixReport {
  schemaVersion: "phase11.pvp_anti_farm_xp_matrix_check.v1";
  authority: "non_canonical_pvp_anti_farm_xp_validator";
  canonicalAuthority: false;
  settlementAuthority: false;
  status: "passed" | "blocked" | "failed";
  matrixPath?: string;
  matrixId?: string;
  caseCount: number;
  coveredCaseIds: string[];
  missingCaseIds: string[];
  duplicateCaseIds: string[];
  maxRequestedXp: number;
  maxPreviewXp: number;
  caseReports: Phase11PvpAntiFarmXpCaseReport[];
  blockers: string[];
  warnings: string[];
  checks: string[];
  matrixHash?: string;
  reportHash: string;
}

export function parsePhase11PvpAntiFarmXpMatrix(text: string): Phase11PvpAntiFarmXpMatrix {
  const parsed = JSON.parse(text) as Phase11PvpAntiFarmXpMatrix;
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("pvp_anti_farm_xp_matrix_json_not_object");
  return parsed;
}

export function evaluatePhase11PvpAntiFarmXpMatrix(
  matrix: Phase11PvpAntiFarmXpMatrix,
  matrixPath = PHASE11_PVP_ANTI_FARM_XP_MATRIX_PATH,
): Phase11PvpAntiFarmXpMatrixReport {
  const blockers: string[] = [];
  const checks: string[] = [];
  const warnings = [
    "pvp_anti_farm_xp_matrix_is_local_validator_evidence_not_official_xp",
    "official_pvp_xp_requires_validator_indexer_and_settlement_review",
  ];
  const cases = Array.isArray(matrix.cases) ? matrix.cases : [];

  if (matrix.schemaVersion !== "phase11.pvp_anti_farm_xp_matrix.v1") blockers.push("matrix_schema_invalid");
  else checks.push("matrix_schema_valid");
  if (matrix.authority !== "LOCAL_PVP_ANTI_FARM_XP_MATRIX_NOT_CANONICAL") blockers.push("matrix_authority_invalid");
  else checks.push("matrix_authority_non_canonical");
  if (matrix.canonicalAuthority !== false) blockers.push("matrix_claims_canonical_authority");
  else checks.push("matrix_no_canon_authority");
  if (matrix.settlementAuthority !== false) blockers.push("matrix_claims_settlement_authority");
  else checks.push("matrix_no_settlement_authority");
  for (const phase of ["11", "15", "21"]) {
    if (!matrix.sourcePhases?.includes(phase)) blockers.push(`matrix_missing_source_phase:${phase}`);
  }

  const policy = matrix.policy;
  if (policy?.requiresReplayValidation !== true) blockers.push("policy_missing_replay_validation");
  if (policy?.requiresValidatorReviewForRewards !== true) blockers.push("policy_missing_validator_reward_review");
  if (policy?.requiresIndexerReviewForProgression !== true) blockers.push("policy_missing_indexer_progression_review");
  if (policy?.requiresSettlementBeforeOfficialXp !== true) blockers.push("policy_missing_settlement_before_official_xp");
  if (policy?.requiresPairEventAntiFarm !== true) blockers.push("policy_missing_pair_event_anti_farm");
  if (policy?.requiresDeviceSessionRiskReview !== true) blockers.push("policy_missing_device_session_risk_review");
  if (policy?.clientCanApplyOfficialXp !== false) blockers.push("policy_allows_client_official_xp");
  if (policy?.clientCanBypassAntiFarm !== false) blockers.push("policy_allows_client_anti_farm_bypass");
  if (policy?.clientCanSettleRewards !== false) blockers.push("policy_allows_client_reward_settlement");

  if (!isPositiveInteger(matrix.thresholds?.highValueXpThreshold)) blockers.push("high_value_xp_threshold_invalid");
  if (!isPositiveInteger(matrix.thresholds?.repeatedPairEventThreshold)) blockers.push("repeated_pair_event_threshold_invalid");
  if (!isPositiveInteger(matrix.thresholds?.maxPreviewXpWhenClean)) blockers.push("max_preview_xp_when_clean_invalid");
  if (!isPositiveInteger(matrix.thresholds?.maxPreviewXpWhenReviewRequired)) {
    blockers.push("max_preview_xp_when_review_required_invalid");
  }

  const coveredCaseIds = cases.map((item) => item.caseId).filter(Boolean).sort();
  const missingCaseIds = PHASE11_REQUIRED_PVP_ANTI_FARM_XP_CASES.filter((caseId) => !coveredCaseIds.includes(caseId));
  const duplicateCaseIds = findDuplicates(cases.map((item) => item.caseId));
  if (missingCaseIds.length > 0) blockers.push("matrix_missing_required_pvp_anti_farm_xp_cases");
  else checks.push("matrix_required_pvp_anti_farm_xp_cases_present");
  if (duplicateCaseIds.length > 0) blockers.push("matrix_duplicate_case_ids");

  const caseReports = cases.map((item) => evaluateCase(item, matrix));
  for (const report of caseReports) blockers.push(...report.blockers);

  if (caseReports.some((item) => item.antiFarmDecision === "quarantine_xp")) checks.push("pvp_xp_repeated_pair_quarantine_covered");
  if (caseReports.some((item) => item.antiFarmDecision === "hold_for_review")) checks.push("pvp_xp_high_value_hold_covered");
  if (caseReports.some((item) => item.antiFarmDecision === "review_required")) checks.push("pvp_xp_clean_review_path_covered");
  if (caseReports.every((item) => item.officialXpAllowed === false)) checks.push("pvp_xp_official_reward_boundary_preserved");
  if (caseReports.every((item) => item.previewXp <= matrix.thresholds.maxPreviewXpWhenClean)) checks.push("pvp_xp_preview_caps_enforced");

  const uniqueBlockers = [...new Set(blockers)];
  return finalizePhase11PvpAntiFarmXpMatrixReport({
    schemaVersion: "phase11.pvp_anti_farm_xp_matrix_check.v1",
    authority: "non_canonical_pvp_anti_farm_xp_validator",
    canonicalAuthority: false,
    settlementAuthority: false,
    status: uniqueBlockers.length === 0 ? "passed" : "blocked",
    matrixPath,
    matrixId: matrix.matrixId,
    caseCount: cases.length,
    coveredCaseIds,
    missingCaseIds,
    duplicateCaseIds,
    maxRequestedXp: Math.max(0, ...caseReports.map((item) => item.requestedXp)),
    maxPreviewXp: Math.max(0, ...caseReports.map((item) => item.previewXp)),
    caseReports,
    blockers: uniqueBlockers,
    warnings,
    checks: [...new Set(checks)].sort(),
    matrixHash: stableHash(matrix),
  });
}

export function computePhase11PvpAntiFarmXpMatrixReportHash(
  report:
    | Phase11PvpAntiFarmXpMatrixReport
    | Omit<Phase11PvpAntiFarmXpMatrixReport, "reportHash">,
): string {
  const payload = { ...report } as Partial<Phase11PvpAntiFarmXpMatrixReport>;
  delete payload.reportHash;
  return stableHash(payload);
}

function finalizePhase11PvpAntiFarmXpMatrixReport(
  report: Omit<Phase11PvpAntiFarmXpMatrixReport, "reportHash">,
): Phase11PvpAntiFarmXpMatrixReport {
  return {
    ...report,
    reportHash: computePhase11PvpAntiFarmXpMatrixReportHash(report),
  };
}

export async function runPhase11PvpAntiFarmXpMatrixCli(
  argv = process.argv.slice(2),
  io: {
    readText?: (path: string) => Promise<string>;
    writeText?: (path: string, text: string) => Promise<void>;
    stdout?: (text: string) => void;
    stderr?: (text: string) => void;
  } = {},
): Promise<Phase11PvpAntiFarmXpMatrixReport> {
  const options = parseArgs(argv);
  const matrixPath = options.matrixPath ?? PHASE11_PVP_ANTI_FARM_XP_MATRIX_PATH;
  const readText = io.readText ?? ((path) => readFile(path, "utf8"));
  const writeText = io.writeText ?? ((path, text) => writeFile(path, text, "utf8"));
  const stdout = io.stdout ?? ((text) => process.stdout.write(text));
  const stderr = io.stderr ?? ((text) => process.stderr.write(text));
  try {
    const matrix = parsePhase11PvpAntiFarmXpMatrix(await readText(matrixPath));
    const report = evaluatePhase11PvpAntiFarmXpMatrix(matrix, matrixPath);
    const rendered = JSON.stringify(report, null, options.pretty ? 2 : 0);
    if (options.outPath) await writeText(options.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    if (report.status !== "passed") stderr(`Phase 11 PvP anti-farm XP matrix ${report.status}: ${report.blockers.join(", ")}\n`);
    return report;
  } catch (error) {
    const report = finalizePhase11PvpAntiFarmXpMatrixReport({
      schemaVersion: "phase11.pvp_anti_farm_xp_matrix_check.v1",
      authority: "non_canonical_pvp_anti_farm_xp_validator",
      canonicalAuthority: false,
      settlementAuthority: false,
      status: "failed",
      matrixPath,
      caseCount: 0,
      coveredCaseIds: [],
      missingCaseIds: [...PHASE11_REQUIRED_PVP_ANTI_FARM_XP_CASES],
      duplicateCaseIds: [],
      maxRequestedXp: 0,
      maxPreviewXp: 0,
      caseReports: [],
      blockers: [`phase11_pvp_anti_farm_xp_matrix_failed:${messageFromError(error)}`],
      warnings: [],
      checks: [],
    });
    const rendered = JSON.stringify(report, null, options.pretty ? 2 : 0);
    if (options.outPath) await writeText(options.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    stderr(`Phase 11 PvP anti-farm XP matrix failed: ${messageFromError(error)}\n`);
    return report;
  }
}

function evaluateCase(
  item: Phase11PvpAntiFarmXpCase,
  matrix: Phase11PvpAntiFarmXpMatrix,
): Phase11PvpAntiFarmXpCaseReport {
  const blockers: string[] = [];
  const checks: string[] = [];
  const prefix = `pvp_anti_farm_case:${item.caseId || "missing_id"}`;

  if (!item.caseId?.trim()) blockers.push(`${prefix}:case_id_missing`);
  if (!item.sessionId?.trim()) blockers.push(`${prefix}:session_id_missing`);
  if (!PVP_SESSION_TYPES.has(item.sessionType)) blockers.push(`${prefix}:session_type_not_pvp`);
  if (!Number.isInteger(item.requestedXp) || item.requestedXp < 0) blockers.push(`${prefix}:requested_xp_invalid`);
  if (item.officialXpAllowed !== false) blockers.push(`${prefix}:official_xp_boundary_missing`);
  for (const requirement of REQUIRED_REVIEW_REQUIREMENTS) {
    if (!item.reviewRequirements?.includes(requirement)) blockers.push(`${prefix}:review_requirement_missing:${requirement}`);
  }

  const riskDecision = evaluatePhase15AccountDeviceSessionRiskPolicy(
    {
      highValueRewardThreshold: matrix.thresholds.highValueXpThreshold,
      repeatedPairEventThreshold: matrix.thresholds.repeatedPairEventThreshold,
      blockedAccounts: [],
      requiredConfirmationsBySessionType: {
        ranked_pvp: ["pvp_exposure"],
        lootable_arena: ["lootable_match", "at_risk_inventory"],
        hostile_zone_pvp: ["hostile_zone", "corpse_ghost_risk"],
        bounty_pursuit: ["bounty_exception", "pvp_exposure"],
      },
    },
    {
      sessionId: item.sessionId,
      sessionType: item.sessionType,
      participants: item.participants,
      rewardAttemptValue: item.requestedXp,
      pairEvents: item.pairEvents,
      commandConfirmations: item.commandConfirmations,
    },
  );
  const flags = new Set(riskDecision.riskFlags);
  let antiFarmDecision: Phase11PvpAntiFarmDecision = "review_required";
  if (
    riskDecision.duplicateDeviceSessionRisk ||
    riskDecision.repeatedPairEvents >= matrix.thresholds.repeatedPairEventThreshold ||
    riskDecision.missingRiskConfirmations.length > 0
  ) {
    antiFarmDecision = "quarantine_xp";
    flags.add("pvp_xp_anti_farm_quarantine");
  } else if (riskDecision.highValueRewardAttempt || flags.has("restricted_trust_tier_present")) {
    antiFarmDecision = "hold_for_review";
    flags.add("pvp_xp_anti_farm_hold");
  }

  const previewXp =
    antiFarmDecision === "quarantine_xp"
      ? 0
      : antiFarmDecision === "hold_for_review"
        ? Math.min(item.requestedXp, matrix.thresholds.maxPreviewXpWhenReviewRequired)
        : Math.min(item.requestedXp, matrix.thresholds.maxPreviewXpWhenClean);

  const riskFlags = [...flags].sort();
  if (previewXp !== item.expectedPreviewXp) blockers.push(`${prefix}:preview_xp_mismatch`);
  if (antiFarmDecision !== item.expectedAntiFarmDecision) blockers.push(`${prefix}:anti_farm_decision_mismatch`);
  for (const expectedFlag of item.expectedRiskFlags ?? []) {
    if (!riskFlags.includes(expectedFlag)) blockers.push(`${prefix}:expected_risk_flag_missing:${expectedFlag}`);
  }
  if (antiFarmDecision === "quarantine_xp" && previewXp !== 0) blockers.push(`${prefix}:quarantined_xp_not_zero`);
  if (antiFarmDecision !== "quarantine_xp" && previewXp > matrix.thresholds.maxPreviewXpWhenClean) {
    blockers.push(`${prefix}:preview_xp_over_clean_cap`);
  }
  if (antiFarmDecision === "hold_for_review" && previewXp > matrix.thresholds.maxPreviewXpWhenReviewRequired) {
    blockers.push(`${prefix}:review_preview_xp_over_hold_cap`);
  }

  checks.push("phase15_risk_policy_decision_bound");
  checks.push("pvp_xp_reward_non_canonical");
  checks.push(`pvp_xp_anti_farm_decision:${antiFarmDecision}`);
  if (riskDecision.checks.includes("account_pair_event_graph_evaluated")) checks.push("pair_event_anti_farm_graph_evaluated");
  if (riskDecision.checks.includes("command_level_confirmations_evaluated")) checks.push("risk_confirmation_commands_evaluated");

  return {
    caseId: item.caseId,
    sessionId: item.sessionId,
    sessionType: item.sessionType,
    requestedXp: item.requestedXp,
    previewXp,
    officialXpAllowed: false,
    antiFarmDecision,
    repeatedPairEvents: riskDecision.repeatedPairEvents,
    riskFlags,
    riskPolicyMode: riskDecision.recommendedValidationMode,
    blockers,
    checks: [...new Set(checks)].sort(),
  };
}

function parseArgs(argv: string[]): { matrixPath?: string; outPath?: string; pretty: boolean } {
  const input: { matrixPath?: string; outPath?: string; pretty: boolean } = { pretty: false };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--matrix") input.matrixPath = requireValue(argv, ++index, arg);
    else if (arg === "--out") input.outPath = requireValue(argv, ++index, arg);
    else if (arg === "--pretty") input.pretty = true;
    else if (arg === "--help" || arg === "-h") {
      throw new Error("usage: npm run rpg:pvp-anti-farm-xp -- [--matrix matrix.json] [--out report.json] [--pretty]");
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

function isPositiveInteger(value: unknown): value is number {
  return Number.isInteger(value) && Number(value) > 0;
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
  if (!value || value.startsWith("--")) throw new Error(`missing_value_for:${flag}`);
  return value;
}

function messageFromError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  runPhase11PvpAntiFarmXpMatrixCli().then((report) => {
    process.exitCode = report.status === "passed" ? 0 : 1;
  });
}
