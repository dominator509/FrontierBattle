import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import {
  evaluatePhase19SecurityGate,
  type Phase19SecurityGateInput,
} from "../testing/phase19_security_gate_model_20260521";
import {
  evaluatePhase21ExternalScanAuditReadiness,
  type Phase21ExternalScanAuditInput,
  type Phase21ExternalScanEvidence,
  type Phase21ExternalScanProvider,
} from "./phase21_external_scan_audit_gate_20260526";
import {
  evaluatePhase21ManagedSecretStorageReadiness,
  type Phase21ManagedSecretReference,
  type Phase21ManagedSecretPurpose,
} from "./phase21_managed_secret_storage_gate_20260526";
import {
  evaluatePhase21SecretScan,
  type Phase21SecretScanFile,
  type Phase21SecretScanReport,
} from "./phase21_secret_scan_classifier_20260524";

export const PHASE19_LOCAL_SECURITY_EVIDENCE_PACKAGE_PATH =
  "content/security-fixtures/phase19_local_security_evidence_package_20260606.json";

const SHA256_PATTERN = /^sha256:[a-f0-9]{64}$/;

export const PHASE19_REQUIRED_SECURITY_EVIDENCE_CATEGORIES = [
  "anti_cheat_replay",
  "transport_simulation",
  "gameplay_breadth",
  "world_streaming_stress",
  "telemetry_crash_paths",
  "chunk_streaming_telemetry_stress",
  "minimap_render_telemetry",
  "visual_surface_telemetry",
  "host_abuse_reputation_rehearsal",
  "repo_schema_fixture_matrix",
  "managed_secret_gate",
  "external_scan_gate",
] as const;

const PHASE19_REQUIRED_SECURITY_EVIDENCE_MARKERS: Partial<Record<Phase19SecurityEvidenceCategory, string[]>> = {
  chunk_streaming_telemetry_stress: [
    "phase18.chunk_streaming_stress_telemetry.v1",
    "phase12.chunk_stream_stress_snapshot.v1",
    "chunk_streaming_stress_telemetry_is_local_diagnostic_only",
    "production_telemetry_upload_requires_deployed_privacy_approval",
  ],
  minimap_render_telemetry: [
    "phase18.minimap_render_telemetry.v1",
    "phase12.minimap_render.v1",
    "minimap_render_telemetry_is_local_diagnostic_only",
    "can_reveal_hidden_content",
    "production_telemetry_upload_requires_deployed_privacy_approval",
  ],
  visual_surface_telemetry: [
    "phase18.visual_surface_telemetry.v1",
    "phase14.minimap_legend_payload.v1",
    "visual_surface_telemetry_is_local_diagnostic_only",
    "phase14_visual_surface_is_presentation_evidence_not_final_art",
    "production_telemetry_upload_requires_deployed_privacy_approval",
  ],
  host_abuse_reputation_rehearsal: [
    "phase16.host_abuse_reputation_matrix_report.v1",
    "non_canonical_host_abuse_reputation_rehearsal",
    "matrix_required_host_abuse_cases_present",
    "host_high_risk_eligibility_covered",
    "host_ban_state_covered",
    "host_suspension_state_covered",
  ],
  repo_schema_fixture_matrix: [
    "phase21.schema_fixture_matrix.v1",
    "repo_json_schema_validation_uses_ajv_2020",
    "all_schema_fixture_pairs_valid",
    "all_content_schemas_have_fixture_pairs",
    "required_schema_fixture_phases_covered",
    "schema_fixture_matrix_has_no_canonical_authority",
    "schema_fixture_matrix_has_no_settlement_authority",
  ],
};

export const PHASE19_REQUIRED_EXTERNAL_SECURITY_BOUNDARIES = [
  "completed_smart_contract_audit",
  "production_penetration_test",
  "live_multiplayer_load_desync_test",
  "mobile_device_profile",
  "deployed_anti_cheat_service",
  "legal_security_privacy_signoff",
] as const;

type Phase19SecurityEvidenceCategory = (typeof PHASE19_REQUIRED_SECURITY_EVIDENCE_CATEGORIES)[number];

export interface Phase19LocalSecurityEvidencePackage {
  schemaVersion: "phase19.local_security_evidence_package.v1";
  packageId: string;
  authority: "LOCAL_SECURITY_EVIDENCE_PACKAGE_NOT_AUDIT";
  canonicalAuthority: false;
  settlementAuthority: false;
  releaseApprovalAuthority: false;
  auditAuthority: false;
  abuseCaseMatrixRef: string;
  abuseCaseMatrix: Phase19SecurityGateInput;
  secretScanFixtureFiles: Phase21SecretScanFile[];
  managedSecrets: {
    references: [
      Phase21ManagedSecretPurpose,
      string,
      string,
      Phase21ManagedSecretReference["provider"],
      boolean,
    ][];
    repositorySecretScanPassed: boolean;
    productionEnvironmentsProtected: boolean;
    rotationRunbookPresent: boolean;
    signingEventsRedacted: boolean;
  };
  externalScanAudit: {
    evidence: [Phase21ExternalScanProvider, string][];
    branchProtectionRequiresExternalChecks: boolean;
    sarifUploadConfigured: boolean;
    auditScopeCoversContracts: boolean;
    auditScopeCoversIndexerApi: boolean;
    auditScopeCoversGodotClient: boolean;
    releaseApprovalRequiresCleanExternalFindings: boolean;
  };
  localEvidenceRefs: Phase19LocalSecurityEvidenceRef[];
  externalBoundaries: string[];
  validationPolicy: {
    requiresSecretScan: boolean;
    requiresManagedSecretGate: boolean;
    requiresExternalScanGate: boolean;
    requiresLocalStressEvidenceRefs: boolean;
    requiresExternalBoundaryDisclosure: boolean;
    clientCanApproveAudit: false;
    clientCanApproveRelease: false;
    clientCanSettleSecurityOutcome: false;
  };
}

export interface Phase19LocalSecurityEvidenceRef {
  evidenceId: string;
  category: Phase19SecurityEvidenceCategory;
  path: string;
  contentHash: string;
  evidenceMarkers?: string[];
}

export function computePhase19LocalSecurityEvidenceRefHash(ref: Phase19LocalSecurityEvidenceRef): string {
  const { contentHash: _contentHash, ...unsignedRef } = ref;
  return stableHash({
    schemaVersion: "phase19.local_security_evidence_ref_hash.v1",
    ...unsignedRef,
  });
}

export interface Phase19LocalSecurityEvidenceReport {
  schemaVersion: "phase19.local_security_evidence_package_report.v1";
  authority: "non_canonical_phase19_local_security_evidence_packager";
  canonicalAuthority: false;
  settlementAuthority: false;
  releaseApprovalAuthority: false;
  auditAuthority: false;
  reportHash: string;
  status: "passed" | "blocked" | "failed";
  packagePath?: string;
  packageId?: string;
  packageHash?: string;
  coveredEvidenceCategories: string[];
  missingEvidenceCategories: string[];
  disclosedExternalBoundaries: string[];
  missingExternalBoundaries: string[];
  gateStatuses: {
    phase19SecurityGatePassed: boolean;
    secretScanStatus: string;
    managedSecretStatus: string;
    externalScanAuditStatus: string;
  };
  redactedSecretScanReport?: Phase21SecretScanReport;
  blockers: string[];
  warnings: string[];
  checks: string[];
}

export function parsePhase19LocalSecurityEvidencePackage(text: string): Phase19LocalSecurityEvidencePackage {
  const parsed = JSON.parse(text) as Phase19LocalSecurityEvidencePackage;
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("phase19_local_security_evidence_package_json_not_object");
  }
  return parsed;
}

export function evaluatePhase19LocalSecurityEvidencePackage(
  input: Phase19LocalSecurityEvidencePackage,
  packagePath = PHASE19_LOCAL_SECURITY_EVIDENCE_PACKAGE_PATH,
): Phase19LocalSecurityEvidenceReport {
  const blockers: string[] = [];
  const warnings = [
    "local_security_evidence_package_is_not_audit_evidence",
    "local_security_evidence_package_is_not_release_approval",
  ];
  const checks: string[] = [];

  if (input.schemaVersion !== "phase19.local_security_evidence_package.v1") blockers.push("package_schema_invalid");
  else checks.push("package_schema_valid");
  if (input.authority !== "LOCAL_SECURITY_EVIDENCE_PACKAGE_NOT_AUDIT") blockers.push("package_authority_invalid");
  else checks.push("package_authority_non_audit");
  if (input.canonicalAuthority !== false) blockers.push("package_claims_canonical_authority");
  else checks.push("package_non_canonical");
  if (input.settlementAuthority !== false) blockers.push("package_claims_settlement_authority");
  else checks.push("package_non_settlement");
  if (input.releaseApprovalAuthority !== false) blockers.push("package_claims_release_approval");
  else checks.push("package_not_release_approval");
  if (input.auditAuthority !== false) blockers.push("package_claims_audit_authority");
  else checks.push("package_not_audit_authority");
  if (!input.packageId?.trim()) blockers.push("package_id_missing");
  if (!input.abuseCaseMatrixRef?.trim()) blockers.push("abuse_case_matrix_ref_missing");

  if (input.validationPolicy?.requiresSecretScan !== true) blockers.push("policy_missing_secret_scan_requirement");
  if (input.validationPolicy?.requiresManagedSecretGate !== true) blockers.push("policy_missing_managed_secret_requirement");
  if (input.validationPolicy?.requiresExternalScanGate !== true) blockers.push("policy_missing_external_scan_requirement");
  if (input.validationPolicy?.requiresLocalStressEvidenceRefs !== true) {
    blockers.push("policy_missing_local_stress_evidence_requirement");
  }
  if (input.validationPolicy?.requiresExternalBoundaryDisclosure !== true) {
    blockers.push("policy_missing_external_boundary_disclosure");
  }
  if (input.validationPolicy?.clientCanApproveAudit !== false) blockers.push("policy_allows_client_audit_approval");
  if (input.validationPolicy?.clientCanApproveRelease !== false) blockers.push("policy_allows_client_release_approval");
  if (input.validationPolicy?.clientCanSettleSecurityOutcome !== false) {
    blockers.push("policy_allows_client_security_settlement");
  }

  const phase19SecurityGate = evaluatePhase19SecurityGate(input.abuseCaseMatrix);
  if (phase19SecurityGate.passed) checks.push("phase19_security_gate_passed");
  else blockers.push("phase19_security_gate_blocked");

  const secretScan = evaluatePhase21SecretScan({ files: input.secretScanFixtureFiles ?? [] });
  if (secretScan.status === "passed") checks.push("secret_scan_passed");
  else blockers.push("secret_scan_blocked");

  const managedSecretReport = evaluatePhase21ManagedSecretStorageReadiness({
    references: normalizeManagedSecretReferences(input.managedSecrets?.references ?? []),
    repositorySecretScanPassed: input.managedSecrets?.repositorySecretScanPassed === true,
    productionEnvironmentsProtected: input.managedSecrets?.productionEnvironmentsProtected === true,
    rotationRunbookPresent: input.managedSecrets?.rotationRunbookPresent === true,
    signingEventsRedacted: input.managedSecrets?.signingEventsRedacted === true,
  });
  if (managedSecretReport.status === "ready_for_secret_provisioning") checks.push("managed_secret_gate_ready");
  else blockers.push("managed_secret_gate_blocked");

  const externalScanAuditReport = evaluatePhase21ExternalScanAuditReadiness(
    normalizeExternalScanAuditInput(input.externalScanAudit),
  );
  if (externalScanAuditReport.status === "ready_for_external_scan_rehearsal") {
    checks.push("external_scan_audit_gate_ready_for_rehearsal");
  } else {
    blockers.push("external_scan_audit_gate_blocked");
  }

  const coveredEvidenceCategories = Array.from(
    new Set((input.localEvidenceRefs ?? []).map((entry) => entry.category).filter(Boolean)),
  ).sort();
  const missingEvidenceCategories = PHASE19_REQUIRED_SECURITY_EVIDENCE_CATEGORIES.filter(
    (category) => !coveredEvidenceCategories.includes(category),
  );
  if (missingEvidenceCategories.length === 0) checks.push("required_local_security_evidence_refs_present");
  else blockers.push("local_security_evidence_refs_missing");

  for (const ref of input.localEvidenceRefs ?? []) {
    const prefix = `local_security_evidence_ref:${ref.evidenceId || "missing_id"}`;
    if (!ref.evidenceId?.trim()) blockers.push(`${prefix}:evidence_id_missing`);
    if (!PHASE19_REQUIRED_SECURITY_EVIDENCE_CATEGORIES.includes(ref.category)) {
      blockers.push(`${prefix}:category_invalid`);
    }
    if (!ref.path?.trim()) blockers.push(`${prefix}:path_missing`);
    if (!SHA256_PATTERN.test(ref.contentHash ?? "")) blockers.push(`${prefix}:content_hash_invalid`);
    else if (ref.contentHash !== computePhase19LocalSecurityEvidenceRefHash(ref)) {
      blockers.push(`${prefix}:content_hash_mismatch`);
    }
    const requiredMarkers = PHASE19_REQUIRED_SECURITY_EVIDENCE_MARKERS[ref.category] ?? [];
    if (requiredMarkers.length > 0) {
      const evidenceMarkers = Array.isArray(ref.evidenceMarkers) ? ref.evidenceMarkers : [];
      const missingMarkers = requiredMarkers.filter((marker) => !evidenceMarkers.includes(marker));
      if (missingMarkers.length === 0) checks.push(`${prefix}:required_markers_present`);
      else blockers.push(`${prefix}:required_markers_missing`);
    }
  }

  const disclosedExternalBoundaries = Array.isArray(input.externalBoundaries) ? input.externalBoundaries.slice().sort() : [];
  const missingExternalBoundaries = PHASE19_REQUIRED_EXTERNAL_SECURITY_BOUNDARIES.filter(
    (boundary) => !disclosedExternalBoundaries.includes(boundary),
  );
  if (missingExternalBoundaries.length === 0) checks.push("required_external_security_boundaries_disclosed");
  else blockers.push("external_security_boundaries_missing");

  return finalizePhase19LocalSecurityEvidenceReport({
    schemaVersion: "phase19.local_security_evidence_package_report.v1",
    authority: "non_canonical_phase19_local_security_evidence_packager",
    canonicalAuthority: false,
    settlementAuthority: false,
    releaseApprovalAuthority: false,
    auditAuthority: false,
    status: blockers.length === 0 ? "passed" : "blocked",
    packagePath,
    packageId: input.packageId,
    packageHash: stableHash(input),
    coveredEvidenceCategories,
    missingEvidenceCategories,
    disclosedExternalBoundaries,
    missingExternalBoundaries,
    gateStatuses: {
      phase19SecurityGatePassed: phase19SecurityGate.passed,
      secretScanStatus: secretScan.status,
      managedSecretStatus: managedSecretReport.status,
      externalScanAuditStatus: externalScanAuditReport.status,
    },
    redactedSecretScanReport: redactSecretScanReport(secretScan),
    blockers: Array.from(new Set(blockers)),
    warnings,
    checks,
  });
}

export async function runPhase19LocalSecurityEvidencePackageCli(
  argv = process.argv.slice(2),
  io: {
    readText?: (path: string) => Promise<string>;
    writeText?: (path: string, text: string) => Promise<void>;
    stdout?: (text: string) => void;
    stderr?: (text: string) => void;
  } = {},
): Promise<Phase19LocalSecurityEvidenceReport> {
  const input = parseArgs(argv);
  const readText = io.readText ?? ((path) => readFile(path, "utf8"));
  const writeText = io.writeText ?? ((path, text) => writeFile(path, text, "utf8"));
  const stdout = io.stdout ?? ((text) => process.stdout.write(text));
  const stderr = io.stderr ?? ((text) => process.stderr.write(text));
  const packagePath = input.packagePath ?? PHASE19_LOCAL_SECURITY_EVIDENCE_PACKAGE_PATH;
  try {
    const evidencePackage = parsePhase19LocalSecurityEvidencePackage(await readText(packagePath));
    const report = evaluatePhase19LocalSecurityEvidencePackage(evidencePackage, packagePath);
    const rendered = JSON.stringify(report, null, input.pretty ? 2 : 0);
    if (input.outPath) await writeText(input.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    if (report.status !== "passed") {
      stderr(`Phase 19 local security evidence ${report.status}: ${report.blockers.join(", ")}\n`);
    }
    return report;
  } catch (error) {
    const report = finalizePhase19LocalSecurityEvidenceReport({
      schemaVersion: "phase19.local_security_evidence_package_report.v1",
      authority: "non_canonical_phase19_local_security_evidence_packager",
      canonicalAuthority: false,
      settlementAuthority: false,
      releaseApprovalAuthority: false,
      auditAuthority: false,
      status: "failed",
      packagePath,
      coveredEvidenceCategories: [],
      missingEvidenceCategories: [...PHASE19_REQUIRED_SECURITY_EVIDENCE_CATEGORIES],
      disclosedExternalBoundaries: [],
      missingExternalBoundaries: [...PHASE19_REQUIRED_EXTERNAL_SECURITY_BOUNDARIES],
      gateStatuses: {
        phase19SecurityGatePassed: false,
        secretScanStatus: "failed",
        managedSecretStatus: "blocked",
        externalScanAuditStatus: "blocked",
      },
      blockers: [`phase19_local_security_evidence_package_failed:${messageFromError(error)}`],
      warnings: [
        "local_security_evidence_package_is_not_audit_evidence",
        "local_security_evidence_package_is_not_release_approval",
      ],
      checks: [],
    });
    const rendered = JSON.stringify(report, null, input.pretty ? 2 : 0);
    if (input.outPath) await writeText(input.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    stderr(`Phase 19 local security evidence failed: ${messageFromError(error)}\n`);
    return report;
  }
}

function finalizePhase19LocalSecurityEvidenceReport(
  report: Omit<Phase19LocalSecurityEvidenceReport, "reportHash">,
): Phase19LocalSecurityEvidenceReport {
  return {
    ...report,
    reportHash: computePhase19LocalSecurityEvidenceReportHash(report),
  };
}

export function computePhase19LocalSecurityEvidenceReportHash(
  report: Phase19LocalSecurityEvidenceReport | Omit<Phase19LocalSecurityEvidenceReport, "reportHash">,
): string {
  const payload = { ...report } as Record<string, unknown>;
  delete payload.reportHash;
  return stableHash(payload);
}

function normalizeManagedSecretReferences(
  rows: Phase19LocalSecurityEvidencePackage["managedSecrets"]["references"],
): Phase21ManagedSecretReference[] {
  return rows.map(([purpose, envKey, managedSecretName, provider, manualApprovalRequired]) => ({
    purpose,
    envKey,
    managedSecretName,
    provider,
    exposedToClient: false,
    plaintextValuePresent: false,
    manualApprovalRequired,
  }));
}

function normalizeExternalScanAuditInput(
  input: Phase19LocalSecurityEvidencePackage["externalScanAudit"],
): Phase21ExternalScanAuditInput {
  const evidence: Phase21ExternalScanEvidence[] = (input?.evidence ?? []).map(([provider, reportArtifactPath]) => ({
    provider,
    enabled: true,
    managedCredentialReferencePresent: true,
    reportArtifactPath,
    blocksCriticalFindings: true,
    blocksHighFindings: true,
    latestRunRecorded: true,
    openCriticalFindings: 0,
    openHighFindings: 0,
  }));

  return {
    evidence,
    branchProtectionRequiresExternalChecks: input?.branchProtectionRequiresExternalChecks === true,
    sarifUploadConfigured: input?.sarifUploadConfigured === true,
    auditScopeCoversContracts: input?.auditScopeCoversContracts === true,
    auditScopeCoversIndexerApi: input?.auditScopeCoversIndexerApi === true,
    auditScopeCoversGodotClient: input?.auditScopeCoversGodotClient === true,
    releaseApprovalRequiresCleanExternalFindings: input?.releaseApprovalRequiresCleanExternalFindings === true,
  };
}

function redactSecretScanReport(report: Phase21SecretScanReport): Phase21SecretScanReport {
  return {
    ...report,
    findings: report.findings.map((entry) => ({
      ...entry,
      finding: {
        ...entry.finding,
        excerpt: "[redacted]",
      },
    })),
  };
}

function parseArgs(argv: string[]): { packagePath?: string; outPath?: string; pretty: boolean } {
  const input: { packagePath?: string; outPath?: string; pretty: boolean } = { pretty: false };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--package") input.packagePath = requireValue(argv, ++index, arg);
    else if (arg === "--out") input.outPath = requireValue(argv, ++index, arg);
    else if (arg === "--pretty") input.pretty = true;
    else if (arg === "--help" || arg === "-h") {
      throw new Error("usage: npm run security:evidence-package -- [--package package.json] [--out report.json] [--pretty]");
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
  runPhase19LocalSecurityEvidencePackageCli().then((report) => {
    process.exitCode = report.status === "passed" ? 0 : 2;
  });
}
