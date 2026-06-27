import { createHash, sign as signBytes, verify as verifyBytes, type KeyLike } from "node:crypto";
import type { Phase21OnChainSettlementPackage } from "../settlement/phase21_on_chain_settlement_package_20260531";

export type Phase21ReleaseExportTarget = "android" | "ios" | "windows" | "macos" | "linux" | "web";
export type Phase21ReleaseChannel = "dev" | "internal" | "alpha" | "beta" | "release-candidate" | "production";

export interface Phase21ReleaseExportArtifact {
  target: Phase21ReleaseExportTarget;
  artifactPath: string;
  sha256: string;
  sizeBytes: number;
  signed: boolean;
}

export interface Phase21ReleaseEvidenceArtifact {
  artifactId: string;
  artifactKind: "phase19_local_security_evidence";
  artifactPath: string;
  sha256: string;
  authority: "release_evidence_not_release_approval";
}

export interface Phase21ReleaseExportManifestInput {
  releaseId: string;
  version: string;
  channel: Phase21ReleaseChannel;
  buildRef: string;
  generatedAtIso: string;
  chainId: number;
  contractAddresses: {
    settlementRegistry: string;
    titleRegistry?: string;
  };
  artifacts: readonly Phase21ReleaseExportArtifact[];
  settlementPackage: Phase21OnChainSettlementPackage;
  releaseEvidenceArtifacts?: readonly Phase21ReleaseEvidenceArtifact[];
}

export interface Phase21ReleaseExportManifest {
  schemaVersion: "phase21.release_export_manifest.v1";
  authority: "release_export_manifest_requires_external_approval";
  canonicalAuthority: false;
  releaseId: string;
  version: string;
  channel: Phase21ReleaseChannel;
  buildRef: string;
  generatedAtIso: string;
  chainId: number;
  contractAddresses: {
    settlementRegistry: string;
    titleRegistry?: string;
  };
  artifacts: Phase21ReleaseExportArtifact[];
  releaseEvidenceArtifacts: Phase21ReleaseEvidenceArtifact[];
  settlementPackageHash: string;
  finalBalancesHash: string;
  manifestHash: string;
  checks: string[];
  blockers: string[];
}

export interface Phase21SignedReleaseExportManifest {
  schemaVersion: "phase21.signed_release_export_manifest.v1";
  authority: "signed_release_export_manifest_verifiable_artifact";
  canonicalAuthority: false;
  signatureAlgorithm: "ed25519";
  manifestHash: string;
  signatureBase64: string;
  publicKeyFingerprint: string;
  signaturePath: string;
}

const REQUIRED_TARGETS: Phase21ReleaseExportTarget[] = ["android", "ios", "windows", "macos", "linux", "web"];
const RELEASE_EVIDENCE_KINDS = ["phase19_local_security_evidence"];
const SHA256_PATTERN = /^sha256:[a-f0-9]{64}$/;
const ADDRESS_PATTERN = /^0x[a-fA-F0-9]{40}$/;
const ARTIFACT_PATH_PATTERN = /^build\/exports\/(android|ios|windows|macos|linux|web)\/[a-z0-9._/-]+$/;
const RELEASE_EVIDENCE_PATH_PATTERN = /^(content|production-evidence|security|reports)\/[a-z0-9._/-]+\.json$/i;

export function buildPhase21ReleaseExportManifest(
  input: Phase21ReleaseExportManifestInput,
): Phase21ReleaseExportManifest {
  const checks: string[] = [];
  const blockers: string[] = [];

  if (!input.releaseId) blockers.push("release_id_missing");
  if (!input.version) blockers.push("release_version_missing");
  if (!input.buildRef) blockers.push("build_ref_missing");
  if (!Number.isInteger(input.chainId) || input.chainId <= 0) blockers.push("chain_id_invalid");
  if (!ADDRESS_PATTERN.test(input.contractAddresses.settlementRegistry)) blockers.push("settlement_registry_address_invalid");
  if (input.contractAddresses.titleRegistry && !ADDRESS_PATTERN.test(input.contractAddresses.titleRegistry)) {
    blockers.push("title_registry_address_invalid");
  }
  if (!input.settlementPackage.readyForBroadcast) blockers.push("settlement_package_not_ready_for_broadcast");
  if (!SHA256_PATTERN.test(input.settlementPackage.exports.settlementPackageHash)) {
    blockers.push("settlement_package_hash_invalid");
  }
  if (!SHA256_PATTERN.test(input.settlementPackage.exports.finalBalancesHash)) {
    blockers.push("final_balances_hash_invalid");
  }

  const artifactsByTarget = new Map<Phase21ReleaseExportTarget, Phase21ReleaseExportArtifact>();
  for (const artifact of input.artifacts) {
    artifactsByTarget.set(artifact.target, artifact);
    if (!ARTIFACT_PATH_PATTERN.test(artifact.artifactPath)) blockers.push(`release_export_path_invalid:${artifact.target}`);
    if (!SHA256_PATTERN.test(artifact.sha256)) blockers.push(`release_export_hash_invalid:${artifact.target}`);
    if (!Number.isSafeInteger(artifact.sizeBytes) || artifact.sizeBytes <= 0) {
      blockers.push(`release_export_size_invalid:${artifact.target}`);
    }
    if (!artifact.signed) blockers.push(`release_export_signature_missing:${artifact.target}`);
  }

  const missingTargets = REQUIRED_TARGETS.filter((target) => !artifactsByTarget.has(target));
  blockers.push(...missingTargets.map((target) => `release_export_missing:${target}`));
  if (missingTargets.length === 0) checks.push("release_export_required_targets_present");
  if (input.artifacts.every((artifact) => artifact.signed)) checks.push("release_export_artifacts_signed");
  if (input.settlementPackage.readyForBroadcast) checks.push("settlement_package_bound_to_release_export");
  const releaseEvidenceArtifacts = (input.releaseEvidenceArtifacts ?? []).map((artifact) => ({ ...artifact }));
  for (const evidence of releaseEvidenceArtifacts) {
    if (!evidence.artifactId?.trim()) blockers.push(`release_evidence_artifact_id_missing:${evidence.artifactKind}`);
    if (!RELEASE_EVIDENCE_KINDS.includes(evidence.artifactKind)) {
      blockers.push(`release_evidence_kind_invalid:${evidence.artifactKind}`);
    }
    if (!RELEASE_EVIDENCE_PATH_PATTERN.test(evidence.artifactPath)) {
      blockers.push(`release_evidence_path_invalid:${evidence.artifactKind}`);
    }
    if (!SHA256_PATTERN.test(evidence.sha256)) blockers.push(`release_evidence_hash_invalid:${evidence.artifactKind}`);
    if (evidence.authority !== "release_evidence_not_release_approval") {
      blockers.push(`release_evidence_authority_invalid:${evidence.artifactKind}`);
    }
  }
  if (releaseEvidenceArtifacts.some((artifact) => artifact.artifactKind === "phase19_local_security_evidence")) {
    checks.push("phase19_security_evidence_bound_to_release_manifest");
  }
  if (blockers.length === 0) checks.push("release_export_manifest_ready_for_signature");

  const manifestWithoutHash: Omit<Phase21ReleaseExportManifest, "manifestHash"> = {
    schemaVersion: "phase21.release_export_manifest.v1",
    authority: "release_export_manifest_requires_external_approval",
    canonicalAuthority: false,
    releaseId: input.releaseId,
    version: input.version,
    channel: input.channel,
    buildRef: input.buildRef,
    generatedAtIso: input.generatedAtIso,
    chainId: input.chainId,
    contractAddresses: normalizeContractAddresses(input.contractAddresses),
    artifacts: input.artifacts.map((artifact) => ({ ...artifact })),
    releaseEvidenceArtifacts,
    settlementPackageHash: input.settlementPackage.exports.settlementPackageHash,
    finalBalancesHash: input.settlementPackage.exports.finalBalancesHash,
    checks: [...new Set(checks)].sort(),
    blockers: [...new Set(blockers)].sort(),
  };

  return {
    ...manifestWithoutHash,
    manifestHash: computePhase21ReleaseExportManifestHash(manifestWithoutHash),
  };
}

export function computePhase21ReleaseExportManifestHash(
  manifest: Phase21ReleaseExportManifest | Omit<Phase21ReleaseExportManifest, "manifestHash">,
): string {
  const { manifestHash: _manifestHash, ...payload } = manifest as Phase21ReleaseExportManifest;
  return sha256Hash(payload);
}

export function signPhase21ReleaseExportManifest(
  manifest: Phase21ReleaseExportManifest,
  signingKey: KeyLike,
  publicKey: KeyLike,
  signaturePath: string,
): Phase21SignedReleaseExportManifest {
  if (!/^release\/signatures\/[a-z0-9._/-]+\.sig$/i.test(signaturePath)) {
    throw new Error("signaturePath must point under release/signatures and end in .sig");
  }
  if (manifest.manifestHash !== computePhase21ReleaseExportManifestHash(manifest)) {
    throw new Error("release_manifest_hash_mismatch");
  }
  const payload = manifestSigningPayload(manifest);
  return {
    schemaVersion: "phase21.signed_release_export_manifest.v1",
    authority: "signed_release_export_manifest_verifiable_artifact",
    canonicalAuthority: false,
    signatureAlgorithm: "ed25519",
    manifestHash: manifest.manifestHash,
    signatureBase64: signBytes(null, payload, signingKey).toString("base64"),
    publicKeyFingerprint: sha256Hash(exportedPublicKeyBytes(publicKey)),
    signaturePath,
  };
}

export function verifyPhase21ReleaseExportManifestSignature(
  manifest: Phase21ReleaseExportManifest,
  signedManifest: Phase21SignedReleaseExportManifest,
  publicKey: KeyLike,
): boolean {
  if (manifest.manifestHash !== computePhase21ReleaseExportManifestHash(manifest)) return false;
  if (manifest.manifestHash !== signedManifest.manifestHash) return false;
  if (signedManifest.publicKeyFingerprint !== sha256Hash(exportedPublicKeyBytes(publicKey))) return false;
  return verifyBytes(
    null,
    manifestSigningPayload(manifest),
    publicKey,
    Buffer.from(signedManifest.signatureBase64, "base64"),
  );
}

export function isPhase21ReleaseExportSigningCanonicalAuthority(): false {
  return false;
}

function normalizeContractAddresses(addresses: Phase21ReleaseExportManifestInput["contractAddresses"]) {
  return {
    settlementRegistry: addresses.settlementRegistry.toLowerCase(),
    titleRegistry: addresses.titleRegistry?.toLowerCase(),
  };
}

function manifestSigningPayload(manifest: Phase21ReleaseExportManifest): Buffer {
  const { manifestHash: _manifestHash, ...payload } = manifest;
  return Buffer.from(stableJson(payload), "utf8");
}

function exportedPublicKeyBytes(publicKey: KeyLike): string {
  if (typeof publicKey === "string" || publicKey instanceof Buffer) return publicKey.toString();
  if ("export" in publicKey) {
    return publicKey.export({ type: "spki", format: "pem" }).toString();
  }
  return String(publicKey);
}

function sha256Hash(value: unknown): string {
  return `sha256:${createHash("sha256").update(stableJson(value)).digest("hex")}`;
}

function stableJson(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(stableJson).join(",")}]`;
  if (typeof value === "bigint") return JSON.stringify(value.toString());
  if (value && typeof value === "object") {
    return `{${Object.entries(value as Record<string, unknown>)
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([key, entry]) => `${JSON.stringify(key)}:${stableJson(entry)}`)
      .join(",")}}`;
  }
  return JSON.stringify(value);
}
