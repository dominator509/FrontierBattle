import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { previewConsensus } from "./phase13_consensus_preview_20260521";

export const PHASE13_GOVERNANCE_POLICY_MATRIX_PATH =
  "content/governance-fixtures/phase13_governance_policy_matrix_20260607.json";

const SHA256_PATTERN = /^sha256:[a-f0-9]{64}$/;

export const PHASE13_REQUIRED_GOVERNANCE_POLICY_CASES = [
  "standard_region_quorum_and_threshold_pass",
  "standard_region_quorum_fail",
  "balance_patch_threshold_fail",
  "emergency_pause_fast_timelock_pass",
] as const;

export interface Phase13GovernancePolicyMatrix {
  schemaVersion: "phase13.governance_policy_matrix.v1";
  matrixId: string;
  authority: "LOCAL_GOVERNANCE_POLICY_MATRIX_NOT_GOVERNOR_OR_TIMELOCK";
  canonicalAuthority: false;
  settlementAuthority: false;
  activationAuthority: false;
  validationPolicy: {
    requiresConsensusPreview: boolean;
    requiresQuorumPositive: boolean;
    requiresApprovalAboveSimpleMajority: boolean;
    requiresVotingPeriodBounds: boolean;
    requiresTimelockBounds: boolean;
    clientCanActivateProposal: boolean;
    clientCanSetGovernancePolicy: boolean;
    clientCanSettleProposal: boolean;
  };
  policyBounds: Phase13GovernancePolicyBounds;
  cases: Phase13GovernancePolicyCase[];
}

export interface Phase13GovernancePolicyBounds {
  minQuorumPercent: number;
  maxQuorumPercent: number;
  minApprovalThresholdPercent: number;
  maxApprovalThresholdPercent: number;
  minVotingPeriodSeconds: number;
  maxVotingPeriodSeconds: number;
  minTimelockSeconds: number;
  maxTimelockSeconds: number;
}

export interface Phase13GovernancePolicyCase {
  caseId: string;
  proposalType: string;
  policy: {
    quorumPercent: number;
    approvalThresholdPercent: number;
    votingPeriodSeconds: number;
    timelockSeconds: number;
  };
  voteWeights: {
    yesWeight: number;
    noWeight: number;
    abstainWeight: number;
    eligibleWeight: number;
  };
  expected: {
    quorumMet: boolean;
    approvalThresholdMet: boolean;
    wouldPass: boolean;
  };
  reviewRequirements: string[];
  caseHash: string;
}

export function computePhase13GovernancePolicyCaseHash(item: Phase13GovernancePolicyCase): string {
  const { caseHash: _ignored, ...unsignedCase } = item;
  return stableHash(unsignedCase);
}

export interface Phase13GovernancePolicyMatrixReport {
  schemaVersion: "phase13.governance_policy_matrix_check.v1";
  authority: "non_canonical_governance_policy_matrix_validator";
  canonicalAuthority: false;
  settlementAuthority: false;
  activationAuthority: false;
  status: "passed" | "blocked" | "failed";
  matrixPath?: string;
  matrixId?: string;
  caseCount: number;
  coveredCaseIds: string[];
  missingCaseIds: string[];
  duplicateCaseIds: string[];
  blockers: string[];
  warnings: string[];
  checks: string[];
  reportHash: string;
  matrixHash?: string;
}

export function parsePhase13GovernancePolicyMatrix(text: string): Phase13GovernancePolicyMatrix {
  const parsed = JSON.parse(text) as Phase13GovernancePolicyMatrix;
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("phase13_governance_policy_matrix_json_not_object");
  }
  return parsed;
}

export function evaluatePhase13GovernancePolicyMatrix(
  matrix: Phase13GovernancePolicyMatrix,
  matrixPath = PHASE13_GOVERNANCE_POLICY_MATRIX_PATH,
): Phase13GovernancePolicyMatrixReport {
  const blockers: string[] = [];
  const warnings = ["governance_policy_matrix_is_local_preview_not_audited_governor_or_timelock"];
  const checks: string[] = [];
  const cases = Array.isArray(matrix.cases) ? matrix.cases : [];

  if (matrix.schemaVersion !== "phase13.governance_policy_matrix.v1") blockers.push("matrix_schema_invalid");
  else checks.push("matrix_schema_valid");
  if (matrix.authority !== "LOCAL_GOVERNANCE_POLICY_MATRIX_NOT_GOVERNOR_OR_TIMELOCK") blockers.push("matrix_authority_invalid");
  else checks.push("matrix_authority_non_governor_timelock");
  if (matrix.canonicalAuthority !== false) blockers.push("matrix_claims_canonical_authority");
  else checks.push("matrix_non_canonical");
  if (matrix.settlementAuthority !== false) blockers.push("matrix_claims_settlement_authority");
  else checks.push("matrix_non_settlement");
  if (matrix.activationAuthority !== false) blockers.push("matrix_claims_activation_authority");
  else checks.push("matrix_non_activation");

  if (matrix.validationPolicy?.requiresConsensusPreview !== true) blockers.push("policy_missing_consensus_preview");
  if (matrix.validationPolicy?.requiresQuorumPositive !== true) blockers.push("policy_missing_quorum_positive");
  if (matrix.validationPolicy?.requiresApprovalAboveSimpleMajority !== true) {
    blockers.push("policy_missing_approval_above_simple_majority");
  }
  if (matrix.validationPolicy?.requiresVotingPeriodBounds !== true) blockers.push("policy_missing_voting_period_bounds");
  if (matrix.validationPolicy?.requiresTimelockBounds !== true) blockers.push("policy_missing_timelock_bounds");
  if (matrix.validationPolicy?.clientCanActivateProposal !== false) blockers.push("policy_allows_client_activation");
  if (matrix.validationPolicy?.clientCanSetGovernancePolicy !== false) {
    blockers.push("policy_allows_client_governance_policy_mutation");
  }
  if (matrix.validationPolicy?.clientCanSettleProposal !== false) blockers.push("policy_allows_client_settlement");

  const coveredCaseIds = cases.map((item) => item.caseId).filter(Boolean).sort();
  const missingCaseIds = PHASE13_REQUIRED_GOVERNANCE_POLICY_CASES.filter((caseId) => !coveredCaseIds.includes(caseId));
  if (missingCaseIds.length > 0) blockers.push("matrix_missing_required_policy_cases");
  else checks.push("matrix_required_policy_cases_present");

  const duplicateCaseIds = findDuplicates(cases.map((item) => item.caseId));
  if (duplicateCaseIds.length > 0) blockers.push("matrix_duplicate_policy_case_ids");

  let consensusPreviewVerified = cases.length > 0;
  for (const item of cases) {
    const prefix = `governance_policy_case:${item.caseId || "missing_id"}`;
    if (!item.caseId?.trim()) blockers.push(`${prefix}:case_id_missing`);
    if (!item.proposalType?.trim()) blockers.push(`${prefix}:proposal_type_missing`);
    if (!SHA256_PATTERN.test(item.caseHash ?? "")) blockers.push(`${prefix}:case_hash_invalid`);
    else {
      const expectedCaseHash = computePhase13GovernancePolicyCaseHash(item);
      if (item.caseHash !== expectedCaseHash) blockers.push(`${prefix}:case_hash_mismatch`);
    }
    validatePolicyBounds(item, matrix.policyBounds, prefix, blockers);
    const preview = previewConsensus({
      yes_weight: item.voteWeights?.yesWeight ?? 0,
      no_weight: item.voteWeights?.noWeight ?? 0,
      abstain_weight: item.voteWeights?.abstainWeight ?? 0,
      eligible_weight: item.voteWeights?.eligibleWeight ?? 0,
      quorum_percent: item.policy?.quorumPercent ?? 0,
      approval_threshold_percent: item.policy?.approvalThresholdPercent ?? 0,
    });
    if (preview.quorum_met !== item.expected?.quorumMet) {
      blockers.push(`${prefix}:quorum_preview_mismatch`);
      consensusPreviewVerified = false;
    }
    if (preview.approval_threshold_met !== item.expected?.approvalThresholdMet) {
      blockers.push(`${prefix}:approval_threshold_preview_mismatch`);
      consensusPreviewVerified = false;
    }
    if (preview.would_pass !== item.expected?.wouldPass) {
      blockers.push(`${prefix}:would_pass_preview_mismatch`);
      consensusPreviewVerified = false;
    }
    if (!item.reviewRequirements?.includes("governor_timelock_design_audit_required")) {
      blockers.push(`${prefix}:governor_timelock_audit_boundary_missing`);
    }
    if (!item.reviewRequirements?.includes("production_key_custody_required")) {
      blockers.push(`${prefix}:production_key_custody_boundary_missing`);
    }
    if (!item.reviewRequirements?.includes("on_chain_activation_required")) {
      blockers.push(`${prefix}:on_chain_activation_boundary_missing`);
    }
  }
  if (consensusPreviewVerified) checks.push("governance_consensus_preview_cases_verified");

  return finalizePhase13GovernancePolicyMatrixReport({
    schemaVersion: "phase13.governance_policy_matrix_check.v1",
    authority: "non_canonical_governance_policy_matrix_validator",
    canonicalAuthority: false,
    settlementAuthority: false,
    activationAuthority: false,
    status: blockers.length === 0 ? "passed" : "blocked",
    matrixPath,
    matrixId: matrix.matrixId,
    caseCount: cases.length,
    coveredCaseIds,
    missingCaseIds,
    duplicateCaseIds,
    blockers: Array.from(new Set(blockers)),
    warnings,
    checks,
    matrixHash: stableHash(matrix),
  });
}

export function computePhase13GovernancePolicyMatrixReportHash(
  report: Phase13GovernancePolicyMatrixReport | Omit<Phase13GovernancePolicyMatrixReport, "reportHash">,
): string {
  const payload = structuredClone(report) as Record<string, unknown>;
  delete payload.reportHash;
  return stableHash(payload);
}

function finalizePhase13GovernancePolicyMatrixReport(
  report: Omit<Phase13GovernancePolicyMatrixReport, "reportHash">,
): Phase13GovernancePolicyMatrixReport {
  return {
    ...report,
    reportHash: computePhase13GovernancePolicyMatrixReportHash(report),
  };
}

export async function runPhase13GovernancePolicyMatrixCli(
  argv = process.argv.slice(2),
  io: {
    readText?: (path: string) => Promise<string>;
    writeText?: (path: string, text: string) => Promise<void>;
    stdout?: (text: string) => void;
    stderr?: (text: string) => void;
  } = {},
): Promise<Phase13GovernancePolicyMatrixReport> {
  const input = parseArgs(argv);
  const readText = io.readText ?? ((path) => readFile(path, "utf8"));
  const writeText = io.writeText ?? ((path, text) => writeFile(path, text, "utf8"));
  const stdout = io.stdout ?? ((text) => process.stdout.write(text));
  const stderr = io.stderr ?? ((text) => process.stderr.write(text));
  const matrixPath = input.matrixPath ?? PHASE13_GOVERNANCE_POLICY_MATRIX_PATH;
  try {
    const matrix = parsePhase13GovernancePolicyMatrix(await readText(matrixPath));
    const report = evaluatePhase13GovernancePolicyMatrix(matrix, matrixPath);
    const rendered = JSON.stringify(report, null, input.pretty ? 2 : 0);
    if (input.outPath) await writeText(input.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    if (report.status !== "passed") stderr(`Phase 13 governance policy ${report.status}: ${report.blockers.join(", ")}\n`);
    return report;
  } catch (error) {
    const report = finalizePhase13GovernancePolicyMatrixReport({
      schemaVersion: "phase13.governance_policy_matrix_check.v1",
      authority: "non_canonical_governance_policy_matrix_validator",
      canonicalAuthority: false,
      settlementAuthority: false,
      activationAuthority: false,
      status: "failed",
      matrixPath,
      caseCount: 0,
      coveredCaseIds: [],
      missingCaseIds: [...PHASE13_REQUIRED_GOVERNANCE_POLICY_CASES],
      duplicateCaseIds: [],
      blockers: [`phase13_governance_policy_matrix_failed:${messageFromError(error)}`],
      warnings: ["governance_policy_matrix_is_local_preview_not_audited_governor_or_timelock"],
      checks: [],
    });
    const rendered = JSON.stringify(report, null, input.pretty ? 2 : 0);
    if (input.outPath) await writeText(input.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    stderr(`Phase 13 governance policy failed: ${messageFromError(error)}\n`);
    return report;
  }
}

function validatePolicyBounds(
  item: Phase13GovernancePolicyCase,
  bounds: Phase13GovernancePolicyBounds,
  prefix: string,
  blockers: string[],
): void {
  if (item.policy.quorumPercent < bounds.minQuorumPercent || item.policy.quorumPercent > bounds.maxQuorumPercent) {
    blockers.push(`${prefix}:quorum_percent_out_of_bounds`);
  }
  if (
    item.policy.approvalThresholdPercent < bounds.minApprovalThresholdPercent ||
    item.policy.approvalThresholdPercent > bounds.maxApprovalThresholdPercent
  ) {
    blockers.push(`${prefix}:approval_threshold_out_of_bounds`);
  }
  if (
    item.policy.votingPeriodSeconds < bounds.minVotingPeriodSeconds ||
    item.policy.votingPeriodSeconds > bounds.maxVotingPeriodSeconds
  ) {
    blockers.push(`${prefix}:voting_period_out_of_bounds`);
  }
  if (item.policy.timelockSeconds < bounds.minTimelockSeconds || item.policy.timelockSeconds > bounds.maxTimelockSeconds) {
    blockers.push(`${prefix}:timelock_out_of_bounds`);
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
      throw new Error("usage: npm run governance:policy-matrix -- [--matrix matrix.json] [--out report.json] [--pretty]");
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
  runPhase13GovernancePolicyMatrixCli().then((report) => {
    process.exitCode = report.status === "passed" ? 0 : 2;
  });
}
