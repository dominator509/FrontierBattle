import { createHash, createPublicKey, verify } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

export const PHASE21_MANIFEST_TRUST_BUNDLE_PATH =
  "content/manifest-trust/phase21_manifest_trust_bundle_20260606.json";

const SHA256_PATTERN = /^sha256:[a-f0-9]{64}$/;
const REQUIRED_MANIFEST_KINDS = ["gui", "visual", "canon", "content"] as const;

export type Phase21TrustedManifestKind = (typeof REQUIRED_MANIFEST_KINDS)[number];

export interface Phase21ManifestTrustBundle {
  schemaVersion: "phase21.manifest_trust_bundle.v1";
  authority: "LOCAL_MANIFEST_TRUST_BUNDLE_NOT_PRODUCTION_ROOT";
  canonicalAuthority: false;
  settlementAuthority: false;
  validationPolicy: {
    requiresLocalNonProductionRoot: boolean;
    requiresPayloadHashMatch: boolean;
    requiresSignatureMetadata: boolean;
    requiresManifestKindCoverage: boolean;
    clientCanPromoteTrustRoot: boolean;
    clientCanSettleCanon: boolean;
  };
  manifests: Phase21TrustedManifestEntry[];
}

export interface Phase21TrustedManifestEntry {
  manifestId: string;
  manifestKind: Phase21TrustedManifestKind;
  manifestPath: string;
  trustedRecord?: Phase21LocalManifestTrustedRecord;
}

export interface Phase21LocalManifestTrustedRecord {
  schemaVersion?: string;
  schema_version?: string;
  trustRootId?: string;
  trust_root_id?: string;
  algorithm?: string;
  signatureScope?: string;
  signature_scope?: string;
  signedPayloadHash?: string;
  signed_payload_hash?: string;
  publicKey?: string;
  public_key?: string;
  signature?: string;
  localFixture?: boolean;
  local_fixture?: boolean;
  canonicalAuthority?: boolean;
  canonical_authority?: boolean;
  settlementAuthority?: boolean;
  settlement_authority?: boolean;
}

export interface Phase21ManifestTrustEntryReport {
  manifestId: string;
  manifestKind: string;
  manifestPath: string;
  ok: boolean;
  computedPayloadHash: string;
  signedPayloadHash: string;
  trustRootId: string;
  publicKeyFingerprint: string;
  checks: string[];
  blockers: string[];
  manifestTrustHash: string;
}

export interface Phase21ManifestTrustBundleReport {
  schemaVersion: "phase21.manifest_trust_bundle_report.v1";
  authority: "non_canonical_manifest_trust_bundle_validator";
  canonicalAuthority: false;
  settlementAuthority: false;
  status: "passed" | "blocked" | "failed";
  bundlePath?: string;
  manifestCount: number;
  coveredManifestKinds: string[];
  missingManifestKinds: string[];
  entryReports: Phase21ManifestTrustEntryReport[];
  blockers: string[];
  warnings: string[];
  checks: string[];
  reportHash: string;
  bundleHash?: string;
}

export function parsePhase21ManifestTrustBundle(text: string): Phase21ManifestTrustBundle {
  const parsed = JSON.parse(text) as Phase21ManifestTrustBundle;
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("manifest_trust_bundle_json_not_object");
  }
  return parsed;
}

export async function evaluatePhase21ManifestTrustBundle(
  bundle: Phase21ManifestTrustBundle,
  bundlePath = PHASE21_MANIFEST_TRUST_BUNDLE_PATH,
  io: { readText?: (path: string) => Promise<string> } = {},
): Promise<Phase21ManifestTrustBundleReport> {
  const readText = io.readText ?? ((path) => readFile(path, "utf8"));
  const blockers: string[] = [];
  const checks: string[] = [];
  const warnings = [
    "manifest_trust_bundle_uses_local_test_records_only",
    "production_trust_roots_chain_registration_and_audits_required",
  ];
  const manifests = Array.isArray(bundle.manifests) ? bundle.manifests : [];

  if (bundle.schemaVersion !== "phase21.manifest_trust_bundle.v1") blockers.push("bundle_schema_invalid");
  else checks.push("bundle_schema_valid");
  if (bundle.authority !== "LOCAL_MANIFEST_TRUST_BUNDLE_NOT_PRODUCTION_ROOT") blockers.push("bundle_authority_invalid");
  else checks.push("bundle_authority_non_canonical");
  if (bundle.canonicalAuthority !== false) blockers.push("bundle_claims_canonical_authority");
  else checks.push("bundle_non_canonical");
  if (bundle.settlementAuthority !== false) blockers.push("bundle_claims_settlement_authority");
  else checks.push("bundle_non_settlement");
  if (bundle.validationPolicy?.requiresLocalNonProductionRoot !== true) blockers.push("policy_missing_local_root_requirement");
  if (bundle.validationPolicy?.requiresPayloadHashMatch !== true) blockers.push("policy_missing_payload_hash_requirement");
  if (bundle.validationPolicy?.requiresSignatureMetadata !== true) blockers.push("policy_missing_signature_metadata_requirement");
  if (bundle.validationPolicy?.requiresManifestKindCoverage !== true) blockers.push("policy_missing_manifest_kind_coverage");
  if (bundle.validationPolicy?.clientCanPromoteTrustRoot !== false) blockers.push("policy_allows_client_trust_root_promotion");
  if (bundle.validationPolicy?.clientCanSettleCanon !== false) blockers.push("policy_allows_client_settlement");

  const entryReports = await Promise.all(manifests.map((entry) => evaluateEntry(entry, readText)));
  for (const entry of entryReports) blockers.push(...entry.blockers.map((blocker) => `${entry.manifestId}:${blocker}`));
  const coveredManifestKinds = [...new Set(entryReports.map((entry) => entry.manifestKind))].sort();
  const missingManifestKinds = REQUIRED_MANIFEST_KINDS.filter((kind) => !coveredManifestKinds.includes(kind));
  if (missingManifestKinds.length > 0) blockers.push("bundle_missing_required_manifest_kinds");
  else checks.push("bundle_required_manifest_kinds_covered");
  if (entryReports.every((entry) => entry.ok)) checks.push("bundle_all_trusted_records_verified");

  const uniqueBlockers = Array.from(new Set(blockers));
  return finalizePhase21ManifestTrustBundleReport({
    schemaVersion: "phase21.manifest_trust_bundle_report.v1",
    authority: "non_canonical_manifest_trust_bundle_validator",
    canonicalAuthority: false,
    settlementAuthority: false,
    status: uniqueBlockers.length === 0 ? "passed" : "blocked",
    bundlePath,
    manifestCount: manifests.length,
    coveredManifestKinds,
    missingManifestKinds,
    entryReports,
    blockers: uniqueBlockers,
    warnings,
    checks,
    bundleHash: stableHash(bundle),
  });
}

export function computePhase21ManifestTrustBundleReportHash(
  report: Phase21ManifestTrustBundleReport | Omit<Phase21ManifestTrustBundleReport, "reportHash">,
): string {
  const payload = structuredClone(report) as Record<string, unknown>;
  delete payload.reportHash;
  return stableHash(payload);
}

function finalizePhase21ManifestTrustBundleReport(
  report: Omit<Phase21ManifestTrustBundleReport, "reportHash">,
): Phase21ManifestTrustBundleReport {
  return {
    ...report,
    reportHash: computePhase21ManifestTrustBundleReportHash(report),
  };
}

export async function runPhase21ManifestTrustBundleCli(
  argv = process.argv.slice(2),
  io: {
    readText?: (path: string) => Promise<string>;
    writeText?: (path: string, text: string) => Promise<void>;
    stdout?: (text: string) => void;
    stderr?: (text: string) => void;
  } = {},
): Promise<Phase21ManifestTrustBundleReport> {
  const input = parseArgs(argv);
  const bundlePath = input.bundlePath ?? PHASE21_MANIFEST_TRUST_BUNDLE_PATH;
  const readText = io.readText ?? ((path) => readFile(path, "utf8"));
  const writeText = io.writeText ?? ((path, text) => writeFile(path, text, "utf8"));
  const stdout = io.stdout ?? ((text) => process.stdout.write(text));
  const stderr = io.stderr ?? ((text) => process.stderr.write(text));
  try {
    const bundle = parsePhase21ManifestTrustBundle(await readText(bundlePath));
    const report = await evaluatePhase21ManifestTrustBundle(bundle, bundlePath, { readText });
    const rendered = JSON.stringify(report, null, input.pretty ? 2 : 0);
    if (input.outPath) await writeText(input.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    if (report.status !== "passed") stderr(`Phase 21 manifest trust ${report.status}: ${report.blockers.join(", ")}\n`);
    return report;
  } catch (error) {
    const report = finalizePhase21ManifestTrustBundleReport({
      schemaVersion: "phase21.manifest_trust_bundle_report.v1",
      authority: "non_canonical_manifest_trust_bundle_validator",
      canonicalAuthority: false,
      settlementAuthority: false,
      status: "failed",
      bundlePath,
      manifestCount: 0,
      coveredManifestKinds: [],
      missingManifestKinds: [...REQUIRED_MANIFEST_KINDS],
      entryReports: [],
      blockers: [`manifest_trust_bundle_failed:${messageFromError(error)}`],
      warnings: [],
      checks: [],
    });
    const rendered = JSON.stringify(report, null, input.pretty ? 2 : 0);
    if (input.outPath) await writeText(input.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    stderr(`Phase 21 manifest trust failed: ${messageFromError(error)}\n`);
    return report;
  }
}

async function evaluateEntry(
  entry: Phase21TrustedManifestEntry,
  readText: (path: string) => Promise<string>,
): Promise<Phase21ManifestTrustEntryReport> {
  const blockers: string[] = [];
  const checks: string[] = [];
  let manifest: Record<string, unknown> = {};
  try {
    manifest = JSON.parse(await readText(entry.manifestPath)) as Record<string, unknown>;
  } catch (error) {
    blockers.push(`manifest_read_failed:${messageFromError(error)}`);
  }
  if (!entry.manifestId?.trim()) blockers.push("manifest_id_missing");
  if (!REQUIRED_MANIFEST_KINDS.includes(entry.manifestKind)) blockers.push("manifest_kind_invalid");
  if (!entry.manifestPath?.trim()) blockers.push("manifest_path_missing");
  const record = normalizeTrustedRecord(entry.trustedRecord ?? manifest.trusted_record ?? manifest.trustedRecord);
  const payload = manifestWithoutTrustedRecord(manifest);
  const payloadHash = stableHash(payload);
  validateTrustedRecord(record, payload, payloadHash, blockers, checks);
  return {
    manifestId: entry.manifestId,
    manifestKind: entry.manifestKind,
    manifestPath: entry.manifestPath,
    ok: blockers.length === 0,
    computedPayloadHash: payloadHash,
    signedPayloadHash: record.signedPayloadHash,
    trustRootId: record.trustRootId,
    publicKeyFingerprint: fingerprintPublicKey(record.publicKey),
    checks,
    blockers,
    manifestTrustHash: stableHash({ entry, payloadHash }),
  };
}

function validateTrustedRecord(
  record: ReturnType<typeof normalizeTrustedRecord>,
  payload: Record<string, unknown>,
  payloadHash: string,
  blockers: string[],
  checks: string[],
): void {
  if (record.schemaVersion !== "phase21.local_manifest_trusted_record.v1") blockers.push("trusted_record_schema_invalid");
  else checks.push("trusted_record_schema_valid");
  if (record.trustRootId !== "local_non_production_test_root") blockers.push("trusted_record_root_not_local_test");
  else checks.push("trusted_record_local_root");
  if (normalizeAlgorithm(record.algorithm) !== "ed25519_test_fixture") blockers.push("trusted_record_algorithm_not_test_fixture");
  else checks.push("trusted_record_test_algorithm");
  if (record.signatureScope !== "manifest_without_trusted_record" && record.signatureScope !== "manifest_payload") {
    blockers.push("trusted_record_scope_invalid");
  } else checks.push("trusted_record_scope_valid");
  if (record.localFixture !== true) blockers.push("trusted_record_not_local_fixture");
  else checks.push("trusted_record_marked_local_fixture");
  if (record.canonicalAuthority !== false) blockers.push("trusted_record_claims_canonical_authority");
  else checks.push("trusted_record_non_canonical");
  if (record.settlementAuthority !== false) blockers.push("trusted_record_claims_settlement_authority");
  else checks.push("trusted_record_non_settlement");
  if (!SHA256_PATTERN.test(record.signedPayloadHash)) blockers.push("trusted_record_signed_payload_hash_invalid");
  else if (record.signedPayloadHash !== payloadHash) blockers.push("trusted_record_payload_hash_mismatch");
  else checks.push("trusted_record_payload_hash_matches");
  if (!record.publicKey.trim()) blockers.push("trusted_record_public_key_missing");
  else checks.push("trusted_record_public_key_present");
  if (!record.signature.trim()) blockers.push("trusted_record_signature_missing");
  else checks.push("trusted_record_signature_present");
  if (record.publicKey.trim() && record.signature.trim()) {
    verifyTrustedRecordSignature(record.publicKey, record.signature, payload, blockers, checks);
  }
}

function normalizeTrustedRecord(raw: unknown): {
  schemaVersion: string;
  trustRootId: string;
  algorithm: string;
  signatureScope: string;
  signedPayloadHash: string;
  publicKey: string;
  signature: string;
  localFixture: boolean;
  canonicalAuthority: boolean | undefined;
  settlementAuthority: boolean | undefined;
} {
  const record = raw && typeof raw === "object" ? (raw as Phase21LocalManifestTrustedRecord) : {};
  return {
    schemaVersion: String(record.schemaVersion ?? record.schema_version ?? ""),
    trustRootId: String(record.trustRootId ?? record.trust_root_id ?? ""),
    algorithm: normalizeAlgorithm(String(record.algorithm ?? "")),
    signatureScope: String(record.signatureScope ?? record.signature_scope ?? ""),
    signedPayloadHash: String(record.signedPayloadHash ?? record.signed_payload_hash ?? ""),
    publicKey: String(record.publicKey ?? record.public_key ?? ""),
    signature: String(record.signature ?? ""),
    localFixture: Boolean(record.localFixture ?? record.local_fixture),
    canonicalAuthority: record.canonicalAuthority ?? record.canonical_authority,
    settlementAuthority: record.settlementAuthority ?? record.settlement_authority,
  };
}

function normalizeAlgorithm(raw: string): string {
  if (raw === "ed25519-test-fixture") return "ed25519_test_fixture";
  return raw;
}

function manifestWithoutTrustedRecord(manifest: Record<string, unknown>): Record<string, unknown> {
  const payload = structuredClone(manifest);
  delete payload.trusted_record;
  delete payload.trustedRecord;
  return payload;
}

function verifyTrustedRecordSignature(
  publicKeyText: string,
  signatureBase64: string,
  payload: Record<string, unknown>,
  blockers: string[],
  checks: string[],
): void {
  try {
    if (!publicKeyText.startsWith("spki-base64:")) {
      blockers.push("trusted_record_public_key_encoding_invalid");
      return;
    }
    const publicKeyDer = Buffer.from(publicKeyText.slice("spki-base64:".length), "base64");
    const publicKey = createPublicKey({ key: publicKeyDer, format: "der", type: "spki" });
    const signature = Buffer.from(signatureBase64, "base64");
    const payloadBytes = Buffer.from(JSON.stringify(canonicalize(payload)));
    if (!verify(null, payloadBytes, publicKey, signature)) {
      blockers.push("trusted_record_signature_verification_failed");
      return;
    }
    checks.push("trusted_record_signature_verified");
  } catch (error) {
    blockers.push(`trusted_record_signature_verification_error:${messageFromError(error)}`);
  }
}

function fingerprintPublicKey(publicKeyText: string): string {
  if (!publicKeyText.trim()) return "";
  return stableHash(publicKeyText);
}

function parseArgs(argv: string[]): { bundlePath?: string; outPath?: string; pretty: boolean } {
  const parsed: { bundlePath?: string; outPath?: string; pretty: boolean } = { pretty: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    const value = argv[i + 1];
    if (arg === "--bundle") {
      parsed.bundlePath = value;
      i += 1;
    } else if (arg === "--out") {
      parsed.outPath = value;
      i += 1;
    } else if (arg === "--pretty") {
      parsed.pretty = true;
    } else if (arg === "--help" || arg === "-h") {
      throw new Error("usage: npm run manifest-trust:validate -- --bundle <bundle.json> [--out report.json] [--pretty]");
    } else {
      throw new Error(`unknown_arg:${arg}`);
    }
  }
  return parsed;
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
        .map(([key, item]) => [key, canonicalize(item)]),
    );
  }
  return value;
}

function messageFromError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  runPhase21ManifestTrustBundleCli().then((report) => {
    process.exitCode = report.status === "passed" ? 0 : 2;
  });
}
