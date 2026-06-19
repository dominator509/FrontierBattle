import { createHash, createPrivateKey, createPublicKey, sign as signBytes, verify as verifyBytes } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { basename } from "node:path";
import { pathToFileURL } from "node:url";

export interface Phase21CanonPackageSignatureArtifact {
  schemaVersion: "phase21.signed_canon_package.v1";
  authority: "signed_canon_package_verifiable_artifact";
  canonicalAuthority: false;
  signatureAlgorithm: "ed25519";
  manifestId: string;
  manifestSchemaVersion: string;
  rulesetVersion: string;
  canonStatus: string;
  packagePath: string;
  packageSha256: string;
  signatureBase64: string;
  publicKeyFingerprint: string;
  signaturePath: string;
}

export interface Phase21CanonPackageSignReport {
  schemaVersion: "phase21.canon_package_sign_cli.v1";
  authority: "non_canonical_canon_package_signer";
  canonicalAuthority: false;
  reportHash: string;
  status: "signed" | "blocked" | "failed";
  manifestPath?: string;
  packagePath?: string;
  signaturePath?: string;
  signatureOut?: string;
  reportOut?: string;
  privateKeyPathRedacted?: string;
  publicKeyPathRedacted?: string;
  packageSha256?: string;
  publicKeyFingerprint?: string;
  verificationPassed: boolean;
  signedCanonPackage?: Phase21CanonPackageSignatureArtifact;
  checks: string[];
  blockers: string[];
  warnings: string[];
}

export interface Phase21CanonPackageSignIo {
  readBinary(path: string): Promise<Buffer>;
  readText(path: string): Promise<string>;
  writeText(path: string, text: string): Promise<void>;
  stdout(text: string): void;
  stderr(text: string): void;
  env: Record<string, string | undefined>;
}

interface ParsedArgs {
  manifestPath?: string;
  packagePath?: string;
  privateKeyPath?: string;
  publicKeyPath?: string;
  signaturePath?: string;
  signatureOut?: string;
  reportOut?: string;
  pretty: boolean;
}

interface CanonPackageManifest {
  manifest_id: string;
  schema_version: string;
  ruleset_version: string;
  canon_status: string;
  package_path: string;
  package_sha256: string;
}

const USAGE = [
  "Usage: npm run release:sign-canon-package -- --manifest <manifest.json> --package <package.json> --private-key-pem <private.pem> --public-key-pem <public.pem> --signature-path <release/signatures/name.sig> --out <report.json> [--signature-out <signature.sig>] [--pretty]",
  "",
  "Environment fallbacks:",
  "  CANON_PACKAGE_PRIVATE_KEY_PEM",
  "  CANON_PACKAGE_PUBLIC_KEY_PEM",
].join("\n");

const SIGNATURE_PATH_PATTERN = /^release\/signatures\/[a-z0-9._/-]+\.sig$/i;
const SHA256_PATTERN = /^[a-f0-9]{64}$/;

export async function runPhase21CanonPackageSignCli(
  args: readonly string[],
  io: Phase21CanonPackageSignIo = nodeIo,
): Promise<Phase21CanonPackageSignReport> {
  const parsed = parseArgs(args, io.env);
  const report = await buildPhase21CanonPackageSignReport(parsed, io);
  const json = `${JSON.stringify(report, null, parsed.pretty ? 2 : 0)}\n`;
  if (parsed.reportOut) await io.writeText(parsed.reportOut, json);
  else io.stdout(json);
  if (report.status !== "signed") {
    io.stderr(`Phase 21 canon package signing ${report.status}: ${report.blockers.join(", ")}\n`);
  }
  return report;
}

export async function buildPhase21CanonPackageSignReport(
  input: {
    manifestPath?: string;
    packagePath?: string;
    privateKeyPath?: string;
    publicKeyPath?: string;
    signaturePath?: string;
    signatureOut?: string;
    reportOut?: string;
  },
  io: Pick<Phase21CanonPackageSignIo, "readBinary" | "readText" | "writeText">,
): Promise<Phase21CanonPackageSignReport> {
  const checks: string[] = [];
  const blockers: string[] = [];
  const warnings = [
    "canon_package_signature_is_not_canon_approval",
    "signing_keys_must_remain_external_to_repository",
  ];

  if (!input.manifestPath) blockers.push("manifest_path_missing");
  if (!input.packagePath) blockers.push("package_path_missing");
  if (!input.privateKeyPath) blockers.push("private_key_path_missing");
  if (!input.publicKeyPath) blockers.push("public_key_path_missing");
  if (!input.signaturePath) blockers.push("signature_path_missing");
  if (!input.reportOut) blockers.push("report_output_missing");

  if (blockers.length > 0) return baseReport(input, "blocked", checks, blockers, warnings, false);

  try {
    const [manifestText, packageBytes, privateKeyPem, publicKeyPem] = await Promise.all([
      io.readText(input.manifestPath as string),
      io.readBinary(input.packagePath as string),
      io.readText(input.privateKeyPath as string),
      io.readText(input.publicKeyPath as string),
    ]);
    checks.push(
      "canon_package_manifest_loaded",
      "canon_package_file_loaded",
      "private_key_loaded_from_external_path",
      "public_key_loaded_from_external_path",
    );

    const manifest = parseCanonPackageManifest(manifestText);
    if (!SIGNATURE_PATH_PATTERN.test(input.signaturePath as string)) blockers.push("signature_path_invalid");

    const actualPackageSha256 = createHash("sha256").update(packageBytes).digest("hex");
    if (actualPackageSha256 !== manifest.package_sha256) blockers.push("package_sha256_mismatch");
    else checks.push("canon_package_hash_matches_manifest");

    if (blockers.length > 0) {
      return baseReport(input, "blocked", checks, blockers, warnings, false, `sha256:${actualPackageSha256}`);
    }

    const privateKey = createPrivateKey(privateKeyPem);
    const publicKey = createPublicKey(publicKeyPem);
    const signedCanonPackage = signCanonPackageManifestBinding(manifest, privateKey, publicKey, input.signaturePath as string);
    const verificationPassed = verifyCanonPackageManifestBinding(manifest, signedCanonPackage, publicKey);
    if (!verificationPassed) blockers.push("signature_verification_failed");
    else checks.push("canon_package_signed", "canon_package_signature_verified");

    if (input.signatureOut) {
      await io.writeText(input.signatureOut, `${signedCanonPackage.signatureBase64}\n`);
      checks.push("signature_file_written");
    }

    const base = baseReport(
      input,
      blockers.length === 0 ? "signed" : "failed",
      checks,
      blockers,
      warnings,
      verificationPassed,
      `sha256:${actualPackageSha256}`,
    );
    const { reportHash: _reportHash, ...baseWithoutHash } = base;
    return finalizeReport({
      ...baseWithoutHash,
      publicKeyFingerprint: signedCanonPackage.publicKeyFingerprint,
      signedCanonPackage,
    });
  } catch (error) {
    blockers.push(`signing_execution_failed:${messageFromError(error)}`);
    return baseReport(input, "failed", checks, blockers, warnings, false);
  }
}

export function isPhase21CanonPackageSigningCanonicalAuthority(): false {
  return false;
}

export function computePhase21CanonPackageSignReportHash(
  report: Phase21CanonPackageSignReport | Omit<Phase21CanonPackageSignReport, "reportHash">,
): string {
  const { reportHash: _reportHash, ...payload } = report as Phase21CanonPackageSignReport;
  return sha256Hash(stableJson(payload));
}

function signCanonPackageManifestBinding(
  manifest: CanonPackageManifest,
  privateKey: ReturnType<typeof createPrivateKey>,
  publicKey: ReturnType<typeof createPublicKey>,
  signaturePath: string,
): Phase21CanonPackageSignatureArtifact {
  const payload = canonPackageSigningPayload(manifest);
  return {
    schemaVersion: "phase21.signed_canon_package.v1",
    authority: "signed_canon_package_verifiable_artifact",
    canonicalAuthority: false,
    signatureAlgorithm: "ed25519",
    manifestId: manifest.manifest_id,
    manifestSchemaVersion: manifest.schema_version,
    rulesetVersion: manifest.ruleset_version,
    canonStatus: manifest.canon_status,
    packagePath: manifest.package_path,
    packageSha256: `sha256:${manifest.package_sha256}`,
    signatureBase64: signBytes(null, payload, privateKey).toString("base64"),
    publicKeyFingerprint: sha256Hash(exportedPublicKeyBytes(publicKey)),
    signaturePath,
  };
}

function verifyCanonPackageManifestBinding(
  manifest: CanonPackageManifest,
  signatureArtifact: Phase21CanonPackageSignatureArtifact,
  publicKey: ReturnType<typeof createPublicKey>,
): boolean {
  if (signatureArtifact.packageSha256 !== `sha256:${manifest.package_sha256}`) return false;
  if (signatureArtifact.manifestId !== manifest.manifest_id) return false;
  if (signatureArtifact.publicKeyFingerprint !== sha256Hash(exportedPublicKeyBytes(publicKey))) return false;
  return verifyBytes(
    null,
    canonPackageSigningPayload(manifest),
    publicKey,
    Buffer.from(signatureArtifact.signatureBase64, "base64"),
  );
}

function parseCanonPackageManifest(text: string): CanonPackageManifest {
  const parsed = JSON.parse(text) as Record<string, unknown>;
  const manifest: CanonPackageManifest = {
    manifest_id: requiredString(parsed.manifest_id, "manifest_id"),
    schema_version: requiredString(parsed.schema_version, "schema_version"),
    ruleset_version: requiredString(parsed.ruleset_version, "ruleset_version"),
    canon_status: requiredString(parsed.canon_status, "canon_status"),
    package_path: requiredString(parsed.package_path, "package_path"),
    package_sha256: requiredString(parsed.package_sha256, "package_sha256"),
  };
  if (!SHA256_PATTERN.test(manifest.package_sha256)) throw new Error("package_sha256_invalid");
  return manifest;
}

function canonPackageSigningPayload(manifest: CanonPackageManifest): Buffer {
  return Buffer.from(
    stableJson({
      schemaVersion: "phase21.canon_package_signature_payload.v1",
      manifestId: manifest.manifest_id,
      manifestSchemaVersion: manifest.schema_version,
      rulesetVersion: manifest.ruleset_version,
      canonStatus: manifest.canon_status,
      packagePath: manifest.package_path,
      packageSha256: `sha256:${manifest.package_sha256}`,
    }),
    "utf8",
  );
}

function baseReport(
  input: {
    manifestPath?: string;
    packagePath?: string;
    privateKeyPath?: string;
    publicKeyPath?: string;
    signaturePath?: string;
    signatureOut?: string;
    reportOut?: string;
  },
  status: Phase21CanonPackageSignReport["status"],
  checks: string[],
  blockers: string[],
  warnings: string[],
  verificationPassed: boolean,
  packageSha256?: string,
): Phase21CanonPackageSignReport {
  return finalizeReport({
    schemaVersion: "phase21.canon_package_sign_cli.v1",
    authority: "non_canonical_canon_package_signer",
    canonicalAuthority: false,
    status,
    manifestPath: input.manifestPath,
    packagePath: input.packagePath,
    signaturePath: input.signaturePath,
    signatureOut: input.signatureOut,
    reportOut: input.reportOut,
    privateKeyPathRedacted: redactPath(input.privateKeyPath),
    publicKeyPathRedacted: redactPath(input.publicKeyPath),
    packageSha256,
    verificationPassed,
    checks,
    blockers,
    warnings,
  });
}

function finalizeReport(report: Omit<Phase21CanonPackageSignReport, "reportHash">): Phase21CanonPackageSignReport {
  return {
    ...report,
    reportHash: computePhase21CanonPackageSignReportHash(report),
  };
}

function parseArgs(args: readonly string[], env: Record<string, string | undefined>): ParsedArgs {
  const parsed: ParsedArgs = {
    privateKeyPath: env.CANON_PACKAGE_PRIVATE_KEY_PEM,
    publicKeyPath: env.CANON_PACKAGE_PUBLIC_KEY_PEM,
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
    else if (arg === "--package") parsed.packagePath = value;
    else if (arg === "--private-key-pem") parsed.privateKeyPath = value;
    else if (arg === "--public-key-pem") parsed.publicKeyPath = value;
    else if (arg === "--signature-path") parsed.signaturePath = value;
    else if (arg === "--signature-out") parsed.signatureOut = value;
    else if (arg === "--out") parsed.reportOut = value;
    else throw new CliUsageError(`Unknown argument: ${arg}\n\n${USAGE}`);
    index++;
  }
  return parsed;
}

function requiredString(value: unknown, fieldName: string): string {
  if (typeof value !== "string" || value.trim() === "") throw new Error(`missing_manifest_field:${fieldName}`);
  return value;
}

function exportedPublicKeyBytes(publicKey: ReturnType<typeof createPublicKey>): string {
  return publicKey.export({ type: "spki", format: "pem" }).toString();
}

function sha256Hash(value: string): string {
  return `sha256:${createHash("sha256").update(value).digest("hex")}`;
}

function stableJson(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(stableJson).join(",")}]`;
  if (value && typeof value === "object") {
    return `{${Object.entries(value as Record<string, unknown>)
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([key, entry]) => `${JSON.stringify(key)}:${stableJson(entry)}`)
      .join(",")}}`;
  }
  return JSON.stringify(value);
}

function redactPath(path: string | undefined): string | undefined {
  if (!path) return undefined;
  return `<external-key:${basename(path)}>`;
}

function messageFromError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

class CliUsageError extends Error {}

const nodeIo: Phase21CanonPackageSignIo = {
  readBinary: (path) => readFile(path),
  readText: (path) => readFile(path, "utf8"),
  writeText: (path, text) => writeFile(path, text, "utf8"),
  stdout: (text) => process.stdout.write(text),
  stderr: (text) => process.stderr.write(text),
  env: process.env,
};

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  runPhase21CanonPackageSignCli(process.argv.slice(2)).then(
    (report) => {
      process.exitCode = report.status === "signed" ? 0 : 2;
    },
    (error) => {
      process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
      process.exitCode = error instanceof CliUsageError ? 2 : 1;
    },
  );
}
