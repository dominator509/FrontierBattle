import { createHash } from "node:crypto";

const NON_CANONICAL_AUTHORITY = "non_canonical_platform_export_execution_gate";

export type Phase21PlatformExportTarget = "android" | "ios" | "windows" | "macos" | "linux" | "web";

export interface Phase21PlatformExportArtifact {
  target: Phase21PlatformExportTarget;
  artifactPath: string;
  sha256: string;
  sizeBytes: number;
  unsignedDevProfile: boolean;
  executedExport: boolean;
  smokeTestPassed: boolean;
  signingEvidencePresent: boolean;
  notarizationEvidencePresent: boolean;
  platformPolicyReviewPresent: boolean;
  secretsBundled: boolean;
}

export interface Phase21PlatformExportExecutionInput {
  artifacts: Phase21PlatformExportArtifact[];
  exportTemplatesInstalled: boolean;
  releaseManifestUpdated: boolean;
  artifactHashesRecorded: boolean;
  deterministicReplaySmokePassed: boolean;
  telemetryRedactionSmokePassed: boolean;
}

export interface Phase21PlatformExportExecutionReport {
  schemaVersion: "phase21.platform_export_execution.v1";
  authority: typeof NON_CANONICAL_AUTHORITY;
  reportHash: string;
  status: "ready_for_export_review" | "blocked";
  checks: string[];
  blockers: string[];
  warnings: string[];
  requiredTargets: Phase21PlatformExportTarget[];
  canonicalAuthority: false;
}

export const PHASE21_REQUIRED_EXPORT_TARGETS: Phase21PlatformExportTarget[] = [
  "android",
  "ios",
  "windows",
  "macos",
  "linux",
  "web",
];

const ARTIFACT_PATH_PATTERN = /^build\/exports\/(android|ios|windows|macos|linux|web)\/[a-z0-9._/-]+$/;
const SHA256_PATTERN = /^sha256:[a-f0-9]{64}$/;

export function isPhase21PlatformExportExecutionCanonicalAuthority(): false {
  return false;
}

export function computePhase21PlatformExportExecutionReportHash(
  report: Phase21PlatformExportExecutionReport | Omit<Phase21PlatformExportExecutionReport, "reportHash">,
): string {
  const payload = { ...report } as Partial<Phase21PlatformExportExecutionReport>;
  delete payload.reportHash;
  return stableHash(payload);
}

export function evaluatePhase21PlatformExportExecutionReadiness(
  input: Phase21PlatformExportExecutionInput,
): Phase21PlatformExportExecutionReport {
  const checks: string[] = [];
  const blockers: string[] = [];
  const warnings = ["platform_export_execution_gate_is_not_store_or_release_approval"];

  const artifactsByTarget = new Map<Phase21PlatformExportTarget, Phase21PlatformExportArtifact>();
  for (const artifact of input.artifacts) {
    if (!artifactsByTarget.has(artifact.target)) artifactsByTarget.set(artifact.target, artifact);

    if (!ARTIFACT_PATH_PATTERN.test(artifact.artifactPath)) {
      blockers.push(`export_artifact_path_invalid:${artifact.target}`);
    }
    if (!SHA256_PATTERN.test(artifact.sha256)) blockers.push(`export_artifact_hash_invalid:${artifact.target}`);
    if (!Number.isSafeInteger(artifact.sizeBytes) || artifact.sizeBytes <= 0) {
      blockers.push(`export_artifact_size_invalid:${artifact.target}`);
    }
    if (!artifact.executedExport) blockers.push(`export_not_executed:${artifact.target}`);
    if (!artifact.smokeTestPassed) blockers.push(`export_smoke_test_missing:${artifact.target}`);
    if (artifact.secretsBundled) blockers.push(`export_contains_secret_material:${artifact.target}`);
    if (artifact.unsignedDevProfile) warnings.push(`export_uses_unsigned_dev_profile:${artifact.target}`);
    if (requiresSigning(artifact.target) && !artifact.signingEvidencePresent) {
      blockers.push(`export_signing_evidence_missing:${artifact.target}`);
    }
    if (artifact.target === "macos" && !artifact.notarizationEvidencePresent) {
      blockers.push("export_notarization_evidence_missing:macos");
    }
    if (requiresPlatformPolicyReview(artifact.target) && !artifact.platformPolicyReviewPresent) {
      blockers.push(`export_platform_policy_review_missing:${artifact.target}`);
    }
  }

  const missingTargets = PHASE21_REQUIRED_EXPORT_TARGETS.filter((target) => !artifactsByTarget.has(target));
  blockers.push(...missingTargets.map((target) => `export_artifact_missing:${target}`));

  if (missingTargets.length === 0) checks.push("platform_export_required_targets_present");
  if (input.artifacts.length > 0) checks.push("platform_export_artifacts_parsed");
  if (input.exportTemplatesInstalled) checks.push("godot_export_templates_installed");
  else blockers.push("godot_export_templates_missing");
  if (input.releaseManifestUpdated) checks.push("release_manifest_updated_with_exports");
  else blockers.push("release_manifest_export_update_missing");
  if (input.artifactHashesRecorded) checks.push("platform_export_hashes_recorded");
  else blockers.push("platform_export_hashes_missing");
  if (input.deterministicReplaySmokePassed) checks.push("deterministic_replay_export_smoke_passed");
  else blockers.push("deterministic_replay_export_smoke_missing");
  if (input.telemetryRedactionSmokePassed) checks.push("telemetry_redaction_export_smoke_passed");
  else blockers.push("telemetry_redaction_export_smoke_missing");

  if (blockers.length === 0) checks.push("platform_exports_ready_for_review");

  return finalizeReport({
    schemaVersion: "phase21.platform_export_execution.v1",
    authority: NON_CANONICAL_AUTHORITY,
    status: blockers.length === 0 ? "ready_for_export_review" : "blocked",
    checks,
    blockers,
    warnings,
    requiredTargets: PHASE21_REQUIRED_EXPORT_TARGETS,
    canonicalAuthority: false,
  });
}

function requiresSigning(target: Phase21PlatformExportTarget): boolean {
  return target === "android" || target === "ios" || target === "windows" || target === "macos";
}

function requiresPlatformPolicyReview(target: Phase21PlatformExportTarget): boolean {
  return target === "android" || target === "ios" || target === "web";
}

function finalizeReport(
  report: Omit<Phase21PlatformExportExecutionReport, "reportHash">,
): Phase21PlatformExportExecutionReport {
  return {
    ...report,
    reportHash: computePhase21PlatformExportExecutionReportHash(report),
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
