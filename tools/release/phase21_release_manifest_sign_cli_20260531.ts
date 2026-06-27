import { createHash, createPrivateKey, createPublicKey } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { basename } from "node:path";
import { pathToFileURL } from "node:url";
import {
  signPhase21ReleaseExportManifest,
  verifyPhase21ReleaseExportManifestSignature,
  type Phase21ReleaseExportManifest,
  type Phase21SignedReleaseExportManifest,
} from "./phase21_release_export_signing_20260531";

export interface Phase21ReleaseManifestSignReport {
  schemaVersion: "phase21.release_manifest_sign_cli.v1";
  authority: "non_canonical_release_manifest_signer";
  canonicalAuthority: false;
  reportHash: string;
  status: "signed" | "blocked" | "failed";
  manifestPath?: string;
  signedManifestOut?: string;
  signatureOut?: string;
  signaturePath?: string;
  privateKeyPathRedacted?: string;
  publicKeyPathRedacted?: string;
  manifestHash?: string;
  publicKeyFingerprint?: string;
  verificationPassed: boolean;
  signedManifest?: Phase21SignedReleaseExportManifest;
  checks: string[];
  blockers: string[];
  warnings: string[];
}

export interface Phase21ReleaseManifestSignIo {
  readText(path: string): Promise<string>;
  writeText(path: string, text: string): Promise<void>;
  stdout(text: string): void;
  stderr(text: string): void;
  env: Record<string, string | undefined>;
}

interface ParsedArgs {
  manifestPath?: string;
  privateKeyPath?: string;
  publicKeyPath?: string;
  signaturePath?: string;
  signedManifestOut?: string;
  signatureOut?: string;
  pretty: boolean;
}

const USAGE = [
  "Usage: npm run release:sign-manifest -- --manifest <manifest.json> --private-key-pem <private.pem> --public-key-pem <public.pem> --signature-path <release/signatures/name.sig> --out <signed-manifest.json> [--signature-out <signature.sig>] [--pretty]",
  "",
  "Environment fallbacks:",
  "  RELEASE_MANIFEST_PRIVATE_KEY_PEM",
  "  RELEASE_MANIFEST_PUBLIC_KEY_PEM",
].join("\n");

export async function runPhase21ReleaseManifestSignCli(
  args: readonly string[],
  io: Phase21ReleaseManifestSignIo = nodeIo,
): Promise<Phase21ReleaseManifestSignReport> {
  const parsed = parseArgs(args, io.env);
  const report = await buildPhase21ReleaseManifestSignReport(parsed, io);
  const json = `${JSON.stringify(report, null, parsed.pretty ? 2 : 0)}\n`;
  if (parsed.signedManifestOut) await io.writeText(parsed.signedManifestOut, json);
  else io.stdout(json);
  if (report.status !== "signed") {
    io.stderr(`Phase 21 release manifest signing ${report.status}: ${report.blockers.join(", ")}\n`);
  }
  return report;
}

export async function buildPhase21ReleaseManifestSignReport(
  input: {
    manifestPath?: string;
    privateKeyPath?: string;
    publicKeyPath?: string;
    signaturePath?: string;
    signedManifestOut?: string;
    signatureOut?: string;
  },
  io: Pick<Phase21ReleaseManifestSignIo, "readText" | "writeText">,
): Promise<Phase21ReleaseManifestSignReport> {
  const checks: string[] = [];
  const blockers: string[] = [];
  const warnings = [
    "release_manifest_signature_is_not_release_approval",
    "signing_keys_must_remain_external_to_repository",
  ];

  if (!input.manifestPath) blockers.push("manifest_path_missing");
  if (!input.privateKeyPath) blockers.push("private_key_path_missing");
  if (!input.publicKeyPath) blockers.push("public_key_path_missing");
  if (!input.signaturePath) blockers.push("signature_path_missing");
  if (!input.signedManifestOut) blockers.push("signed_manifest_output_missing");

  if (blockers.length > 0) {
    return baseReport(input, "blocked", checks, blockers, warnings, false);
  }

  try {
    const [manifestText, privateKeyPem, publicKeyPem] = await Promise.all([
      io.readText(input.manifestPath as string),
      io.readText(input.privateKeyPath as string),
      io.readText(input.publicKeyPath as string),
    ]);
    checks.push("manifest_loaded", "private_key_loaded_from_external_path", "public_key_loaded_from_external_path");
    const manifest = JSON.parse(manifestText) as Phase21ReleaseExportManifest;
    if (manifest.schemaVersion !== "phase21.release_export_manifest.v1") blockers.push("manifest_schema_invalid");
    if (manifest.blockers.length > 0) blockers.push("manifest_has_blockers");
    if (!/^release\/signatures\/[a-z0-9._/-]+\.sig$/i.test(input.signaturePath as string)) {
      blockers.push("signature_path_invalid");
    }
    if (blockers.length > 0) {
      return baseReport(input, "blocked", checks, blockers, warnings, false, manifest.manifestHash);
    }

    const privateKey = createPrivateKey(privateKeyPem);
    const publicKey = createPublicKey(publicKeyPem);
    const signedManifest = signPhase21ReleaseExportManifest(
      manifest,
      privateKey,
      publicKey,
      input.signaturePath as string,
    );
    const verificationPassed = verifyPhase21ReleaseExportManifestSignature(manifest, signedManifest, publicKey);
    if (!verificationPassed) blockers.push("signature_verification_failed");
    else checks.push("release_manifest_signed", "release_manifest_signature_verified");

    if (input.signatureOut) {
      await io.writeText(input.signatureOut, `${signedManifest.signatureBase64}\n`);
      checks.push("signature_file_written");
    }

    const base = baseReport(
      input,
      blockers.length === 0 ? "signed" : "failed",
      checks,
      blockers,
      warnings,
      verificationPassed,
      manifest.manifestHash,
    );
    const { reportHash: _reportHash, ...baseWithoutHash } = base;
    return finalizeReport({
      ...baseWithoutHash,
      publicKeyFingerprint: signedManifest.publicKeyFingerprint,
      signedManifest,
    });
  } catch (error) {
    blockers.push(`signing_execution_failed:${messageFromError(error)}`);
    return baseReport(input, "failed", checks, blockers, warnings, false);
  }
}

export function computePhase21ReleaseManifestSignReportHash(
  report: Phase21ReleaseManifestSignReport | Omit<Phase21ReleaseManifestSignReport, "reportHash">,
): string {
  const { reportHash: _reportHash, ...payload } = report as Phase21ReleaseManifestSignReport;
  return sha256Text(stableJson(payload));
}

function baseReport(
  input: {
    manifestPath?: string;
    privateKeyPath?: string;
    publicKeyPath?: string;
    signaturePath?: string;
    signedManifestOut?: string;
    signatureOut?: string;
  },
  status: Phase21ReleaseManifestSignReport["status"],
  checks: string[],
  blockers: string[],
  warnings: string[],
  verificationPassed: boolean,
  manifestHash?: string,
): Phase21ReleaseManifestSignReport {
  return finalizeReport({
    schemaVersion: "phase21.release_manifest_sign_cli.v1",
    authority: "non_canonical_release_manifest_signer",
    canonicalAuthority: false,
    status,
    manifestPath: input.manifestPath,
    signedManifestOut: input.signedManifestOut,
    signatureOut: input.signatureOut,
    signaturePath: input.signaturePath,
    privateKeyPathRedacted: redactPath(input.privateKeyPath),
    publicKeyPathRedacted: redactPath(input.publicKeyPath),
    manifestHash,
    verificationPassed,
    checks,
    blockers,
    warnings,
  });
}

function finalizeReport(report: Omit<Phase21ReleaseManifestSignReport, "reportHash">): Phase21ReleaseManifestSignReport {
  return {
    ...report,
    reportHash: computePhase21ReleaseManifestSignReportHash(report),
  };
}

function parseArgs(args: readonly string[], env: Record<string, string | undefined>): ParsedArgs {
  const parsed: ParsedArgs = {
    privateKeyPath: env.RELEASE_MANIFEST_PRIVATE_KEY_PEM,
    publicKeyPath: env.RELEASE_MANIFEST_PUBLIC_KEY_PEM,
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
    if (arg === "--manifest") parsed.manifestPath = value;
    else if (arg === "--private-key-pem") parsed.privateKeyPath = value;
    else if (arg === "--public-key-pem") parsed.publicKeyPath = value;
    else if (arg === "--signature-path") parsed.signaturePath = value;
    else if (arg === "--signature-out") parsed.signatureOut = value;
    else if (arg === "--out") parsed.signedManifestOut = value;
    else throw new CliUsageError(`Unknown argument: ${arg}\n\n${USAGE}`);
    index++;
  }
  return parsed;
}

function redactPath(path: string | undefined): string | undefined {
  if (!path) return undefined;
  return `<external-key:${basename(path)}>`;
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

const nodeIo: Phase21ReleaseManifestSignIo = {
  readText: (path) => readFile(path, "utf8"),
  writeText: (path, text) => writeFile(path, text, "utf8"),
  stdout: (text) => process.stdout.write(text),
  stderr: (text) => process.stderr.write(text),
  env: process.env,
};

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  runPhase21ReleaseManifestSignCli(process.argv.slice(2)).then(
    (report) => {
      process.exitCode = report.status === "signed" ? 0 : 2;
    },
    (error) => {
      process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
      process.exitCode = error instanceof CliUsageError ? 2 : 1;
    },
  );
}
