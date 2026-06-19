import { createHash } from "node:crypto";

const NON_CANONICAL_AUTHORITY = "non_canonical_external_scan_audit_gate";

export type Phase21ExternalScanProvider =
  | "codeql"
  | "secret_scanning"
  | "dependency_review"
  | "solidity_static_analysis"
  | "independent_audit";

export interface Phase21ExternalScanEvidence {
  provider: Phase21ExternalScanProvider;
  enabled: boolean;
  managedCredentialReferencePresent: boolean;
  reportArtifactPath: string;
  blocksCriticalFindings: boolean;
  blocksHighFindings: boolean;
  latestRunRecorded: boolean;
  openCriticalFindings: number;
  openHighFindings: number;
}

export interface Phase21ExternalScanAuditInput {
  evidence: Phase21ExternalScanEvidence[];
  branchProtectionRequiresExternalChecks: boolean;
  sarifUploadConfigured: boolean;
  auditScopeCoversContracts: boolean;
  auditScopeCoversIndexerApi: boolean;
  auditScopeCoversGodotClient: boolean;
  releaseApprovalRequiresCleanExternalFindings: boolean;
}

export interface Phase21ExternalScanAuditReport {
  schemaVersion: "phase21.external_scan_audit.v1";
  authority: typeof NON_CANONICAL_AUTHORITY;
  reportHash: string;
  status: "ready_for_external_scan_rehearsal" | "blocked";
  checks: string[];
  blockers: string[];
  warnings: string[];
  requiredProviders: Phase21ExternalScanProvider[];
  canonicalAuthority: false;
}

export const PHASE21_REQUIRED_EXTERNAL_SCAN_PROVIDERS: Phase21ExternalScanProvider[] = [
  "codeql",
  "secret_scanning",
  "dependency_review",
  "solidity_static_analysis",
  "independent_audit",
];

const SAFE_ARTIFACT_PATH = /^(security|audit|reports)\/[a-z0-9._/-]+\.(sarif|json|md)$/;

export function isPhase21ExternalScanAuditCanonicalAuthority(): false {
  return false;
}

export function computePhase21ExternalScanAuditReportHash(
  report: Phase21ExternalScanAuditReport | Omit<Phase21ExternalScanAuditReport, "reportHash">,
): string {
  const payload = { ...report } as Partial<Phase21ExternalScanAuditReport>;
  delete payload.reportHash;
  return stableHash(payload);
}

export function evaluatePhase21ExternalScanAuditReadiness(
  input: Phase21ExternalScanAuditInput,
): Phase21ExternalScanAuditReport {
  const checks: string[] = [];
  const blockers: string[] = [];
  const warnings = ["external_scan_audit_gate_is_not_completed_audit_evidence"];

  const evidenceByProvider = new Map<Phase21ExternalScanProvider, Phase21ExternalScanEvidence>();
  for (const evidence of input.evidence) {
    if (!evidenceByProvider.has(evidence.provider)) evidenceByProvider.set(evidence.provider, evidence);

    if (!evidence.enabled) blockers.push(`external_scan_provider_disabled:${evidence.provider}`);
    if (!evidence.managedCredentialReferencePresent) {
      blockers.push(`external_scan_managed_credential_missing:${evidence.provider}`);
    }
    if (!SAFE_ARTIFACT_PATH.test(evidence.reportArtifactPath)) {
      blockers.push(`external_scan_artifact_path_invalid:${evidence.provider}`);
    }
    if (!evidence.blocksCriticalFindings) blockers.push(`external_scan_critical_block_missing:${evidence.provider}`);
    if (!evidence.blocksHighFindings) blockers.push(`external_scan_high_block_missing:${evidence.provider}`);
    if (!evidence.latestRunRecorded) blockers.push(`external_scan_latest_run_missing:${evidence.provider}`);
    if (evidence.openCriticalFindings > 0) {
      blockers.push(`external_scan_open_critical_findings:${evidence.provider}:${evidence.openCriticalFindings}`);
    }
    if (evidence.openHighFindings > 0) {
      blockers.push(`external_scan_open_high_findings:${evidence.provider}:${evidence.openHighFindings}`);
    }
  }

  const missingProviders = PHASE21_REQUIRED_EXTERNAL_SCAN_PROVIDERS.filter(
    (provider) => !evidenceByProvider.has(provider),
  );
  blockers.push(...missingProviders.map((provider) => `external_scan_provider_missing:${provider}`));

  if (missingProviders.length === 0) checks.push("external_scan_required_providers_referenced");
  if (input.evidence.length > 0) checks.push("external_scan_evidence_parsed");
  if (input.branchProtectionRequiresExternalChecks) checks.push("branch_protection_requires_external_checks");
  else blockers.push("branch_protection_external_checks_missing");
  if (input.sarifUploadConfigured) checks.push("sarif_upload_configured");
  else blockers.push("sarif_upload_missing");
  if (input.auditScopeCoversContracts) checks.push("audit_scope_covers_contracts");
  else blockers.push("audit_scope_contracts_missing");
  if (input.auditScopeCoversIndexerApi) checks.push("audit_scope_covers_indexer_api");
  else blockers.push("audit_scope_indexer_api_missing");
  if (input.auditScopeCoversGodotClient) checks.push("audit_scope_covers_godot_client");
  else blockers.push("audit_scope_godot_client_missing");
  if (input.releaseApprovalRequiresCleanExternalFindings) checks.push("release_requires_clean_external_findings");
  else blockers.push("release_clean_external_findings_policy_missing");

  if (blockers.length === 0) checks.push("external_scan_audit_ready_for_rehearsal");

  return finalizeReport({
    schemaVersion: "phase21.external_scan_audit.v1",
    authority: NON_CANONICAL_AUTHORITY,
    status: blockers.length === 0 ? "ready_for_external_scan_rehearsal" : "blocked",
    checks,
    blockers,
    warnings,
    requiredProviders: PHASE21_REQUIRED_EXTERNAL_SCAN_PROVIDERS,
    canonicalAuthority: false,
  });
}

function finalizeReport(report: Omit<Phase21ExternalScanAuditReport, "reportHash">): Phase21ExternalScanAuditReport {
  return {
    ...report,
    reportHash: computePhase21ExternalScanAuditReportHash(report),
  };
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
        .map(([key, entry]) => [key, canonicalize(entry)]),
    );
  }
  return value;
}
