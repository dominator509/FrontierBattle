import Ajv2020, { type ErrorObject } from "ajv/dist/2020";
import type { AnySchema } from "ajv";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

export const PHASE13_GOVERNANCE_PROPOSAL_SCHEMA_PATH =
  "content/schemas/governance_proposal_phase13_20260521.schema.json";

const allowedStatuses = new Set([
  "draft",
  "packaged",
  "submitted",
  "validated",
  "review",
  "voting",
  "approved",
  "rejected",
  "appealed",
  "timelocked",
]);
const forbiddenAtSubmission = new Set(["active", "paused", "deprecated", "superseded", "migrated", "active_canon"]);
const SHA256_PATTERN = /^sha256:[a-fA-F0-9]{64}$/;

export interface Phase13ValidationFinding {
  severity: "error" | "warning";
  code: string;
  message: string;
  path?: string;
}

export interface Phase13SchemaValidationResult {
  schemaPath: string;
  ok: boolean;
  errorCount: number;
  errors: Phase13ValidationFinding[];
}

export function validatePhase13Proposal(input: unknown, schema: unknown = loadPhase13ProposalSchema()): Phase13ValidationFinding[] {
  const findings: Phase13ValidationFinding[] = [];
  const schemaResult = validatePhase13ProposalSchema(input, schema);
  findings.push(...schemaResult.errors);
  const proposal = asRecord(input);

  if (forbiddenAtSubmission.has(String(proposal.status ?? ""))) {
    findings.push({
      severity: "error",
      code: "SELF_CANONIZATION",
      message: "Proposal cannot self-declare active/canonical status.",
      path: "/status",
    });
  }
  if (!allowedStatuses.has(String(proposal.status ?? ""))) {
    findings.push({
      severity: "error",
      code: "STATUS",
      message: "Invalid pre-activation status.",
      path: "/status",
    });
  }
  if (!Array.isArray(proposal.risk_disclosures) || proposal.risk_disclosures.length === 0) {
    findings.push({
      severity: "warning",
      code: "RISK_DISCLOSURES",
      message: "Risk disclosures should be explicit.",
      path: "/risk_disclosures",
    });
  }
  if (Array.isArray(proposal.risk_disclosures) && !proposal.risk_disclosures.includes("no_active_canon_claim")) {
    findings.push({
      severity: "error",
      code: "CANON_BOUNDARY",
      message: "Proposal must explicitly disclose that upload/review is not canon activation.",
      path: "/risk_disclosures",
    });
  }
  if (!Array.isArray(proposal.rollback_plan) || proposal.rollback_plan.length === 0) {
    findings.push({
      severity: "error",
      code: "ROLLBACK_PLAN",
      message: "Rollback/deprecation plan is required.",
      path: "/rollback_plan",
    });
  }
  if (!Array.isArray(proposal.rollout_plan) || proposal.rollout_plan.length === 0) {
    findings.push({
      severity: "error",
      code: "ROLLOUT_PLAN",
      message: "Rollout plan is required.",
      path: "/rollout_plan",
    });
  }
  if (String(proposal.content_package_hash ?? "") && !SHA256_PATTERN.test(String(proposal.content_package_hash))) {
    findings.push({
      severity: "error",
      code: "PACKAGE_HASH",
      message: "content_package_hash must be a sha256 digest.",
      path: "/content_package_hash",
    });
  } else if (
    String(proposal.content_package_hash ?? "") &&
    String(proposal.content_package_hash) !== computePhase13GovernanceProposalContentPackageHash(proposal)
  ) {
    findings.push({
      severity: "error",
      code: "PACKAGE_HASH_MISMATCH",
      message: "content_package_hash must match deterministic unsigned proposal content metadata.",
      path: "/content_package_hash",
    });
  }
  const manifestHashes = Array.isArray(proposal.manifest_hashes) ? proposal.manifest_hashes : [];
  for (const [index, hash] of manifestHashes.entries()) {
    if (!SHA256_PATTERN.test(String(hash))) {
      findings.push({
        severity: "error",
        code: "MANIFEST_HASH",
        message: "manifest_hashes entries must be sha256 digests.",
        path: `/manifest_hashes/${index}`,
      });
    } else if (String(hash) !== computePhase13GovernanceProposalManifestHash(proposal, index)) {
      findings.push({
        severity: "error",
        code: "MANIFEST_HASH_MISMATCH",
        message: "manifest_hashes entries must match deterministic proposal manifest metadata.",
        path: `/manifest_hashes/${index}`,
      });
    }
  }
  const validationReports = asRecord(proposal.validation_reports);
  for (const [key, hash] of Object.entries(validationReports)) {
    if (!SHA256_PATTERN.test(String(hash))) {
      findings.push({
        severity: "error",
        code: "VALIDATION_REPORT_HASH",
        message: `validation_reports.${key} must be a sha256 digest.`,
        path: `/validation_reports/${key}`,
      });
    } else if (String(hash) !== computePhase13GovernanceProposalValidationReportHash(proposal, key)) {
      findings.push({
        severity: "error",
        code: "VALIDATION_REPORT_HASH_MISMATCH",
        message: `validation_reports.${key} must match deterministic proposal review metadata.`,
        path: `/validation_reports/${key}`,
      });
    }
  }
  const governance = asRecord(proposal.governance);
  if (Number(governance.quorum_percent ?? 0) <= 0 || Number(governance.approval_threshold_percent ?? 0) <= 50) {
    findings.push({
      severity: "error",
      code: "GOVERNANCE_THRESHOLDS",
      message: "Governance quorum must be positive and approval threshold must exceed simple majority.",
      path: "/governance",
    });
  }
  return dedupeFindings(findings);
}

export function computePhase13GovernanceProposalContentPackageHash(proposal: unknown): string {
  const proposalRecord = asRecord(proposal);
  return stableHash({
    schema_version: "phase13.governance_content_package_hash.v1",
    proposal: unsignedProposalForEvidenceHash(proposalRecord),
  });
}

export function computePhase13GovernanceProposalManifestHash(proposal: unknown, manifestIndex: number): string {
  const proposalRecord = asRecord(proposal);
  return stableHash({
    schema_version: "phase13.governance_manifest_hash.v1",
    manifest_index: manifestIndex,
    proposal_id: proposalRecord.proposal_id ?? "",
    proposal_type: proposalRecord.proposal_type ?? "",
    target_scope: proposalRecord.target_scope ?? {},
    dependency: Array.isArray(proposalRecord.dependencies) ? proposalRecord.dependencies[manifestIndex] ?? "" : "",
    rollout_step: Array.isArray(proposalRecord.rollout_plan) ? proposalRecord.rollout_plan[manifestIndex] ?? "" : "",
    rollback_step: Array.isArray(proposalRecord.rollback_plan) ? proposalRecord.rollback_plan[manifestIndex] ?? "" : "",
  });
}

export function computePhase13GovernanceProposalValidationReportHash(proposal: unknown, reportKey: string): string {
  const proposalRecord = asRecord(proposal);
  return stableHash({
    schema_version: "phase13.governance_validation_report_hash.v1",
    report_key: reportKey,
    proposal_id: proposalRecord.proposal_id ?? "",
    proposal_type: proposalRecord.proposal_type ?? "",
    target_scope: proposalRecord.target_scope ?? {},
    governance: proposalRecord.governance ?? {},
    risk_disclosures: proposalRecord.risk_disclosures ?? [],
  });
}

export function validatePhase13ProposalSchema(
  input: unknown,
  schema: unknown = loadPhase13ProposalSchema(),
): Phase13SchemaValidationResult {
  const ajv = new Ajv2020({ allErrors: true, strict: false });
  const validate = ajv.compile(schema as AnySchema);
  const ok = validate(input);
  return {
    schemaPath: PHASE13_GOVERNANCE_PROPOSAL_SCHEMA_PATH,
    ok: Boolean(ok),
    errorCount: validate.errors?.length ?? 0,
    errors: formatAjvErrors(validate.errors),
  };
}

export function loadPhase13ProposalSchema(): unknown {
  return JSON.parse(readFileSync(PHASE13_GOVERNANCE_PROPOSAL_SCHEMA_PATH, "utf8"));
}

function formatAjvErrors(errors: ErrorObject[] | null | undefined): Phase13ValidationFinding[] {
  return (errors ?? []).map((error) => ({
    severity: "error" as const,
    code: `SCHEMA:${error.keyword}`,
    message: `${error.instancePath || "/"} ${error.message ?? "failed schema validation"}`,
    path: error.instancePath || "/",
  }));
}

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {};
}

function unsignedProposalForEvidenceHash(proposal: Record<string, unknown>): Record<string, unknown> {
  const {
    content_package_hash: _contentPackageHash,
    manifest_hashes: _manifestHashes,
    validation_reports: _validationReports,
    ...unsignedProposal
  } = proposal;
  return unsignedProposal;
}

function stableHash(value: unknown): string {
  return `sha256:${createHash("sha256").update(stableStringify(value), "utf8").digest("hex")}`;
}

function stableStringify(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(",")}]`;
  if (value && typeof value === "object") {
    return `{${Object.entries(value as Record<string, unknown>)
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([key, entry]) => `${JSON.stringify(key)}:${stableStringify(entry)}`)
      .join(",")}}`;
  }
  return JSON.stringify(value);
}

function dedupeFindings(findings: Phase13ValidationFinding[]): Phase13ValidationFinding[] {
  const seen = new Set<string>();
  return findings.filter((finding) => {
    const key = `${finding.severity}:${finding.code}:${finding.path ?? ""}:${finding.message}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
