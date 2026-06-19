import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import {
  evaluatePhase21SignedArtifactEvidenceReadiness,
  type Phase21SignedArtifactEvidence,
  type Phase21SignedArtifactEvidenceInput,
  type Phase21SignedArtifactTarget,
} from "./phase21_signed_artifact_evidence_gate_20260526";
import {
  computePhase21ReleaseExportManifestHash,
  type Phase21ReleaseExportManifest,
  type Phase21ReleaseExportTarget,
} from "./phase21_release_export_signing_20260531";

export interface Phase21SignedArtifactSignatureMetadata {
  artifacts: Phase21SignedArtifactSignatureMetadataArtifact[];
  releaseManifestSignaturePresent: boolean;
  canonPackageSignaturePresent: boolean;
  signingSecretsManaged: boolean;
  productionSigningEnvironmentProtected: boolean;
  verificationInstructionsPublished: boolean;
}

export interface Phase21SignedArtifactSignatureMetadataArtifact {
  target: Phase21SignedArtifactTarget;
  artifactSha256?: string;
  signaturePath: string;
  publicVerificationHash: string;
  managedSigningKeyReference: string;
  signingLogRedacted: boolean;
  manualApprovalRecorded: boolean;
  rawSigningMaterialPresent: boolean;
}

export interface Phase21SignedArtifactEvidenceFromManifestReport {
  schemaVersion: "phase21.signed_artifact_evidence_from_manifest.v1";
  authority: "non_canonical_signed_artifact_evidence_generator";
  canonicalAuthority: false;
  reportHash: string;
  status: "ready_for_signature_review" | "blocked" | "failed";
  releaseManifestPath?: string;
  signatureMetadataPath?: string;
  evidenceOut?: string;
  reportOut?: string;
  artifactCount: number;
  releaseManifestSha256?: string;
  readiness: ReturnType<typeof evaluatePhase21SignedArtifactEvidenceReadiness>;
  checks: string[];
  blockers: string[];
  warnings: string[];
  evidence?: Phase21SignedArtifactEvidenceInput;
}

export interface Phase21SignedArtifactEvidenceFromManifestIo {
  readText(path: string): Promise<string>;
  writeText(path: string, text: string): Promise<void>;
  stdout(text: string): void;
  stderr(text: string): void;
  env: Record<string, string | undefined>;
}

interface ParsedArgs {
  releaseManifestPath?: string;
  signatureMetadataPath?: string;
  evidenceOut?: string;
  reportOut?: string;
  pretty: boolean;
}

const USAGE = [
  "Usage: npm run release:signed-artifacts-from-manifest -- --release-manifest <manifest.json> --signature-metadata <signature-metadata.json> --evidence-out <signed-artifact-evidence.json> [--out <report.json>] [--pretty]",
  "",
  "Environment fallbacks: RELEASE_MANIFEST_JSON, SIGNED_ARTIFACT_SIGNATURE_METADATA_JSON.",
].join("\n");

const PLATFORM_TARGETS: Phase21ReleaseExportTarget[] = ["android", "ios", "windows", "macos", "linux", "web"];

export async function runPhase21SignedArtifactEvidenceFromManifestCli(
  args: readonly string[],
  io: Phase21SignedArtifactEvidenceFromManifestIo = nodeIo,
): Promise<Phase21SignedArtifactEvidenceFromManifestReport> {
  const parsed = parseArgs(args, io.env);
  const report = await buildPhase21SignedArtifactEvidenceFromManifestReport(parsed, io);
  const json = `${JSON.stringify(report, null, parsed.pretty ? 2 : 0)}\n`;
  if (parsed.reportOut) await io.writeText(parsed.reportOut, json);
  else io.stdout(json);
  if (report.status !== "ready_for_signature_review") {
    io.stderr(`Phase 21 signed artifact evidence generation ${report.status}: ${report.blockers.join(", ")}\n`);
  }
  return report;
}

export async function buildPhase21SignedArtifactEvidenceFromManifestReport(
  input: {
    releaseManifestPath?: string;
    signatureMetadataPath?: string;
    evidenceOut?: string;
    reportOut?: string;
  },
  io: Pick<Phase21SignedArtifactEvidenceFromManifestIo, "readText" | "writeText">,
): Promise<Phase21SignedArtifactEvidenceFromManifestReport> {
  const checks: string[] = [];
  const blockers: string[] = [];
  const warnings = [
    "signed_artifact_evidence_generator_is_not_signature_release_or_platform_approval",
    "operator_signature_metadata_must_come_from_external_signing_workflow",
  ];

  if (!input.releaseManifestPath) blockers.push("release_manifest_path_missing");
  if (!input.signatureMetadataPath) blockers.push("signature_metadata_path_missing");
  if (!input.evidenceOut) blockers.push("evidence_output_missing");
  if (blockers.length > 0) return baseReport(input, "blocked", emptyReadiness(), checks, blockers, warnings, 0);

  try {
    const manifestText = await io.readText(input.releaseManifestPath as string);
    checks.push("release_manifest_loaded");
    const metadataText = await io.readText(input.signatureMetadataPath as string);
    checks.push("signature_metadata_loaded");
    const manifest = parseManifest(manifestText);
    const metadata = parseMetadata(metadataText);
    const releaseManifestSha256 = sha256Text(manifestText);
    const expectedManifestHash = computePhase21ReleaseExportManifestHash(manifest);
    if (manifest.manifestHash !== expectedManifestHash) blockers.push("release_manifest_hash_mismatch");
    else checks.push("release_manifest_hash_verified");
    const evidence = buildEvidenceFromManifest(manifest, metadata, releaseManifestSha256, blockers, checks);
    const readiness = evaluatePhase21SignedArtifactEvidenceReadiness(evidence);
    blockers.push(...readiness.blockers);
    const dedupedBlockers = [...new Set(blockers)].sort();
    const status = dedupedBlockers.length === 0 ? "ready_for_signature_review" : "blocked";
    if (status === "ready_for_signature_review") {
      await io.writeText(input.evidenceOut as string, `${JSON.stringify(evidence, null, 2)}\n`);
      checks.push("signed_artifact_evidence_written");
    }

    return baseReport(
      input,
      status,
      readiness,
      checks,
      dedupedBlockers,
      warnings,
      evidence.artifacts.length,
      releaseManifestSha256,
      evidence,
    );
  } catch (error) {
    blockers.push(`signed_artifact_evidence_generation_failed:${messageFromError(error)}`);
    return baseReport(input, "failed", emptyReadiness(), checks, blockers, warnings, 0);
  }
}

export function computePhase21SignedArtifactEvidenceFromManifestReportHash(
  report:
    | Phase21SignedArtifactEvidenceFromManifestReport
    | Omit<Phase21SignedArtifactEvidenceFromManifestReport, "reportHash">,
): string {
  const { reportHash: _reportHash, ...payload } = report as Phase21SignedArtifactEvidenceFromManifestReport;
  return sha256Text(stableJson(payload));
}

function buildEvidenceFromManifest(
  manifest: Phase21ReleaseExportManifest,
  metadata: Phase21SignedArtifactSignatureMetadata,
  releaseManifestSha256: string,
  blockers: string[],
  checks: string[],
): Phase21SignedArtifactEvidenceInput {
  if (manifest.schemaVersion !== "phase21.release_export_manifest.v1") blockers.push("release_manifest_schema_invalid");
  if (manifest.canonicalAuthority !== false) blockers.push("release_manifest_claims_canonical_authority");
  if (manifest.blockers.length > 0) {
    blockers.push(...manifest.blockers.map((blocker) => `release_manifest_not_ready:${blocker}`));
  }

  const metadataByTarget = new Map(metadata.artifacts.map((artifact) => [artifact.target, artifact]));
  const artifacts: Phase21SignedArtifactEvidence[] = [];
  for (const target of PLATFORM_TARGETS) {
    const manifestArtifact = manifest.artifacts.find((artifact) => artifact.target === target);
    const metadataArtifact = metadataByTarget.get(target);
    if (!manifestArtifact) {
      blockers.push(`release_manifest_artifact_missing:${target}`);
      continue;
    }
    if (!metadataArtifact) {
      blockers.push(`signature_metadata_missing:${target}`);
      continue;
    }
    if (metadataArtifact.artifactSha256 && metadataArtifact.artifactSha256 !== manifestArtifact.sha256) {
      blockers.push(`signature_metadata_hash_mismatch:${target}`);
    }
    artifacts.push(toEvidenceArtifact(metadataArtifact, manifestArtifact.sha256));
  }

  const releaseManifestMetadata = metadataByTarget.get("release_manifest");
  if (!releaseManifestMetadata) blockers.push("signature_metadata_missing:release_manifest");
  else {
    if (releaseManifestMetadata.artifactSha256 && releaseManifestMetadata.artifactSha256 !== releaseManifestSha256) {
      blockers.push("signature_metadata_hash_mismatch:release_manifest");
    }
    artifacts.push(toEvidenceArtifact(releaseManifestMetadata, releaseManifestSha256));
  }

  const canonPackageMetadata = metadataByTarget.get("canon_package");
  if (!canonPackageMetadata) blockers.push("signature_metadata_missing:canon_package");
  else if (!canonPackageMetadata.artifactSha256) blockers.push("signature_metadata_canon_package_hash_missing");
  else artifacts.push(toEvidenceArtifact(canonPackageMetadata, canonPackageMetadata.artifactSha256));

  if (artifacts.length > 0) checks.push("signed_artifact_evidence_assembled_from_release_manifest");
  return {
    artifacts,
    releaseEvidenceArtifacts: (manifest.releaseEvidenceArtifacts ?? []).map((artifact) => ({ ...artifact })),
    releaseManifestSignaturePresent: metadata.releaseManifestSignaturePresent,
    canonPackageSignaturePresent: metadata.canonPackageSignaturePresent,
    signingSecretsManaged: metadata.signingSecretsManaged,
    productionSigningEnvironmentProtected: metadata.productionSigningEnvironmentProtected,
    verificationInstructionsPublished: metadata.verificationInstructionsPublished,
  };
}

function toEvidenceArtifact(
  metadata: Phase21SignedArtifactSignatureMetadataArtifact,
  artifactSha256: string,
): Phase21SignedArtifactEvidence {
  return {
    target: metadata.target,
    artifactSha256,
    signaturePath: metadata.signaturePath,
    publicVerificationHash: metadata.publicVerificationHash,
    managedSigningKeyReference: metadata.managedSigningKeyReference,
    signingLogRedacted: metadata.signingLogRedacted,
    manualApprovalRecorded: metadata.manualApprovalRecorded,
    rawSigningMaterialPresent: metadata.rawSigningMaterialPresent,
  };
}

function parseManifest(text: string): Phase21ReleaseExportManifest {
  const parsed = JSON.parse(text) as Phase21ReleaseExportManifest;
  if (!Array.isArray(parsed.artifacts)) throw new Error("release_manifest_artifacts_missing");
  if (!Array.isArray(parsed.blockers)) throw new Error("release_manifest_blockers_missing");
  return parsed;
}

function parseMetadata(text: string): Phase21SignedArtifactSignatureMetadata {
  const parsed = JSON.parse(text) as Phase21SignedArtifactSignatureMetadata;
  if (!Array.isArray(parsed.artifacts)) throw new Error("signature_metadata_artifacts_missing");
  return parsed;
}

function baseReport(
  input: {
    releaseManifestPath?: string;
    signatureMetadataPath?: string;
    evidenceOut?: string;
    reportOut?: string;
  },
  status: Phase21SignedArtifactEvidenceFromManifestReport["status"],
  readiness: Phase21SignedArtifactEvidenceFromManifestReport["readiness"],
  checks: string[],
  blockers: string[],
  warnings: string[],
  artifactCount: number,
  releaseManifestSha256?: string,
  evidence?: Phase21SignedArtifactEvidenceInput,
): Phase21SignedArtifactEvidenceFromManifestReport {
  return finalizeReport({
    schemaVersion: "phase21.signed_artifact_evidence_from_manifest.v1",
    authority: "non_canonical_signed_artifact_evidence_generator",
    canonicalAuthority: false,
    status,
    releaseManifestPath: input.releaseManifestPath,
    signatureMetadataPath: input.signatureMetadataPath,
    evidenceOut: input.evidenceOut,
    reportOut: input.reportOut,
    artifactCount,
    releaseManifestSha256,
    readiness,
    checks,
    blockers,
    warnings,
    evidence,
  });
}

function finalizeReport(
  report: Omit<Phase21SignedArtifactEvidenceFromManifestReport, "reportHash">,
): Phase21SignedArtifactEvidenceFromManifestReport {
  return {
    ...report,
    reportHash: computePhase21SignedArtifactEvidenceFromManifestReportHash(report),
  };
}

function emptyReadiness(): ReturnType<typeof evaluatePhase21SignedArtifactEvidenceReadiness> {
  return evaluatePhase21SignedArtifactEvidenceReadiness({
    artifacts: [],
    releaseManifestSignaturePresent: false,
    canonPackageSignaturePresent: false,
    signingSecretsManaged: false,
    productionSigningEnvironmentProtected: false,
    verificationInstructionsPublished: false,
  });
}

function parseArgs(args: readonly string[], env: Record<string, string | undefined>): ParsedArgs {
  const parsed: ParsedArgs = {
    releaseManifestPath: env.RELEASE_MANIFEST_JSON,
    signatureMetadataPath: env.SIGNED_ARTIFACT_SIGNATURE_METADATA_JSON,
    pretty: false,
  };
  for (let index = 0; index < args.length; index++) {
    const arg = args[index];
    if (arg === "--help" || arg === "-h") throw new CliUsageError(USAGE);
    if (arg === "--pretty") {
      parsed.pretty = true;
      continue;
    }
    const value = args[index + 1];
    if (!value || value.startsWith("--")) throw new CliUsageError(`Missing value for ${arg}\n\n${USAGE}`);
    if (arg === "--release-manifest") parsed.releaseManifestPath = value;
    else if (arg === "--signature-metadata") parsed.signatureMetadataPath = value;
    else if (arg === "--evidence-out") parsed.evidenceOut = value;
    else if (arg === "--out") parsed.reportOut = value;
    else throw new CliUsageError(`Unknown argument: ${arg}\n\n${USAGE}`);
    index++;
  }
  return parsed;
}

function sha256Text(text: string): string {
  return `sha256:${createHash("sha256").update(text).digest("hex")}`;
}

function stableJson(value: unknown): string {
  return JSON.stringify(canonicalizeJson(value));
}

function canonicalizeJson(value: unknown): unknown {
  if (Array.isArray(value)) return value.map((entry) => canonicalizeJson(entry));
  if (!value || typeof value !== "object") return value;
  return Object.fromEntries(
    Object.entries(value as Record<string, unknown>)
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([key, entry]) => [key, canonicalizeJson(entry)]),
  );
}

function messageFromError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

class CliUsageError extends Error {}

const nodeIo: Phase21SignedArtifactEvidenceFromManifestIo = {
  readText: (path) => readFile(path, "utf8"),
  writeText: (path, text) => writeFile(path, text, "utf8"),
  stdout: (text) => process.stdout.write(text),
  stderr: (text) => process.stderr.write(text),
  env: process.env,
};

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  runPhase21SignedArtifactEvidenceFromManifestCli(process.argv.slice(2)).then(
    (report) => {
      process.exitCode = report.status === "ready_for_signature_review" ? 0 : 2;
    },
    (error) => {
      process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
      process.exitCode = error instanceof CliUsageError ? 2 : 1;
    },
  );
}
