import { createHash, createPrivateKey, createPublicKey, sign, verify } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { basename } from "node:path";
import { pathToFileURL } from "node:url";
import { stableHashJson } from "./phase17_content_packager_20260521";
import {
  buildPhase17CreatorGovernanceHandoff,
  parsePhase17CreatorContentCliReport,
  type Phase17CreatorGovernanceHandoffReport,
} from "./phase17_creator_governance_handoff_cli_20260608";

export interface Phase17CreatorManifestSignatureArtifact {
  schemaVersion: "phase17.creator_manifest_signature.v1";
  authority: "non_canonical_creator_manifest_signature_rehearsal";
  canonicalAuthority: false;
  settlementAuthority: false;
  activationAuthority: false;
  signatureAlgorithm: "ed25519";
  signatureScope: "phase17_creator_governance_handoff_hash";
  contentPackId: string;
  creatorReportHash: string;
  readinessHash?: string;
  proposalPreviewHash?: string;
  handoffHash: string;
  signatureBase64: string;
  publicKeyFingerprint: string;
  signaturePayloadHash: string;
}

export interface Phase17CreatorManifestSignReport {
  schemaVersion: "phase17.creator_manifest_sign_cli.v1";
  authority: "non_canonical_creator_manifest_signer";
  reportHash: string;
  canonicalAuthority: false;
  settlementAuthority: false;
  activationAuthority: false;
  status: "signed" | "blocked" | "failed";
  creatorReportPath?: string;
  signedManifestOut?: string;
  signatureOut?: string;
  privateKeyPathRedacted?: string;
  publicKeyPathRedacted?: string;
  contentPackId?: string;
  handoffHash?: string;
  publicKeyFingerprint?: string;
  verificationPassed: boolean;
  handoff?: Phase17CreatorGovernanceHandoffReport;
  signatureArtifact?: Phase17CreatorManifestSignatureArtifact;
  blockers: string[];
  warnings: string[];
  checks: string[];
}

export function computePhase17CreatorManifestSignReportHash(report: Phase17CreatorManifestSignReport): string {
  const { reportHash: _reportHash, ...payload } = report;
  return `sha256:${stableHashJson(payload)}`;
}

interface Phase17CreatorManifestSignInput {
  creatorReportPath?: string;
  privateKeyPath?: string;
  publicKeyPath?: string;
  signedManifestOut?: string;
  signatureOut?: string;
  pretty: boolean;
}

export async function runPhase17CreatorManifestSignCli(
  argv = process.argv.slice(2),
  io: {
    readText?: (path: string) => Promise<string>;
    readBytes?: (path: string) => Promise<Buffer>;
    writeText?: (path: string, text: string) => Promise<void>;
    stdout?: (text: string) => void;
    stderr?: (text: string) => void;
    env?: Record<string, string | undefined>;
  } = {},
): Promise<Phase17CreatorManifestSignReport> {
  const input = parseArgs(argv, io.env ?? process.env);
  const readText = io.readText ?? ((path) => readFile(path, "utf8"));
  const readBytes = io.readBytes ?? ((path) => readFile(path));
  const writeText = io.writeText ?? ((path, text) => writeFile(path, text, "utf8"));
  const stdout = io.stdout ?? ((text) => process.stdout.write(text));
  const stderr = io.stderr ?? ((text) => process.stderr.write(text));

  try {
    const preflightBlockers = preflight(input);
    if (preflightBlockers.length > 0) {
      const report = baseReport(input, "blocked", false, preflightBlockers, []);
      await renderReport(report, input, writeText, stdout);
      stderr(`Phase 17 creator manifest signing blocked: ${preflightBlockers.join(", ")}\n`);
      return report;
    }

    const [creatorReportText, privateKeyPem, publicKeyPem] = await Promise.all([
      readText(input.creatorReportPath!),
      readBytes(input.privateKeyPath!),
      readBytes(input.publicKeyPath!),
    ]);
    const creatorReport = parsePhase17CreatorContentCliReport(creatorReportText);
    const handoff = buildPhase17CreatorGovernanceHandoff(creatorReport, input.creatorReportPath);
    const checks = [
      "creator_report_loaded",
      "private_key_loaded_from_external_path",
      "public_key_loaded_from_external_path",
      ...handoff.checks,
    ];
    const blockers = [...handoff.blockers];
    if (handoff.status !== "ready_for_operator_review") blockers.push("creator_governance_handoff_not_ready");
    if (!handoff.handoffHash) blockers.push("creator_governance_handoff_hash_missing");
    if (!handoff.contentPackId) blockers.push("creator_governance_handoff_content_pack_id_missing");
    if (blockers.length > 0) {
      const report = finalizePhase17CreatorManifestSignReport({
        ...baseReport(input, "blocked", false, blockers, checks),
        contentPackId: handoff.contentPackId,
        handoffHash: handoff.handoffHash,
        handoff,
      });
      await renderReport(report, input, writeText, stdout);
      stderr(`Phase 17 creator manifest signing blocked: ${report.blockers.join(", ")}\n`);
      return report;
    }

    const privateKey = createPrivateKey(privateKeyPem);
    const publicKey = createPublicKey(publicKeyPem);
    const payload = creatorSignaturePayload(handoff);
    const payloadText = JSON.stringify(payload);
    const signature = sign(null, Buffer.from(payloadText), privateKey);
    const verificationPassed = verify(null, Buffer.from(payloadText), publicKey, signature);
    const publicKeyFingerprint = fingerprintPublicKey(publicKeyPem);
    const signatureArtifact: Phase17CreatorManifestSignatureArtifact = {
      schemaVersion: "phase17.creator_manifest_signature.v1",
      authority: "non_canonical_creator_manifest_signature_rehearsal",
      canonicalAuthority: false,
      settlementAuthority: false,
      activationAuthority: false,
      signatureAlgorithm: "ed25519",
      signatureScope: "phase17_creator_governance_handoff_hash",
      contentPackId: handoff.contentPackId!,
      creatorReportHash: handoff.creatorReportHash!,
      readinessHash: handoff.readinessHash,
      proposalPreviewHash: handoff.proposalPreviewHash,
      handoffHash: handoff.handoffHash!,
      signatureBase64: signature.toString("base64"),
      publicKeyFingerprint,
      signaturePayloadHash: `sha256:${stableHashJson(payload)}`,
    };
    if (!verificationPassed) blockers.push("creator_manifest_signature_verification_failed");
    else checks.push("creator_manifest_signature_verified");
    if (input.signatureOut) {
      await writeText(input.signatureOut, `${signatureArtifact.signatureBase64}\n`);
      checks.push("creator_manifest_signature_file_written");
    }

    const report = finalizePhase17CreatorManifestSignReport({
      ...baseReport(input, blockers.length === 0 ? "signed" : "failed", verificationPassed, blockers, checks),
      contentPackId: handoff.contentPackId,
      handoffHash: handoff.handoffHash,
      publicKeyFingerprint,
      handoff,
      signatureArtifact,
    });
    await renderReport(report, input, writeText, stdout);
    if (report.status !== "signed") {
      stderr(`Phase 17 creator manifest signing ${report.status}: ${report.blockers.join(", ")}\n`);
    }
    return report;
  } catch (error) {
    const report = baseReport(
      input,
      "failed",
      false,
      [`creator_manifest_signing_failed:${messageFromError(error)}`],
      [],
    );
    await renderReport(report, input, writeText, stdout);
    stderr(`Phase 17 creator manifest signing failed: ${messageFromError(error)}\n`);
    return report;
  }
}

function creatorSignaturePayload(handoff: Phase17CreatorGovernanceHandoffReport): Record<string, unknown> {
  return {
    schemaVersion: "phase17.creator_manifest_signature_payload.v1",
    signatureScope: "phase17_creator_governance_handoff_hash",
    contentPackId: handoff.contentPackId,
    creatorReportHash: handoff.creatorReportHash,
    readinessHash: handoff.readinessHash,
    proposalPreviewHash: handoff.proposalPreviewHash,
    handoffHash: handoff.handoffHash,
    canonicalAuthority: false,
    settlementAuthority: false,
    activationAuthority: false,
  };
}

function preflight(input: Phase17CreatorManifestSignInput): string[] {
  const blockers: string[] = [];
  if (!input.creatorReportPath) blockers.push("creator_report_path_missing");
  if (!input.privateKeyPath) blockers.push("private_key_path_missing");
  if (!input.publicKeyPath) blockers.push("public_key_path_missing");
  if (!input.signedManifestOut) blockers.push("signed_manifest_output_missing");
  return blockers;
}

function baseReport(
  input: Phase17CreatorManifestSignInput,
  status: Phase17CreatorManifestSignReport["status"],
  verificationPassed: boolean,
  blockers: string[],
  checks: string[],
): Phase17CreatorManifestSignReport {
  return finalizePhase17CreatorManifestSignReport({
    schemaVersion: "phase17.creator_manifest_sign_cli.v1",
    authority: "non_canonical_creator_manifest_signer",
    reportHash: "",
    canonicalAuthority: false,
    settlementAuthority: false,
    activationAuthority: false,
    status,
    creatorReportPath: input.creatorReportPath,
    signedManifestOut: input.signedManifestOut,
    signatureOut: input.signatureOut,
    privateKeyPathRedacted: redactPath(input.privateKeyPath),
    publicKeyPathRedacted: redactPath(input.publicKeyPath),
    verificationPassed,
    blockers: [...new Set(blockers)],
    warnings: [
      "creator_manifest_signature_is_local_rehearsal_not_canon_activation",
      "production_creator_signing_keys_must_use_managed_external_custody",
      "creator_content_activation_requires_governance_transaction_and_on_chain_confirmation",
    ],
    checks: [...new Set([
      ...checks,
      "creator_manifest_signer_preserves_non_canonical_boundary",
      "creator_manifest_signature_requires_external_key_paths",
    ])],
  });
}

function finalizePhase17CreatorManifestSignReport(
  report: Phase17CreatorManifestSignReport,
): Phase17CreatorManifestSignReport {
  return {
    ...report,
    reportHash: computePhase17CreatorManifestSignReportHash(report),
  };
}

function parseArgs(
  argv: string[],
  env: Record<string, string | undefined>,
): Phase17CreatorManifestSignInput {
  const input: Phase17CreatorManifestSignInput = {
    privateKeyPath: env.CREATOR_MANIFEST_PRIVATE_KEY_PEM,
    publicKeyPath: env.CREATOR_MANIFEST_PUBLIC_KEY_PEM,
    pretty: false,
  };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--creator-report") input.creatorReportPath = requireValue(argv, ++index, arg);
    else if (arg === "--private-key-pem") input.privateKeyPath = requireValue(argv, ++index, arg);
    else if (arg === "--public-key-pem") input.publicKeyPath = requireValue(argv, ++index, arg);
    else if (arg === "--out") input.signedManifestOut = requireValue(argv, ++index, arg);
    else if (arg === "--signature-out") input.signatureOut = requireValue(argv, ++index, arg);
    else if (arg === "--pretty") input.pretty = true;
    else if (arg === "--help" || arg === "-h") {
      throw new Error(
        "usage: npm run creator:sign-manifest -- --creator-report creator-report.json --private-key-pem key.pem --public-key-pem pub.pem --out signed-manifest.json [--signature-out signature.sig] [--pretty]",
      );
    } else {
      throw new Error(`unknown_arg:${arg}`);
    }
  }
  return input;
}

function requireValue(argv: string[], index: number, flag: string): string {
  const value = argv[index];
  if (!value || value.startsWith("--")) throw new Error(`missing_value:${flag}`);
  return value;
}

async function renderReport(
  report: Phase17CreatorManifestSignReport,
  input: Phase17CreatorManifestSignInput,
  writeText: (path: string, text: string) => Promise<void>,
  stdout: (text: string) => void,
): Promise<void> {
  const text = `${JSON.stringify(report, null, input.pretty ? 2 : 0)}\n`;
  if (input.signedManifestOut) await writeText(input.signedManifestOut, text);
  else stdout(text);
}

function redactPath(path: string | undefined): string | undefined {
  if (!path) return undefined;
  return `<external-key:${basename(path)}>`;
}

function fingerprintPublicKey(publicKeyPem: Buffer): string {
  return `sha256:${createHash("sha256").update(publicKeyPem).digest("hex")}`;
}

function messageFromError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  runPhase17CreatorManifestSignCli().then((report) => {
    if (report.status !== "signed") process.exitCode = 1;
  });
}
