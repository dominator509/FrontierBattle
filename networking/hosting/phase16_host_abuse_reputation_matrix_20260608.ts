import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { computePhase16HostReputation, type Phase16HostReputationInput } from "./phase16_host_reputation_model_20260521";

export const PHASE16_HOST_ABUSE_REPUTATION_MATRIX_PATH =
  "content/hosting-fixtures/phase16_host_abuse_reputation_matrix_20260608.json";

const SHA256_PATTERN = /^sha256:[a-f0-9]{64}$/;

export const PHASE16_REQUIRED_HOST_ABUSE_CASES = [
  "official_host_clean_high_risk_ready",
  "community_host_probation_standard_only",
  "host_suspended_for_abuse_reports",
  "host_banned_by_governance_moderation",
] as const;

type Phase16GovernanceModerationState = "active" | "probation" | "suspended" | "banned";
type Phase16HostState =
  | "trusted_for_high_risk_with_review"
  | "trusted_for_standard_sessions"
  | "probation_standard_only"
  | "suspended_pending_review"
  | "banned_from_discovery";

export interface Phase16HostAbuseReputationMatrix {
  schemaVersion: "phase16.host_abuse_reputation_matrix.v1";
  matrixId: string;
  authority: "LOCAL_HOST_ABUSE_REPUTATION_REHEARSAL_NOT_LIVE_HOST_NETWORK";
  canonicalAuthority: false;
  settlementAuthority: false;
  productionModerationAuthority: false;
  validationPolicy: {
    requiresAbuseReportReview: boolean;
    requiresReplayAvailabilityScoring: boolean;
    requiresValidatorAgreementScoring: boolean;
    requiresHostBanSuspensionState: boolean;
    requiresHighRiskLockout: boolean;
    clientCanApproveHostDiscovery: boolean;
    clientCanSettleSession: boolean;
    clientCanClearAbuseReports: boolean;
  };
  thresholds: {
    trustedForStandardSessions: number;
    trustedForHighRiskWithReview: number;
    probationMinimum: number;
    suspensionAbuseReportCount: number;
    banAbuseReportCount: number;
    validatorDisagreementBanThreshold: number;
  };
  cases: Phase16HostAbuseReputationCase[];
}

export interface Phase16HostAbuseReputationCase {
  caseId: string;
  hostId: string;
  hostManifest: {
    host_id: string;
    canonical_authority: false;
    supported_session_types: string[];
    supported_risk_tiers: string[];
    trust_tier: string;
  };
  reputationInput: Phase16HostReputationInput;
  abuseReports: string[];
  governanceModerationState: Phase16GovernanceModerationState;
  requestedRiskTier: "standard" | "high_review_required";
  expected: {
    reputationScore: number;
    hostState: Phase16HostState;
    discoverable: boolean;
    highRiskEligible: boolean;
    reasonCodes: string[];
  };
  reviewRequirements: string[];
  caseHash: string;
}

export function computePhase16HostAbuseReputationCaseHash(item: Phase16HostAbuseReputationCase): string {
  const { caseHash: _ignored, ...unsignedCase } = item;
  return stableHash(unsignedCase);
}

export interface Phase16HostAbuseReputationCaseReport {
  caseId: string;
  hostId: string;
  reputationScore: number;
  hostState: Phase16HostState;
  discoverable: boolean;
  highRiskEligible: boolean;
  reasonCodes: string[];
  caseHash: string;
}

export interface Phase16HostAbuseReputationMatrixReport {
  schemaVersion: "phase16.host_abuse_reputation_matrix_report.v1";
  authority: "non_canonical_host_abuse_reputation_rehearsal";
  reportHash: string;
  canonicalAuthority: false;
  settlementAuthority: false;
  productionModerationAuthority: false;
  status: "passed" | "blocked" | "failed";
  matrixPath?: string;
  matrixId?: string;
  caseCount: number;
  coveredCaseIds: string[];
  missingCaseIds: string[];
  duplicateCaseIds: string[];
  discoverableHostIds: string[];
  highRiskEligibleHostIds: string[];
  cases: Phase16HostAbuseReputationCaseReport[];
  blockers: string[];
  warnings: string[];
  checks: string[];
  matrixHash?: string;
}

export function computePhase16HostAbuseReputationMatrixReportHash(
  report: Phase16HostAbuseReputationMatrixReport,
): string {
  const { reportHash: _ignored, ...payload } = report;
  return stableHash(payload);
}

export function parsePhase16HostAbuseReputationMatrix(text: string): Phase16HostAbuseReputationMatrix {
  const parsed = JSON.parse(text) as Phase16HostAbuseReputationMatrix;
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("phase16_host_abuse_reputation_matrix_json_not_object");
  }
  return parsed;
}

export function evaluatePhase16HostAbuseReputationMatrix(
  matrix: Phase16HostAbuseReputationMatrix,
  matrixPath = PHASE16_HOST_ABUSE_REPUTATION_MATRIX_PATH,
): Phase16HostAbuseReputationMatrixReport {
  const blockers: string[] = [];
  const warnings = ["host_abuse_reputation_is_local_rehearsal_not_live_host_reputation_network"];
  const checks: string[] = [];
  const cases = Array.isArray(matrix.cases) ? matrix.cases : [];

  if (matrix.schemaVersion !== "phase16.host_abuse_reputation_matrix.v1") blockers.push("matrix_schema_invalid");
  else checks.push("matrix_schema_valid");
  if (matrix.authority !== "LOCAL_HOST_ABUSE_REPUTATION_REHEARSAL_NOT_LIVE_HOST_NETWORK") blockers.push("matrix_authority_invalid");
  else checks.push("matrix_authority_local_rehearsal");
  if (matrix.canonicalAuthority !== false) blockers.push("matrix_claims_canonical_authority");
  else checks.push("matrix_non_canonical");
  if (matrix.settlementAuthority !== false) blockers.push("matrix_claims_settlement_authority");
  else checks.push("matrix_non_settlement");
  if (matrix.productionModerationAuthority !== false) blockers.push("matrix_claims_production_moderation_authority");
  else checks.push("matrix_not_production_moderation");

  validatePolicy(matrix, blockers);

  const coveredCaseIds = cases.map((item) => item.caseId).filter(Boolean).sort();
  const missingCaseIds = PHASE16_REQUIRED_HOST_ABUSE_CASES.filter((caseId) => !coveredCaseIds.includes(caseId));
  if (missingCaseIds.length > 0) blockers.push("matrix_missing_required_host_abuse_cases");
  else checks.push("matrix_required_host_abuse_cases_present");

  const duplicateCaseIds = findDuplicates(cases.map((item) => item.caseId));
  if (duplicateCaseIds.length > 0) blockers.push("matrix_duplicate_host_abuse_case_ids");

  const caseReports: Phase16HostAbuseReputationCaseReport[] = [];
  for (const item of cases) {
    const prefix = `host_abuse_case:${item.caseId || "missing_id"}`;
    if (!item.caseId?.trim()) blockers.push(`${prefix}:case_id_missing`);
    if (!item.hostId?.trim()) blockers.push(`${prefix}:host_id_missing`);
    if (item.hostManifest?.host_id !== item.hostId) blockers.push(`${prefix}:manifest_host_id_mismatch`);
    if (item.hostManifest?.canonical_authority !== false) blockers.push(`${prefix}:host_claims_canonical_authority`);
    if (!SHA256_PATTERN.test(item.caseHash ?? "")) blockers.push(`${prefix}:case_hash_invalid`);
    else {
      const expectedCaseHash = computePhase16HostAbuseReputationCaseHash(item);
      if (item.caseHash !== expectedCaseHash) blockers.push(`${prefix}:case_hash_mismatch`);
    }
    if (!item.reviewRequirements?.some((entry) => entry.includes("moderation") || entry.includes("reputation"))) {
      blockers.push(`${prefix}:moderation_or_reputation_boundary_missing`);
    }

    const computed = evaluateCase(item, matrix.thresholds);
    if (computed.reputationScore !== item.expected?.reputationScore) blockers.push(`${prefix}:reputation_score_mismatch`);
    if (computed.hostState !== item.expected?.hostState) blockers.push(`${prefix}:host_state_mismatch`);
    if (computed.discoverable !== item.expected?.discoverable) blockers.push(`${prefix}:discoverable_mismatch`);
    if (computed.highRiskEligible !== item.expected?.highRiskEligible) blockers.push(`${prefix}:high_risk_eligibility_mismatch`);
    if (!sameSorted(computed.reasonCodes, item.expected?.reasonCodes ?? [])) blockers.push(`${prefix}:reason_codes_mismatch`);
    if (computed.highRiskEligible) checks.push(`${prefix}:high_risk_host_eligible_with_review`);
    if (!computed.discoverable) checks.push(`${prefix}:unsafe_host_removed_from_discovery`);
    if (computed.reasonCodes.includes("high_risk_lockout_until_reputation_recovers")) checks.push(`${prefix}:high_risk_lockout_verified`);

    caseReports.push({
      caseId: item.caseId,
      hostId: item.hostId,
      reputationScore: computed.reputationScore,
      hostState: computed.hostState,
      discoverable: computed.discoverable,
      highRiskEligible: computed.highRiskEligible,
      reasonCodes: computed.reasonCodes,
      caseHash: item.caseHash,
    });
  }

  const discoverableHostIds = caseReports.filter((item) => item.discoverable).map((item) => item.hostId).sort();
  const highRiskEligibleHostIds = caseReports.filter((item) => item.highRiskEligible).map((item) => item.hostId).sort();
  if (highRiskEligibleHostIds.length > 0) checks.push("host_high_risk_eligibility_covered");
  if (caseReports.some((item) => item.hostState === "banned_from_discovery")) checks.push("host_ban_state_covered");
  if (caseReports.some((item) => item.hostState === "suspended_pending_review")) checks.push("host_suspension_state_covered");

  return finalizePhase16HostAbuseReputationMatrixReport({
    schemaVersion: "phase16.host_abuse_reputation_matrix_report.v1",
    authority: "non_canonical_host_abuse_reputation_rehearsal",
    reportHash: "",
    canonicalAuthority: false,
    settlementAuthority: false,
    productionModerationAuthority: false,
    status: blockers.length === 0 ? "passed" : "blocked",
    matrixPath,
    matrixId: matrix.matrixId,
    caseCount: cases.length,
    coveredCaseIds,
    missingCaseIds,
    duplicateCaseIds,
    discoverableHostIds,
    highRiskEligibleHostIds,
    cases: caseReports,
    blockers: Array.from(new Set(blockers)),
    warnings,
    checks: Array.from(new Set(checks)),
    matrixHash: stableHash(matrix),
  });
}

export async function runPhase16HostAbuseReputationMatrixCli(
  argv = process.argv.slice(2),
  io: {
    readText?: (path: string) => Promise<string>;
    writeText?: (path: string, text: string) => Promise<void>;
    stdout?: (text: string) => void;
    stderr?: (text: string) => void;
  } = {},
): Promise<Phase16HostAbuseReputationMatrixReport> {
  const input = parseArgs(argv);
  const readText = io.readText ?? ((path) => readFile(path, "utf8"));
  const writeText = io.writeText ?? ((path, text) => writeFile(path, text, "utf8"));
  const stdout = io.stdout ?? ((text) => process.stdout.write(text));
  const stderr = io.stderr ?? ((text) => process.stderr.write(text));
  const matrixPath = input.matrixPath ?? PHASE16_HOST_ABUSE_REPUTATION_MATRIX_PATH;
  try {
    const matrix = parsePhase16HostAbuseReputationMatrix(await readText(matrixPath));
    const report = evaluatePhase16HostAbuseReputationMatrix(matrix, matrixPath);
    const rendered = JSON.stringify(report, null, input.pretty ? 2 : 0);
    if (input.outPath) await writeText(input.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    if (report.status !== "passed") stderr(`Phase 16 host abuse/reputation ${report.status}: ${report.blockers.join(", ")}\n`);
    return report;
  } catch (error) {
    const report = finalizePhase16HostAbuseReputationMatrixReport({
      schemaVersion: "phase16.host_abuse_reputation_matrix_report.v1",
      authority: "non_canonical_host_abuse_reputation_rehearsal",
      reportHash: "",
      canonicalAuthority: false,
      settlementAuthority: false,
      productionModerationAuthority: false,
      status: "failed",
      matrixPath,
      caseCount: 0,
      coveredCaseIds: [],
      missingCaseIds: [...PHASE16_REQUIRED_HOST_ABUSE_CASES],
      duplicateCaseIds: [],
      discoverableHostIds: [],
      highRiskEligibleHostIds: [],
      cases: [],
      blockers: [`phase16_host_abuse_reputation_matrix_failed:${messageFromError(error)}`],
      warnings: ["host_abuse_reputation_is_local_rehearsal_not_live_host_reputation_network"],
      checks: [],
    });
    const rendered = JSON.stringify(report, null, input.pretty ? 2 : 0);
    if (input.outPath) await writeText(input.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    stderr(`Phase 16 host abuse/reputation failed: ${messageFromError(error)}\n`);
    return report;
  }
}

function finalizePhase16HostAbuseReputationMatrixReport(
  report: Phase16HostAbuseReputationMatrixReport,
): Phase16HostAbuseReputationMatrixReport {
  return {
    ...report,
    reportHash: computePhase16HostAbuseReputationMatrixReportHash(report),
  };
}

function validatePolicy(matrix: Phase16HostAbuseReputationMatrix, blockers: string[]): void {
  const policy = matrix.validationPolicy;
  if (policy?.requiresAbuseReportReview !== true) blockers.push("policy_missing_abuse_report_review");
  if (policy?.requiresReplayAvailabilityScoring !== true) blockers.push("policy_missing_replay_availability_scoring");
  if (policy?.requiresValidatorAgreementScoring !== true) blockers.push("policy_missing_validator_agreement_scoring");
  if (policy?.requiresHostBanSuspensionState !== true) blockers.push("policy_missing_host_ban_suspension_state");
  if (policy?.requiresHighRiskLockout !== true) blockers.push("policy_missing_high_risk_lockout");
  if (policy?.clientCanApproveHostDiscovery !== false) blockers.push("policy_allows_client_host_discovery_approval");
  if (policy?.clientCanSettleSession !== false) blockers.push("policy_allows_client_session_settlement");
  if (policy?.clientCanClearAbuseReports !== false) blockers.push("policy_allows_client_abuse_report_clearance");
}

function evaluateCase(
  item: Phase16HostAbuseReputationCase,
  thresholds: Phase16HostAbuseReputationMatrix["thresholds"],
): Omit<Phase16HostAbuseReputationCaseReport, "caseId" | "hostId" | "caseHash"> {
  const reputationScore = computePhase16HostReputation(item.reputationInput);
  const reasonCodes: string[] = [];
  const abuseCount = item.abuseReports.length;
  const validatorAgreementScore = item.reputationInput.validatorAgreementScore;
  const bannedByReportCount = abuseCount >= thresholds.banAbuseReportCount;
  const suspendedByReportCount = abuseCount >= thresholds.suspensionAbuseReportCount;
  const validatorDisagreementBan = validatorAgreementScore <= thresholds.validatorDisagreementBanThreshold;

  if (item.governanceModerationState === "banned") reasonCodes.push("host_banned_by_moderation");
  if (bannedByReportCount) reasonCodes.push("host_banned_for_abuse_reports");
  if (validatorDisagreementBan) reasonCodes.push("validator_disagreement_threshold_exceeded");

  let hostState: Phase16HostState;
  if (item.governanceModerationState === "banned" || bannedByReportCount || validatorDisagreementBan) {
    hostState = "banned_from_discovery";
  } else if (item.governanceModerationState === "suspended" || suspendedByReportCount) {
    hostState = "suspended_pending_review";
    reasonCodes.push("host_suspended_for_abuse_reports");
  } else if (reputationScore >= thresholds.trustedForHighRiskWithReview && item.hostManifest.trust_tier === "trusted_for_high_risk_with_review") {
    hostState = "trusted_for_high_risk_with_review";
  } else if (reputationScore >= thresholds.trustedForStandardSessions) {
    hostState = "trusted_for_standard_sessions";
  } else {
    hostState = "probation_standard_only";
  }

  if (reputationScore < thresholds.probationMinimum) reasonCodes.push("reputation_below_probation_minimum");

  const discoverable = hostState !== "banned_from_discovery" && hostState !== "suspended_pending_review";
  const highRiskEligible =
    discoverable &&
    item.requestedRiskTier === "high_review_required" &&
    hostState === "trusted_for_high_risk_with_review" &&
    item.hostManifest.supported_risk_tiers.includes("high_review_required");
  if (item.requestedRiskTier === "high_review_required" && !highRiskEligible && discoverable) {
    reasonCodes.push("high_risk_lockout_until_reputation_recovers");
  }

  return {
    reputationScore,
    hostState,
    discoverable,
    highRiskEligible,
    reasonCodes: reasonCodes.sort(),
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
      throw new Error("usage: npm run hosting:abuse-reputation -- [--matrix matrix.json] [--out report.json] [--pretty]");
    } else {
      throw new Error(`unknown_arg:${arg}`);
    }
  }
  return input;
}

function sameSorted(left: string[], right: string[]): boolean {
  return JSON.stringify([...left].sort()) === JSON.stringify([...right].sort());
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
  runPhase16HostAbuseReputationMatrixCli().then((report) => {
    process.exitCode = report.status === "passed" ? 0 : 2;
  });
}
