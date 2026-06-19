import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import {
  evaluatePhase21SignedArtifactEvidenceReadiness,
  type Phase21SignedArtifactEvidenceInput,
} from "./phase21_signed_artifact_evidence_gate_20260526";
import {
  computePhase21ReleaseExportManifestHash,
  type Phase21ReleaseEvidenceArtifact,
  type Phase21ReleaseExportManifest,
  type Phase21ReleaseExportTarget,
} from "./phase21_release_export_signing_20260531";
import type { Phase21SignedArtifactReleaseEvidenceRef } from "./phase21_signed_artifact_evidence_gate_20260526";

export interface Phase21SignedArtifactEvidenceCliReport {
  schemaVersion: "phase21.signed_artifact_evidence_cli.v1";
  authority: "non_canonical_signed_artifact_evidence_cli";
  canonicalAuthority: false;
  reportHash: string;
  status: "ready_for_signature_review" | "blocked" | "failed";
  evidencePath?: string;
  releaseManifestPath?: string;
  artifactCount: number;
  readiness: ReturnType<typeof evaluatePhase21SignedArtifactEvidenceReadiness>;
  checks: string[];
  blockers: string[];
  warnings: string[];
}

export interface Phase21SignedArtifactEvidenceCliIo {
  readText(path: string): Promise<string>;
  writeText(path: string, text: string): Promise<void>;
  stdout(text: string): void;
  stderr(text: string): void;
  env: Record<string, string | undefined>;
}

interface ParsedArgs {
  evidencePath?: string;
  releaseManifestPath?: string;
  reportOut?: string;
  pretty: boolean;
}

const USAGE = [
  "Usage: npm run release:signed-artifact-evidence -- --evidence <signed-artifact-evidence.json> [--release-manifest <manifest.json>] [--out <report.json>] [--pretty]",
  "",
  "Environment fallbacks: SIGNED_ARTIFACT_EVIDENCE_JSON, RELEASE_MANIFEST_JSON.",
].join("\n");

const PLATFORM_TARGETS: Phase21ReleaseExportTarget[] = ["android", "ios", "windows", "macos", "linux", "web"];

export async function runPhase21SignedArtifactEvidenceCli(
  args: readonly string[],
  io: Phase21SignedArtifactEvidenceCliIo = nodeIo,
): Promise<Phase21SignedArtifactEvidenceCliReport> {
  const parsed = parseArgs(args, io.env);
  const report = await buildPhase21SignedArtifactEvidenceCliReport(parsed, io);
  const json = `${JSON.stringify(report, null, parsed.pretty ? 2 : 0)}\n`;
  if (parsed.reportOut) await io.writeText(parsed.reportOut, json);
  else io.stdout(json);
  if (report.status !== "ready_for_signature_review") {
    io.stderr(`Phase 21 signed artifact evidence ${report.status}: ${report.blockers.join(", ")}\n`);
  }
  return report;
}

export async function buildPhase21SignedArtifactEvidenceCliReport(
  input: {
    evidencePath?: string;
    releaseManifestPath?: string;
  },
  io: Pick<Phase21SignedArtifactEvidenceCliIo, "readText">,
): Promise<Phase21SignedArtifactEvidenceCliReport> {
  const checks: string[] = [];
  const blockers: string[] = [];
  const warnings = [
    "signed_artifact_evidence_cli_is_not_signature_release_or_platform_approval",
    "real_signing_credentials_and_manual_approvals_remain_external",
  ];

  if (!input.evidencePath) blockers.push("signed_artifact_evidence_path_missing");
  if (blockers.length > 0) return baseReport(input, "blocked", emptyReadiness(), checks, blockers, warnings, 0);

  try {
    const evidenceText = await io.readText(input.evidencePath as string);
    checks.push("signed_artifact_evidence_loaded");
    const evidence = JSON.parse(evidenceText) as Phase21SignedArtifactEvidenceInput;
    if (!Array.isArray(evidence.artifacts)) throw new Error("signed_artifact_evidence_artifacts_missing");

    if (input.releaseManifestPath) {
      const releaseManifestText = await io.readText(input.releaseManifestPath);
      checks.push("release_manifest_loaded_for_signed_artifact_binding");
      bindEvidenceToReleaseManifest(evidence, releaseManifestText, blockers, checks);
    }

    const readiness = evaluatePhase21SignedArtifactEvidenceReadiness(evidence);
    blockers.push(...readiness.blockers);
    return baseReport(
      input,
      blockers.length === 0 ? "ready_for_signature_review" : "blocked",
      readiness,
      checks,
      [...new Set(blockers)].sort(),
      warnings,
      evidence.artifacts.length,
    );
  } catch (error) {
    blockers.push(`signed_artifact_evidence_failed:${messageFromError(error)}`);
    return baseReport(input, "failed", emptyReadiness(), checks, blockers, warnings, 0);
  }
}

export function computePhase21SignedArtifactEvidenceCliReportHash(
  report: Phase21SignedArtifactEvidenceCliReport | Omit<Phase21SignedArtifactEvidenceCliReport, "reportHash">,
): string {
  const { reportHash: _reportHash, ...payload } = report as Phase21SignedArtifactEvidenceCliReport;
  return sha256Text(stableJson(payload));
}

function bindEvidenceToReleaseManifest(
  evidence: Phase21SignedArtifactEvidenceInput,
  releaseManifestText: string,
  blockers: string[],
  checks: string[],
): void {
  const bindingBlockers: string[] = [];
  const manifest = JSON.parse(releaseManifestText) as Phase21ReleaseExportManifest;
  if (manifest.schemaVersion !== "phase21.release_export_manifest.v1") bindingBlockers.push("release_manifest_schema_invalid");
  if (manifest.canonicalAuthority !== false) bindingBlockers.push("release_manifest_claims_canonical_authority");
  if (manifest.manifestHash !== computePhase21ReleaseExportManifestHash(manifest)) {
    bindingBlockers.push("release_manifest_hash_mismatch");
  }
  const evidenceByTarget = new Map(evidence.artifacts.map((artifact) => [artifact.target, artifact]));
  for (const target of PLATFORM_TARGETS) {
    const manifestArtifact = manifest.artifacts.find((artifact) => artifact.target === target);
    if (!manifestArtifact) {
      bindingBlockers.push(`release_manifest_artifact_missing:${target}`);
      continue;
    }
    const evidenceArtifact = evidenceByTarget.get(target);
    if (!evidenceArtifact) {
      bindingBlockers.push(`signed_artifact_evidence_missing_for_manifest_target:${target}`);
      continue;
    }
    if (evidenceArtifact.artifactSha256 !== manifestArtifact.sha256) {
      bindingBlockers.push(`signed_artifact_hash_mismatch_with_release_manifest:${target}`);
    }
  }
  const releaseManifestArtifact = evidenceByTarget.get("release_manifest");
  if (releaseManifestArtifact && releaseManifestArtifact.artifactSha256 !== sha256Text(releaseManifestText)) {
    bindingBlockers.push("signed_artifact_hash_mismatch_with_release_manifest_file");
  }
  bindReleaseEvidenceArtifactsToManifest(evidence.releaseEvidenceArtifacts ?? [], manifest.releaseEvidenceArtifacts ?? [], bindingBlockers);
  blockers.push(...bindingBlockers);
  if (bindingBlockers.length === 0) {
    checks.push("signed_artifact_evidence_bound_to_release_manifest");
  }
}

function bindReleaseEvidenceArtifactsToManifest(
  evidenceArtifacts: readonly Phase21SignedArtifactReleaseEvidenceRef[],
  manifestArtifacts: readonly Phase21ReleaseEvidenceArtifact[],
  blockers: string[],
): void {
  const manifestByKey = new Map(manifestArtifacts.map((artifact) => [releaseEvidenceBindingKey(artifact), artifact]));
  const evidenceByKey = new Map(evidenceArtifacts.map((artifact) => [releaseEvidenceBindingKey(artifact), artifact]));

  for (const artifact of manifestArtifacts) {
    const evidenceArtifact = evidenceByKey.get(releaseEvidenceBindingKey(artifact));
    if (!evidenceArtifact) {
      blockers.push(`release_evidence_missing_from_signed_artifact_evidence:${artifact.artifactKind}:${artifact.artifactId}`);
      continue;
    }
    if (evidenceArtifact.sha256 !== artifact.sha256) {
      blockers.push(`release_evidence_hash_mismatch_with_release_manifest:${artifact.artifactKind}:${artifact.artifactId}`);
    }
    if (evidenceArtifact.authority !== artifact.authority) {
      blockers.push(`release_evidence_authority_mismatch_with_release_manifest:${artifact.artifactKind}:${artifact.artifactId}`);
    }
  }

  for (const artifact of evidenceArtifacts) {
    if (!manifestByKey.has(releaseEvidenceBindingKey(artifact))) {
      blockers.push(`release_evidence_not_in_release_manifest:${artifact.artifactKind}:${artifact.artifactId}`);
    }
  }
}

function releaseEvidenceBindingKey(artifact: Phase21SignedArtifactReleaseEvidenceRef | Phase21ReleaseEvidenceArtifact): string {
  return `${artifact.artifactKind}:${artifact.artifactId}:${artifact.artifactPath.replace(/\\/g, "/")}`;
}

function baseReport(
  input: {
    evidencePath?: string;
    releaseManifestPath?: string;
  },
  status: Phase21SignedArtifactEvidenceCliReport["status"],
  readiness: Phase21SignedArtifactEvidenceCliReport["readiness"],
  checks: string[],
  blockers: string[],
  warnings: string[],
  artifactCount: number,
): Phase21SignedArtifactEvidenceCliReport {
  return finalizeReport({
    schemaVersion: "phase21.signed_artifact_evidence_cli.v1",
    authority: "non_canonical_signed_artifact_evidence_cli",
    canonicalAuthority: false,
    status,
    evidencePath: input.evidencePath,
    releaseManifestPath: input.releaseManifestPath,
    artifactCount,
    readiness,
    checks,
    blockers,
    warnings,
  });
}

function finalizeReport(
  report: Omit<Phase21SignedArtifactEvidenceCliReport, "reportHash">,
): Phase21SignedArtifactEvidenceCliReport {
  return {
    ...report,
    reportHash: computePhase21SignedArtifactEvidenceCliReportHash(report),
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
    evidencePath: env.SIGNED_ARTIFACT_EVIDENCE_JSON,
    releaseManifestPath: env.RELEASE_MANIFEST_JSON,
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
    if (arg === "--evidence") parsed.evidencePath = value;
    else if (arg === "--release-manifest") parsed.releaseManifestPath = value;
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

const nodeIo: Phase21SignedArtifactEvidenceCliIo = {
  readText: (path) => readFile(path, "utf8"),
  writeText: (path, text) => writeFile(path, text, "utf8"),
  stdout: (text) => process.stdout.write(text),
  stderr: (text) => process.stderr.write(text),
  env: process.env,
};

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  runPhase21SignedArtifactEvidenceCli(process.argv.slice(2)).then(
    (report) => {
      process.exitCode = report.status === "ready_for_signature_review" ? 0 : 2;
    },
    (error) => {
      process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
      process.exitCode = error instanceof CliUsageError ? 2 : 1;
    },
  );
}
