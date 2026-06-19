import { createHash } from "node:crypto";

const NON_CANONICAL_AUTHORITY = "non_canonical_signed_artifact_evidence_gate";

export type Phase21SignedArtifactTarget =
  | "android"
  | "ios"
  | "windows"
  | "macos"
  | "linux"
  | "web"
  | "release_manifest"
  | "canon_package";

export interface Phase21SignedArtifactEvidence {
  target: Phase21SignedArtifactTarget;
  artifactSha256: string;
  signaturePath: string;
  publicVerificationHash: string;
  managedSigningKeyReference: string;
  signingLogRedacted: boolean;
  manualApprovalRecorded: boolean;
  rawSigningMaterialPresent: boolean;
}

export interface Phase21SignedArtifactReleaseEvidenceRef {
  artifactId: string;
  artifactKind: "phase19_local_security_evidence";
  artifactPath: string;
  sha256: string;
  authority: "release_evidence_not_release_approval";
}

export interface Phase21SignedArtifactEvidenceInput {
  artifacts: Phase21SignedArtifactEvidence[];
  releaseEvidenceArtifacts?: Phase21SignedArtifactReleaseEvidenceRef[];
  releaseManifestSignaturePresent: boolean;
  canonPackageSignaturePresent: boolean;
  signingSecretsManaged: boolean;
  productionSigningEnvironmentProtected: boolean;
  verificationInstructionsPublished: boolean;
}

export interface Phase21SignedArtifactEvidenceReport {
  schemaVersion: "phase21.signed_artifact_evidence.v1";
  authority: typeof NON_CANONICAL_AUTHORITY;
  reportHash: string;
  status: "ready_for_signature_review" | "blocked";
  checks: string[];
  blockers: string[];
  warnings: string[];
  requiredTargets: Phase21SignedArtifactTarget[];
  canonicalAuthority: false;
}

export const PHASE21_REQUIRED_SIGNED_ARTIFACT_TARGETS: Phase21SignedArtifactTarget[] = [
  "android",
  "ios",
  "windows",
  "macos",
  "linux",
  "web",
  "release_manifest",
  "canon_package",
];

const SHA256_PATTERN = /^sha256:[a-f0-9]{64}$/;
const SIGNATURE_PATH_PATTERN = /^release\/signatures\/[a-z0-9._/-]+\.(sig|minisig|asc)$/;
const RELEASE_EVIDENCE_PATH_PATTERN = /^(content|production-evidence|security|reports)\/[a-z0-9._/-]+\.json$/i;
const MANAGED_KEY_PATTERN = /^[A-Z][A-Z0-9_]{3,}$/;

export function isPhase21SignedArtifactEvidenceCanonicalAuthority(): false {
  return false;
}

export function computePhase21SignedArtifactEvidenceReportHash(
  report: Phase21SignedArtifactEvidenceReport | Omit<Phase21SignedArtifactEvidenceReport, "reportHash">,
): string {
  const payload = { ...report } as Partial<Phase21SignedArtifactEvidenceReport>;
  delete payload.reportHash;
  return stableHash(payload);
}

export function evaluatePhase21SignedArtifactEvidenceReadiness(
  input: Phase21SignedArtifactEvidenceInput,
): Phase21SignedArtifactEvidenceReport {
  const checks: string[] = [];
  const blockers: string[] = [];
  const warnings = ["signed_artifact_evidence_gate_is_not_signature_or_release_approval"];

  const artifactsByTarget = new Map<Phase21SignedArtifactTarget, Phase21SignedArtifactEvidence>();
  for (const artifact of input.artifacts) {
    if (!artifactsByTarget.has(artifact.target)) artifactsByTarget.set(artifact.target, artifact);

    if (!SHA256_PATTERN.test(artifact.artifactSha256)) blockers.push(`signed_artifact_hash_invalid:${artifact.target}`);
    if (!SIGNATURE_PATH_PATTERN.test(artifact.signaturePath)) {
      blockers.push(`signed_artifact_signature_path_invalid:${artifact.target}`);
    }
    if (!SHA256_PATTERN.test(artifact.publicVerificationHash)) {
      blockers.push(`signed_artifact_public_verification_hash_invalid:${artifact.target}`);
    }
    if (!MANAGED_KEY_PATTERN.test(artifact.managedSigningKeyReference)) {
      blockers.push(`signed_artifact_managed_key_missing:${artifact.target}`);
    }
    if (!artifact.signingLogRedacted) blockers.push(`signed_artifact_log_redaction_missing:${artifact.target}`);
    if (!artifact.manualApprovalRecorded) blockers.push(`signed_artifact_manual_approval_missing:${artifact.target}`);
    if (artifact.rawSigningMaterialPresent) blockers.push(`signed_artifact_raw_signing_material_present:${artifact.target}`);
  }

  for (const evidence of input.releaseEvidenceArtifacts ?? []) {
    if (!evidence.artifactId?.trim()) blockers.push(`release_evidence_artifact_id_missing:${evidence.artifactKind}`);
    if (evidence.artifactKind !== "phase19_local_security_evidence") {
      blockers.push(`release_evidence_kind_invalid:${evidence.artifactKind}`);
    }
    if (!RELEASE_EVIDENCE_PATH_PATTERN.test(evidence.artifactPath)) {
      blockers.push(`release_evidence_path_invalid:${evidence.artifactKind}`);
    }
    if (!/^sha256:[a-f0-9]{64}$/.test(evidence.sha256)) blockers.push(`release_evidence_hash_invalid:${evidence.artifactKind}`);
    if (evidence.authority !== "release_evidence_not_release_approval") {
      blockers.push(`release_evidence_authority_invalid:${evidence.artifactKind}`);
    }
  }

  const missingTargets = PHASE21_REQUIRED_SIGNED_ARTIFACT_TARGETS.filter(
    (target) => !artifactsByTarget.has(target),
  );
  blockers.push(...missingTargets.map((target) => `signed_artifact_evidence_missing:${target}`));

  if (missingTargets.length === 0) checks.push("signed_artifact_required_targets_present");
  if (input.artifacts.length > 0) checks.push("signed_artifact_evidence_parsed");
  if ((input.releaseEvidenceArtifacts ?? []).length > 0) checks.push("release_evidence_artifacts_parsed");
  if (input.releaseManifestSignaturePresent) checks.push("release_manifest_signature_present");
  else blockers.push("release_manifest_signature_missing");
  if (input.canonPackageSignaturePresent) checks.push("canon_package_signature_present");
  else blockers.push("canon_package_signature_missing");
  if (input.signingSecretsManaged) checks.push("signing_secrets_managed");
  else blockers.push("signing_secrets_not_managed");
  if (input.productionSigningEnvironmentProtected) checks.push("production_signing_environment_protected");
  else blockers.push("production_signing_environment_protection_missing");
  if (input.verificationInstructionsPublished) checks.push("public_verification_instructions_published");
  else blockers.push("public_verification_instructions_missing");

  if (blockers.length === 0) checks.push("signed_artifacts_ready_for_review");

  return finalizeReport({
    schemaVersion: "phase21.signed_artifact_evidence.v1",
    authority: NON_CANONICAL_AUTHORITY,
    status: blockers.length === 0 ? "ready_for_signature_review" : "blocked",
    checks,
    blockers,
    warnings,
    requiredTargets: PHASE21_REQUIRED_SIGNED_ARTIFACT_TARGETS,
    canonicalAuthority: false,
  });
}

function finalizeReport(report: Omit<Phase21SignedArtifactEvidenceReport, "reportHash">): Phase21SignedArtifactEvidenceReport {
  return {
    ...report,
    reportHash: computePhase21SignedArtifactEvidenceReportHash(report),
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
