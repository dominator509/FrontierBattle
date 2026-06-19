import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import {
  evaluatePhase21SignedArtifactEvidenceReadiness,
  type Phase21SignedArtifactEvidence,
  type Phase21SignedArtifactEvidenceInput,
  type Phase21SignedArtifactReleaseEvidenceRef,
} from "./phase21_signed_artifact_evidence_gate_20260526";

export interface Phase21PublicVerificationBundleReport {
  schemaVersion: "phase21.public_verification_bundle.v1";
  authority: "non_canonical_public_verification_bundle_generator";
  canonicalAuthority: false;
  reportHash: string;
  status: "ready_for_publication" | "blocked" | "failed";
  evidencePath?: string;
  instructionsOut?: string;
  reportOut?: string;
  artifactCount: number;
  instructionsSha256?: string;
  evidenceSha256?: string;
  releaseEvidenceArtifactCount: number;
  checks: string[];
  blockers: string[];
  warnings: string[];
  artifacts: Phase21SignedArtifactEvidence[];
  releaseEvidenceArtifacts: Phase21SignedArtifactReleaseEvidenceRef[];
}

export interface Phase21PublicVerificationBundleIo {
  readText(path: string): Promise<string>;
  writeText(path: string, text: string): Promise<void>;
  stdout(text: string): void;
  stderr(text: string): void;
  env: Record<string, string | undefined>;
}

interface ParsedArgs {
  evidencePath?: string;
  instructionsOut?: string;
  reportOut?: string;
  pretty: boolean;
}

const USAGE = [
  "Usage: npm run release:verification-bundle -- --evidence <signed-artifact-evidence.json> --instructions-out <release/verification/VERIFY.md> --out <report.json> [--pretty]",
  "",
  "Environment fallbacks:",
  "  SIGNED_ARTIFACT_EVIDENCE_JSON",
].join("\n");

export async function runPhase21PublicVerificationBundleCli(
  args: readonly string[],
  io: Phase21PublicVerificationBundleIo = nodeIo,
): Promise<Phase21PublicVerificationBundleReport> {
  const parsed = parseArgs(args, io.env);
  const report = await buildPhase21PublicVerificationBundleReport(parsed, io);
  const json = `${JSON.stringify(report, null, parsed.pretty ? 2 : 0)}\n`;
  if (parsed.reportOut) await io.writeText(parsed.reportOut, json);
  else io.stdout(json);
  if (report.status !== "ready_for_publication") {
    io.stderr(`Phase 21 public verification bundle ${report.status}: ${report.blockers.join(", ")}\n`);
  }
  return report;
}

export async function buildPhase21PublicVerificationBundleReport(
  input: {
    evidencePath?: string;
    instructionsOut?: string;
    reportOut?: string;
  },
  io: Pick<Phase21PublicVerificationBundleIo, "readText" | "writeText">,
): Promise<Phase21PublicVerificationBundleReport> {
  const checks: string[] = [];
  const blockers: string[] = [];
  const warnings = [
    "verification_bundle_is_not_publication_or_release_approval",
    "publish_location_and_manual_approval_remain_external",
  ];

  if (!input.evidencePath) blockers.push("evidence_path_missing");
  if (!input.instructionsOut) blockers.push("instructions_output_missing");
  if (!input.reportOut) blockers.push("report_output_missing");
  if (blockers.length > 0) return baseReport(input, "blocked", checks, blockers, warnings, []);

  try {
    const evidenceText = await io.readText(input.evidencePath as string);
    checks.push("signed_artifact_evidence_loaded");
    const evidence = parseEvidence(evidenceText);
    const readiness = evaluatePhase21SignedArtifactEvidenceReadiness({
      ...evidence,
      verificationInstructionsPublished: true,
    });
    const validationBlockers = readiness.blockers.filter(
      (blocker) => blocker !== "public_verification_instructions_missing",
    );
    if (validationBlockers.length > 0) {
      blockers.push(...validationBlockers);
      return baseReport(input, "blocked", checks, blockers, warnings, evidence.artifacts, evidence.releaseEvidenceArtifacts ?? [], sha256Text(evidenceText));
    }

    checks.push("signed_artifact_evidence_valid_for_public_instructions");
    if ((evidence.releaseEvidenceArtifacts ?? []).length > 0) checks.push("release_evidence_artifacts_bound_to_public_verification");
    const instructions = buildVerificationInstructions(evidence.artifacts, evidence.releaseEvidenceArtifacts ?? []);
    const instructionsSha256 = sha256Text(instructions);
    await io.writeText(input.instructionsOut as string, instructions);
    checks.push("public_verification_instructions_written");

    return baseReport(
      input,
      "ready_for_publication",
      checks,
      blockers,
      warnings,
      evidence.artifacts,
      evidence.releaseEvidenceArtifacts ?? [],
      sha256Text(evidenceText),
      instructionsSha256,
    );
  } catch (error) {
    blockers.push(`verification_bundle_generation_failed:${messageFromError(error)}`);
    return baseReport(input, "failed", checks, blockers, warnings, []);
  }
}

export function isPhase21PublicVerificationBundleCanonicalAuthority(): false {
  return false;
}

export function computePhase21PublicVerificationBundleReportHash(
  report: Phase21PublicVerificationBundleReport,
): string {
  const { reportHash: _reportHash, ...payload } = report;
  return sha256Text(stableJson(payload));
}

function parseEvidence(text: string): Phase21SignedArtifactEvidenceInput {
  const parsed = JSON.parse(text) as Phase21SignedArtifactEvidenceInput;
  if (!Array.isArray(parsed.artifacts)) throw new Error("signed_artifact_evidence_artifacts_missing");
  return parsed;
}

function buildVerificationInstructions(
  artifacts: readonly Phase21SignedArtifactEvidence[],
  releaseEvidenceArtifacts: readonly Phase21SignedArtifactReleaseEvidenceRef[],
): string {
  const lines = [
    "# FrontierBattle Phase 21 Release Verification",
    "",
    "This file is generated verification guidance only. It is not canon authority, release approval, audit evidence, notarization, app-store approval, or proof of public publication.",
    "",
    "## Required Artifacts",
    "",
  ];
  for (const artifact of [...artifacts].sort((left, right) => left.target.localeCompare(right.target))) {
    lines.push(
      `### ${artifact.target}`,
      "",
      `- Artifact SHA-256: \`${artifact.artifactSha256}\``,
      `- Signature path: \`${artifact.signaturePath}\``,
      `- Public verification hash: \`${artifact.publicVerificationHash}\``,
      `- Managed signing key reference: \`${artifact.managedSigningKeyReference}\``,
      "",
      "Verification steps:",
      "",
      "1. Download the artifact and detached signature from the published release location.",
      "2. Hash the artifact bytes and compare the result to the Artifact SHA-256 above.",
      "3. Verify the detached signature with the public key published for the managed signing key reference above.",
      "4. Compare the public verification material hash to the Public verification hash above.",
      "",
    );
  }
  if (releaseEvidenceArtifacts.length > 0) {
    lines.push("## Required Release Evidence", "");
    for (const artifact of [...releaseEvidenceArtifacts].sort((left, right) => left.artifactId.localeCompare(right.artifactId))) {
      lines.push(
        `### ${artifact.artifactId}`,
        "",
        `- Evidence kind: \`${artifact.artifactKind}\``,
        `- Evidence path: \`${artifact.artifactPath}\``,
        `- Evidence SHA-256: \`${artifact.sha256}\``,
        `- Authority: \`${artifact.authority}\``,
        "",
        "Verification steps:",
        "",
        "1. Download the evidence artifact from the published release evidence location.",
        "2. Hash the evidence artifact bytes and compare the result to the Evidence SHA-256 above.",
        "3. Confirm the evidence authority is evidence-only and does not claim audit, release, canon, or settlement approval.",
        "",
      );
    }
  }
  lines.push(
    "## Authority Boundary",
    "",
    "Successful local verification proves byte/signature consistency for the published artifacts only. Canon state remains controlled by the chain/protocol records, and release approval requires the external signoffs listed in the Phase 21 evidence documents.",
    "",
  );
  return `${lines.join("\n")}\n`;
}

function baseReport(
  input: {
    evidencePath?: string;
    instructionsOut?: string;
    reportOut?: string;
  },
  status: Phase21PublicVerificationBundleReport["status"],
  checks: string[],
  blockers: string[],
  warnings: string[],
  artifacts: Phase21SignedArtifactEvidence[],
  releaseEvidenceArtifacts: Phase21SignedArtifactReleaseEvidenceRef[] = [],
  evidenceSha256?: string,
  instructionsSha256?: string,
): Phase21PublicVerificationBundleReport {
  return finalizeReport({
    schemaVersion: "phase21.public_verification_bundle.v1",
    authority: "non_canonical_public_verification_bundle_generator",
    canonicalAuthority: false,
    status,
    evidencePath: input.evidencePath,
    instructionsOut: input.instructionsOut,
    reportOut: input.reportOut,
    artifactCount: artifacts.length,
    instructionsSha256,
    evidenceSha256,
    releaseEvidenceArtifactCount: releaseEvidenceArtifacts.length,
    checks,
    blockers,
    warnings,
    artifacts,
    releaseEvidenceArtifacts,
  });
}

function finalizeReport(
  report: Omit<Phase21PublicVerificationBundleReport, "reportHash">,
): Phase21PublicVerificationBundleReport {
  const reportWithPlaceholder = {
    ...report,
    reportHash: "",
  };
  return {
    ...report,
    reportHash: computePhase21PublicVerificationBundleReportHash(reportWithPlaceholder),
  };
}

function parseArgs(args: readonly string[], env: Record<string, string | undefined>): ParsedArgs {
  const parsed: ParsedArgs = {
    evidencePath: env.SIGNED_ARTIFACT_EVIDENCE_JSON,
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
    else if (arg === "--instructions-out") parsed.instructionsOut = value;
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

const nodeIo: Phase21PublicVerificationBundleIo = {
  readText: (path) => readFile(path, "utf8"),
  writeText: (path, text) => writeFile(path, text, "utf8"),
  stdout: (text) => process.stdout.write(text),
  stderr: (text) => process.stderr.write(text),
  env: process.env,
};

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  runPhase21PublicVerificationBundleCli(process.argv.slice(2)).then(
    (report) => {
      process.exitCode = report.status === "ready_for_publication" ? 0 : 2;
    },
    (error) => {
      process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
      process.exitCode = error instanceof CliUsageError ? 2 : 1;
    },
  );
}
