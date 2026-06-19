import { createHash } from "node:crypto";

const NON_CANONICAL_AUTHORITY = "non_canonical_managed_secret_storage_gate";

export type Phase21ManagedSecretPurpose =
  | "indexer_rpc"
  | "indexer_database"
  | "base_sepolia_rpc"
  | "deployer_private_key"
  | "basescan_api_key"
  | "hosting_api_key"
  | "android_signing"
  | "apple_signing"
  | "release_manifest_signing"
  | "external_scan_or_audit";

export interface Phase21ManagedSecretReference {
  purpose: Phase21ManagedSecretPurpose;
  envKey: string;
  managedSecretName: string;
  provider: "github_actions" | "cloud_secret_manager" | "render_secret" | "platform_signing_store";
  exposedToClient: boolean;
  plaintextValuePresent: boolean;
  manualApprovalRequired: boolean;
}

export interface Phase21ManagedSecretStorageInput {
  references: Phase21ManagedSecretReference[];
  repositorySecretScanPassed: boolean;
  productionEnvironmentsProtected: boolean;
  rotationRunbookPresent: boolean;
  signingEventsRedacted: boolean;
}

export interface Phase21ManagedSecretStorageReport {
  schemaVersion: "phase21.managed_secret_storage.v1";
  authority: typeof NON_CANONICAL_AUTHORITY;
  reportHash: string;
  status: "ready_for_secret_provisioning" | "blocked";
  checks: string[];
  blockers: string[];
  warnings: string[];
  requiredPurposes: Phase21ManagedSecretPurpose[];
  canonicalAuthority: false;
}

export const PHASE21_REQUIRED_MANAGED_SECRET_PURPOSES: Phase21ManagedSecretPurpose[] = [
  "indexer_rpc",
  "indexer_database",
  "base_sepolia_rpc",
  "deployer_private_key",
  "basescan_api_key",
  "hosting_api_key",
  "android_signing",
  "apple_signing",
  "release_manifest_signing",
  "external_scan_or_audit",
];

const ENV_KEY_PATTERN = /^[A-Z][A-Z0-9_]*$/;
const MANAGED_SECRET_NAME_PATTERN = /^[A-Z][A-Z0-9_]{3,}$/;

export function isPhase21ManagedSecretStorageCanonicalAuthority(): false {
  return false;
}

export function computePhase21ManagedSecretStorageReportHash(
  report: Phase21ManagedSecretStorageReport | Omit<Phase21ManagedSecretStorageReport, "reportHash">,
): string {
  const payload = { ...report } as Partial<Phase21ManagedSecretStorageReport>;
  delete payload.reportHash;
  return stableHash(payload);
}

export function evaluatePhase21ManagedSecretStorageReadiness(
  input: Phase21ManagedSecretStorageInput,
): Phase21ManagedSecretStorageReport {
  const checks: string[] = [];
  const blockers: string[] = [];
  const warnings = ["managed_secret_storage_gate_is_not_secret_provisioning_evidence"];

  const referencesByPurpose = new Map<Phase21ManagedSecretPurpose, Phase21ManagedSecretReference>();
  for (const reference of input.references) {
    if (!referencesByPurpose.has(reference.purpose)) referencesByPurpose.set(reference.purpose, reference);

    if (!ENV_KEY_PATTERN.test(reference.envKey)) blockers.push(`invalid_env_key:${reference.purpose}`);
    if (!MANAGED_SECRET_NAME_PATTERN.test(reference.managedSecretName)) {
      blockers.push(`invalid_managed_secret_name:${reference.purpose}`);
    }
    if (reference.plaintextValuePresent) blockers.push(`plaintext_secret_value_present:${reference.purpose}`);
    if (reference.exposedToClient) blockers.push(`secret_exposed_to_client:${reference.purpose}`);
    if (!reference.manualApprovalRequired && requiresManualApproval(reference.purpose)) {
      blockers.push(`manual_approval_missing:${reference.purpose}`);
    }
  }

  const missingPurposes = PHASE21_REQUIRED_MANAGED_SECRET_PURPOSES.filter(
    (purpose) => !referencesByPurpose.has(purpose),
  );
  blockers.push(...missingPurposes.map((purpose) => `managed_secret_reference_missing:${purpose}`));

  if (missingPurposes.length === 0) checks.push("managed_secret_required_purposes_referenced");
  if (input.references.length > 0) checks.push("managed_secret_references_parsed");
  if (input.repositorySecretScanPassed) checks.push("repository_secret_scan_passed");
  else blockers.push("repository_secret_scan_not_passed");
  if (input.productionEnvironmentsProtected) checks.push("production_environments_protected");
  else blockers.push("production_environment_protection_missing");
  if (input.rotationRunbookPresent) checks.push("secret_rotation_runbook_present");
  else blockers.push("secret_rotation_runbook_missing");
  if (input.signingEventsRedacted) checks.push("signing_events_redacted");
  else blockers.push("signing_event_redaction_missing");

  if (blockers.length === 0) checks.push("managed_secret_storage_ready_for_provisioning");

  return finalizeReport({
    schemaVersion: "phase21.managed_secret_storage.v1",
    authority: NON_CANONICAL_AUTHORITY,
    status: blockers.length === 0 ? "ready_for_secret_provisioning" : "blocked",
    checks,
    blockers,
    warnings,
    requiredPurposes: PHASE21_REQUIRED_MANAGED_SECRET_PURPOSES,
    canonicalAuthority: false,
  });
}

function requiresManualApproval(purpose: Phase21ManagedSecretPurpose): boolean {
  return purpose.includes("signing") || purpose === "deployer_private_key";
}

function finalizeReport(report: Omit<Phase21ManagedSecretStorageReport, "reportHash">): Phase21ManagedSecretStorageReport {
  return {
    ...report,
    reportHash: computePhase21ManagedSecretStorageReportHash(report),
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
