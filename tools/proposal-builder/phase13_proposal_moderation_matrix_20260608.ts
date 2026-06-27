import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

export const PHASE13_PROPOSAL_MODERATION_MATRIX_PATH =
  "content/governance-fixtures/phase13_proposal_moderation_matrix_20260608.json";

const SHA256_PATTERN = /^sha256:[a-f0-9]{64}$/;

export const PHASE13_REQUIRED_MODERATION_CASES = [
  "clean_region_lore_ready_for_review",
  "duplicate_region_content_blocked",
  "protected_visual_asset_blocked",
  "creator_script_payload_rejected",
  "authority_claim_rejected",
  "unsafe_content_rating_blocked",
] as const;

export const PHASE13_REQUIRED_MODERATION_CATEGORIES = [
  "content_safety",
  "ip_provenance",
  "executable_payload",
  "authority_boundary",
  "duplicate_content",
  "legal_review",
] as const;

type Phase13ModerationDecision = "ready_for_governance_review" | "blocked_before_vote";
type Phase13ModerationCategory = (typeof PHASE13_REQUIRED_MODERATION_CATEGORIES)[number];

export interface Phase13ProposalModerationMatrix {
  schemaVersion: "phase13.proposal_moderation_matrix.v1";
  matrixId: string;
  authority: "LOCAL_PROPOSAL_MODERATION_REHEARSAL_NOT_PRODUCTION_REVIEW";
  canonicalAuthority: false;
  settlementAuthority: false;
  activationAuthority: false;
  productionModerationAuthority: false;
  validationPolicy: {
    requiresContentSafetyReview: boolean;
    requiresIpProvenanceReview: boolean;
    requiresExecutablePayloadRejection: boolean;
    requiresDuplicateContentDetection: boolean;
    requiresAuthorityBoundaryCheck: boolean;
    requiresAppealOrRevisionPath: boolean;
    clientCanApproveProductionModeration: boolean;
    clientCanCanonizeProposal: boolean;
    clientCanActivateProposal: boolean;
  };
  requiredReviewCategories: Phase13ModerationCategory[];
  cases: Phase13ProposalModerationCase[];
}

export interface Phase13ProposalModerationCase {
  caseId: string;
  proposalType: string;
  proposalId: string;
  reviewCategories: Phase13ModerationCategory[];
  signals: {
    containsProtectedArt: boolean;
    containsExecutablePayload: boolean;
    claimsCanonAuthority: boolean;
    duplicatesExistingContentId: boolean;
    missingProvenance: boolean;
    unsafeContentRating: "none" | "warn" | "block";
  };
  expected: {
    decision: Phase13ModerationDecision;
    reasonCodes: string[];
  };
  reviewRequirements: string[];
  appealOrRevisionPath: string;
  caseHash: string;
}

export function computePhase13ProposalModerationCaseHash(item: Phase13ProposalModerationCase): string {
  const { caseHash: _ignored, ...unsignedCase } = item;
  return stableHash(unsignedCase);
}

export interface Phase13ProposalModerationCaseReport {
  caseId: string;
  proposalType: string;
  proposalId: string;
  decision: Phase13ModerationDecision;
  reasonCodes: string[];
  expectedDecision: Phase13ModerationDecision;
  expectedReasonCodes: string[];
  caseHash: string;
}

export interface Phase13ProposalModerationMatrixReport {
  schemaVersion: "phase13.proposal_moderation_matrix_report.v1";
  authority: "non_canonical_proposal_moderation_rehearsal_validator";
  canonicalAuthority: false;
  settlementAuthority: false;
  activationAuthority: false;
  productionModerationAuthority: false;
  status: "passed" | "blocked" | "failed";
  matrixPath?: string;
  matrixId?: string;
  caseCount: number;
  coveredCaseIds: string[];
  missingCaseIds: string[];
  duplicateCaseIds: string[];
  coveredReviewCategories: string[];
  missingReviewCategories: string[];
  cases: Phase13ProposalModerationCaseReport[];
  blockers: string[];
  warnings: string[];
  checks: string[];
  reportHash: string;
  matrixHash?: string;
}

export function parsePhase13ProposalModerationMatrix(text: string): Phase13ProposalModerationMatrix {
  const parsed = JSON.parse(text) as Phase13ProposalModerationMatrix;
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("phase13_proposal_moderation_matrix_json_not_object");
  }
  return parsed;
}

export function evaluatePhase13ProposalModerationMatrix(
  matrix: Phase13ProposalModerationMatrix,
  matrixPath = PHASE13_PROPOSAL_MODERATION_MATRIX_PATH,
): Phase13ProposalModerationMatrixReport {
  const blockers: string[] = [];
  const warnings = [
    "proposal_moderation_matrix_is_local_rehearsal_not_production_moderation_or_legal_review",
  ];
  const checks: string[] = [];
  const cases = Array.isArray(matrix.cases) ? matrix.cases : [];

  if (matrix.schemaVersion !== "phase13.proposal_moderation_matrix.v1") blockers.push("matrix_schema_invalid");
  else checks.push("matrix_schema_valid");
  if (matrix.authority !== "LOCAL_PROPOSAL_MODERATION_REHEARSAL_NOT_PRODUCTION_REVIEW") {
    blockers.push("matrix_authority_invalid");
  } else checks.push("matrix_authority_local_moderation_rehearsal");
  if (matrix.canonicalAuthority !== false) blockers.push("matrix_claims_canonical_authority");
  else checks.push("matrix_non_canonical");
  if (matrix.settlementAuthority !== false) blockers.push("matrix_claims_settlement_authority");
  else checks.push("matrix_non_settlement");
  if (matrix.activationAuthority !== false) blockers.push("matrix_claims_activation_authority");
  else checks.push("matrix_non_activation");
  if (matrix.productionModerationAuthority !== false) blockers.push("matrix_claims_production_moderation_authority");
  else checks.push("matrix_not_production_moderation");

  validatePolicy(matrix, blockers);

  const coveredCaseIds = cases.map((item) => item.caseId).filter(Boolean).sort();
  const missingCaseIds = PHASE13_REQUIRED_MODERATION_CASES.filter((caseId) => !coveredCaseIds.includes(caseId));
  if (missingCaseIds.length > 0) blockers.push("matrix_missing_required_moderation_cases");
  else checks.push("matrix_required_moderation_cases_present");

  const duplicateCaseIds = findDuplicates(cases.map((item) => item.caseId));
  if (duplicateCaseIds.length > 0) blockers.push("matrix_duplicate_moderation_case_ids");

  const coveredReviewCategories = Array.from(new Set(cases.flatMap((item) => item.reviewCategories ?? []))).sort();
  const missingReviewCategories = PHASE13_REQUIRED_MODERATION_CATEGORIES.filter(
    (category) => !coveredReviewCategories.includes(category),
  );
  if (missingReviewCategories.length > 0) blockers.push("matrix_missing_required_moderation_categories");
  else checks.push("matrix_required_moderation_categories_present");

  const caseReports: Phase13ProposalModerationCaseReport[] = [];
  for (const item of cases) {
    const prefix = `proposal_moderation_case:${item.caseId || "missing_id"}`;
    if (!item.caseId?.trim()) blockers.push(`${prefix}:case_id_missing`);
    if (!item.proposalType?.trim()) blockers.push(`${prefix}:proposal_type_missing`);
    if (!item.proposalId?.trim()) blockers.push(`${prefix}:proposal_id_missing`);
    if (!SHA256_PATTERN.test(item.caseHash ?? "")) blockers.push(`${prefix}:case_hash_invalid`);
    else {
      const expectedCaseHash = computePhase13ProposalModerationCaseHash(item);
      if (item.caseHash !== expectedCaseHash) blockers.push(`${prefix}:case_hash_mismatch`);
    }
    if (!item.appealOrRevisionPath?.trim()) blockers.push(`${prefix}:appeal_or_revision_path_missing`);
    if (!item.reviewRequirements?.includes("production_moderation_required") && item.expected?.decision === "ready_for_governance_review") {
      blockers.push(`${prefix}:production_moderation_boundary_missing`);
    }
    if (!item.reviewRequirements?.some((requirement) => requirement.includes("legal") || requirement.includes("license"))) {
      blockers.push(`${prefix}:legal_or_ip_boundary_missing`);
    }

    const computed = decideModeration(item);
    if (computed.decision !== item.expected?.decision) blockers.push(`${prefix}:decision_mismatch`);
    if (!sameSorted(computed.reasonCodes, item.expected?.reasonCodes ?? [])) blockers.push(`${prefix}:reason_codes_mismatch`);

    if (computed.decision === "blocked_before_vote") checks.push(`${prefix}:blocked_before_vote_verified`);
    caseReports.push({
      caseId: item.caseId,
      proposalType: item.proposalType,
      proposalId: item.proposalId,
      decision: computed.decision,
      reasonCodes: computed.reasonCodes,
      expectedDecision: item.expected?.decision,
      expectedReasonCodes: item.expected?.reasonCodes ?? [],
      caseHash: item.caseHash,
    });
  }

  if (caseReports.some((entry) => entry.decision === "ready_for_governance_review")) {
    checks.push("proposal_moderation_clean_case_reaches_governance_review");
  }
  if (caseReports.filter((entry) => entry.decision === "blocked_before_vote").length >= 5) {
    checks.push("proposal_moderation_blocking_reasons_verified");
  }

  return finalizePhase13ProposalModerationMatrixReport({
    schemaVersion: "phase13.proposal_moderation_matrix_report.v1",
    authority: "non_canonical_proposal_moderation_rehearsal_validator",
    canonicalAuthority: false,
    settlementAuthority: false,
    activationAuthority: false,
    productionModerationAuthority: false,
    status: blockers.length === 0 ? "passed" : "blocked",
    matrixPath,
    matrixId: matrix.matrixId,
    caseCount: cases.length,
    coveredCaseIds,
    missingCaseIds,
    duplicateCaseIds,
    coveredReviewCategories,
    missingReviewCategories,
    cases: caseReports,
    blockers: Array.from(new Set(blockers)),
    warnings,
    checks: Array.from(new Set(checks)),
    matrixHash: stableHash(matrix),
  });
}

export function computePhase13ProposalModerationMatrixReportHash(
  report: Phase13ProposalModerationMatrixReport | Omit<Phase13ProposalModerationMatrixReport, "reportHash">,
): string {
  const payload = structuredClone(report) as Record<string, unknown>;
  delete payload.reportHash;
  return stableHash(payload);
}

function finalizePhase13ProposalModerationMatrixReport(
  report: Omit<Phase13ProposalModerationMatrixReport, "reportHash">,
): Phase13ProposalModerationMatrixReport {
  return {
    ...report,
    reportHash: computePhase13ProposalModerationMatrixReportHash(report),
  };
}

export async function runPhase13ProposalModerationMatrixCli(
  argv = process.argv.slice(2),
  io: {
    readText?: (path: string) => Promise<string>;
    writeText?: (path: string, text: string) => Promise<void>;
    stdout?: (text: string) => void;
    stderr?: (text: string) => void;
  } = {},
): Promise<Phase13ProposalModerationMatrixReport> {
  const input = parseArgs(argv);
  const readText = io.readText ?? ((path) => readFile(path, "utf8"));
  const writeText = io.writeText ?? ((path, text) => writeFile(path, text, "utf8"));
  const stdout = io.stdout ?? ((text) => process.stdout.write(text));
  const stderr = io.stderr ?? ((text) => process.stderr.write(text));
  const matrixPath = input.matrixPath ?? PHASE13_PROPOSAL_MODERATION_MATRIX_PATH;
  try {
    const matrix = parsePhase13ProposalModerationMatrix(await readText(matrixPath));
    const report = evaluatePhase13ProposalModerationMatrix(matrix, matrixPath);
    const rendered = JSON.stringify(report, null, input.pretty ? 2 : 0);
    if (input.outPath) await writeText(input.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    if (report.status !== "passed") {
      stderr(`Phase 13 proposal moderation ${report.status}: ${report.blockers.join(", ")}\n`);
    }
    return report;
  } catch (error) {
    const report = finalizePhase13ProposalModerationMatrixReport({
      schemaVersion: "phase13.proposal_moderation_matrix_report.v1",
      authority: "non_canonical_proposal_moderation_rehearsal_validator",
      canonicalAuthority: false,
      settlementAuthority: false,
      activationAuthority: false,
      productionModerationAuthority: false,
      status: "failed",
      matrixPath,
      caseCount: 0,
      coveredCaseIds: [],
      missingCaseIds: [...PHASE13_REQUIRED_MODERATION_CASES],
      duplicateCaseIds: [],
      coveredReviewCategories: [],
      missingReviewCategories: [...PHASE13_REQUIRED_MODERATION_CATEGORIES],
      cases: [],
      blockers: [`phase13_proposal_moderation_matrix_failed:${messageFromError(error)}`],
      warnings: ["proposal_moderation_matrix_is_local_rehearsal_not_production_moderation_or_legal_review"],
      checks: [],
    });
    const rendered = JSON.stringify(report, null, input.pretty ? 2 : 0);
    if (input.outPath) await writeText(input.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    stderr(`Phase 13 proposal moderation failed: ${messageFromError(error)}\n`);
    return report;
  }
}

function validatePolicy(matrix: Phase13ProposalModerationMatrix, blockers: string[]): void {
  const policy = matrix.validationPolicy;
  if (policy?.requiresContentSafetyReview !== true) blockers.push("policy_missing_content_safety_review");
  if (policy?.requiresIpProvenanceReview !== true) blockers.push("policy_missing_ip_provenance_review");
  if (policy?.requiresExecutablePayloadRejection !== true) blockers.push("policy_missing_executable_payload_rejection");
  if (policy?.requiresDuplicateContentDetection !== true) blockers.push("policy_missing_duplicate_content_detection");
  if (policy?.requiresAuthorityBoundaryCheck !== true) blockers.push("policy_missing_authority_boundary_check");
  if (policy?.requiresAppealOrRevisionPath !== true) blockers.push("policy_missing_appeal_or_revision_path");
  if (policy?.clientCanApproveProductionModeration !== false) blockers.push("policy_allows_client_production_moderation");
  if (policy?.clientCanCanonizeProposal !== false) blockers.push("policy_allows_client_canon");
  if (policy?.clientCanActivateProposal !== false) blockers.push("policy_allows_client_activation");
  const missingDeclared = PHASE13_REQUIRED_MODERATION_CATEGORIES.filter(
    (category) => !matrix.requiredReviewCategories?.includes(category),
  );
  if (missingDeclared.length > 0) blockers.push("policy_missing_required_review_category_declarations");
}

function decideModeration(item: Phase13ProposalModerationCase): { decision: Phase13ModerationDecision; reasonCodes: string[] } {
  const reasonCodes: string[] = [];
  if (item.signals.duplicatesExistingContentId) reasonCodes.push("duplicate_content");
  if (item.signals.containsProtectedArt) reasonCodes.push("protected_content_review_required");
  if (item.signals.missingProvenance) reasonCodes.push("ip_provenance_missing");
  if (item.signals.containsExecutablePayload) reasonCodes.push("unsafe_executable_payload");
  if (item.signals.claimsCanonAuthority) reasonCodes.push("claims_canonical_or_activation_authority");
  if (item.signals.unsafeContentRating === "block") reasonCodes.push("moderation_failure");
  return {
    decision: reasonCodes.length === 0 ? "ready_for_governance_review" : "blocked_before_vote",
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
      throw new Error("usage: npm run governance:proposal-moderation -- [--matrix matrix.json] [--out report.json] [--pretty]");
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
  runPhase13ProposalModerationMatrixCli().then((report) => {
    process.exitCode = report.status === "passed" ? 0 : 2;
  });
}
