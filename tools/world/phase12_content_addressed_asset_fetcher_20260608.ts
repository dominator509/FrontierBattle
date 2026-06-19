import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

export const PHASE12_CONTENT_ADDRESSED_ASSET_MANIFEST_PATH =
  "content/world-fixtures/phase12_content_addressed_asset_package_manifest_20260608.json";

export const PHASE12_REQUIRED_WORLD_ASSET_KINDS = [
  "region_manifest",
  "chunk_catalog",
  "collision_layer",
  "minimap_tile",
] as const;

const SHA256_PATTERN = /^sha256:[a-f0-9]{64}$/;

export type Phase12WorldAssetKind = (typeof PHASE12_REQUIRED_WORLD_ASSET_KINDS)[number];

export interface Phase12ContentAddressedAssetManifest {
  schemaVersion: "phase12.content_addressed_asset_package_manifest.v1";
  manifestId: string;
  authority: "LOCAL_WORLD_ASSET_FETCH_MANIFEST_NOT_CANONICAL";
  canonicalAuthority: false;
  settlementAuthority: false;
  sourcePhases: string[];
  storagePolicy: {
    requiresContentAddressedStorage: boolean;
    requiresSha256Verification: boolean;
    requiresMirrorFallback: boolean;
    requiresWorldManifestBinding: boolean;
    clientCanCanonizeFetchedContent: boolean;
    clientCanSettleLocationFromFetch: boolean;
  };
  assetPackages: Phase12WorldAssetPackageRecord[];
}

export interface Phase12WorldAssetPackageRecord {
  packageId: string;
  kind: Phase12WorldAssetKind;
  worldId: string;
  regionId: string;
  expectedSha256: string;
  contentUri?: string;
  mirrors?: string[];
  byteBudget: number;
  requiredReview: string[];
  canonicalAuthority: false;
  settlementAuthority: false;
}

export interface Phase12FetchedWorldAssetPackage {
  packageId: string;
  kind: Phase12WorldAssetKind;
  worldId: string;
  regionId: string;
  expectedSha256: string;
  resolvedUri: string;
  sha256: string;
  byteLength: number;
  canonicalAuthority: false;
  settlementAuthority: false;
}

export interface Phase12WorldAssetFetchReport {
  schemaVersion: "phase12.content_addressed_asset_fetch.v1";
  authority: "non_canonical_world_asset_fetch_rehearsal";
  canonicalAuthority: false;
  settlementAuthority: false;
  status: "ready_for_world_streaming_review" | "blocked" | "failed";
  manifestPath?: string;
  localCasDirectory?: string;
  manifestId?: string;
  assetPackageCount: number;
  fetchedPackageCount: number;
  coveredKinds: string[];
  missingKinds: string[];
  fetchedPackages: Phase12FetchedWorldAssetPackage[];
  blockers: string[];
  warnings: string[];
  checks: string[];
  reportHash: string;
}

interface Phase12WorldAssetFetchInput {
  manifestPath?: string;
  localCasDirectory?: string;
  outPath?: string;
  pretty: boolean;
}

interface Phase12FetchOptions {
  localCasDirectory?: string;
  fetchBytes?: (url: string) => Promise<Uint8Array>;
  readBytes?: (path: string) => Promise<Uint8Array>;
}

export function computePhase12WorldAssetFetchReportHash(
  report: Phase12WorldAssetFetchReport | Omit<Phase12WorldAssetFetchReport, "reportHash">,
): string {
  const unsigned = { ...report } as Partial<Phase12WorldAssetFetchReport>;
  delete unsigned.reportHash;
  return stableHash(unsigned);
}

export async function runPhase12ContentAddressedAssetFetchCli(
  argv = process.argv.slice(2),
  io: {
    readText?: (path: string) => Promise<string>;
    readBytes?: (path: string) => Promise<Uint8Array>;
    writeText?: (path: string, text: string) => Promise<void>;
    fetchBytes?: (url: string) => Promise<Uint8Array>;
    stdout?: (text: string) => void;
    stderr?: (text: string) => void;
  } = {},
): Promise<Phase12WorldAssetFetchReport> {
  const input = parseArgs(argv);
  const readText = io.readText ?? ((path) => readFile(path, "utf8"));
  const readBytes = io.readBytes ?? ((path) => readFile(path));
  const writeText = io.writeText ?? ((path, text) => writeFile(path, text, "utf8"));
  const stdout = io.stdout ?? ((text) => process.stdout.write(text));
  const stderr = io.stderr ?? ((text) => process.stderr.write(text));

  try {
    const preflightBlockers = preflight(input);
    if (preflightBlockers.length > 0) {
      const report = finalizeReport(baseReport(input, undefined, [], preflightBlockers, []));
      await renderReport(report, input, writeText, stdout);
      stderr(`Phase 12 world asset fetch blocked: ${preflightBlockers.join(", ")}\n`);
      return report;
    }

    const manifest = parsePhase12ContentAddressedAssetManifest(await readText(input.manifestPath!));
    const evaluation = await evaluatePhase12ContentAddressedAssetManifest(manifest, {
      localCasDirectory: input.localCasDirectory,
      readBytes,
      fetchBytes: io.fetchBytes,
    });
    const report = baseReport(input, manifest, evaluation.fetchedPackages, evaluation.blockers, evaluation.checks);
    const finalizedReport = finalizeReport(report);
    await renderReport(finalizedReport, input, writeText, stdout);
    if (finalizedReport.status !== "ready_for_world_streaming_review") {
      stderr(`Phase 12 world asset fetch ${finalizedReport.status}: ${finalizedReport.blockers.join(", ")}\n`);
    }
    return finalizedReport;
  } catch (error) {
    const report = baseReport(input, undefined, [], [`world_asset_fetch_failed:${messageFromError(error)}`], []);
    report.status = "failed";
    const finalizedReport = finalizeReport(report);
    await renderReport(finalizedReport, input, writeText, stdout);
    stderr(`Phase 12 world asset fetch failed: ${messageFromError(error)}\n`);
    return finalizedReport;
  }
}

export function parsePhase12ContentAddressedAssetManifest(text: string): Phase12ContentAddressedAssetManifest {
  const parsed = JSON.parse(text) as Phase12ContentAddressedAssetManifest;
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("world_asset_manifest_json_not_object");
  return parsed;
}

export async function evaluatePhase12ContentAddressedAssetManifest(
  manifest: Phase12ContentAddressedAssetManifest,
  options: Phase12FetchOptions,
): Promise<{
  fetchedPackages: Phase12FetchedWorldAssetPackage[];
  blockers: string[];
  checks: string[];
}> {
  const blockers: string[] = [];
  const checks = [
    "phase12_world_asset_manifest_loaded",
    "phase12_world_asset_fetch_non_canonical",
    "phase12_world_asset_sha256_verification_required",
  ];
  const packages = Array.isArray(manifest.assetPackages) ? manifest.assetPackages : [];

  if (manifest.schemaVersion !== "phase12.content_addressed_asset_package_manifest.v1") blockers.push("manifest_schema_invalid");
  else checks.push("phase12_world_asset_manifest_schema_valid");
  if (manifest.authority !== "LOCAL_WORLD_ASSET_FETCH_MANIFEST_NOT_CANONICAL") blockers.push("manifest_authority_invalid");
  else checks.push("phase12_world_asset_manifest_authority_non_canonical");
  if (manifest.canonicalAuthority !== false) blockers.push("manifest_claims_canonical_authority");
  if (manifest.settlementAuthority !== false) blockers.push("manifest_claims_settlement_authority");
  for (const phase of ["12", "16", "21"]) {
    if (!manifest.sourcePhases?.includes(phase)) blockers.push(`manifest_missing_source_phase:${phase}`);
  }
  validatePolicy(manifest, blockers);

  const coveredKinds = packages.map((item) => item.kind).filter(Boolean).sort();
  const missingKinds = PHASE12_REQUIRED_WORLD_ASSET_KINDS.filter((kind) => !coveredKinds.includes(kind));
  if (missingKinds.length > 0) blockers.push("manifest_missing_required_world_asset_kinds");
  else checks.push("phase12_world_asset_required_kinds_present");

  const fetchedPackages: Phase12FetchedWorldAssetPackage[] = [];
  for (const record of packages) {
    const recordBlockers = validatePackageRecord(record);
    blockers.push(...recordBlockers.map((blocker) => `${record.packageId || "unknown"}:${blocker}`));
    if (recordBlockers.length > 0) continue;
    try {
      fetchedPackages.push(await fetchPhase12WorldAssetPackage(record, options));
    } catch (error) {
      blockers.push(`${record.packageId}:world_asset_fetch_failed:${messageFromError(error)}`);
    }
  }

  if (fetchedPackages.length === packages.length && packages.length > 0) {
    checks.push("phase12_world_asset_all_packages_fetched");
    checks.push("phase12_world_asset_hashes_verified");
  }
  if (fetchedPackages.some((item) => item.resolvedUri.startsWith("https://"))) checks.push("phase12_world_asset_mirror_fallback_exercised");
  if (fetchedPackages.every((item) => item.canonicalAuthority === false && item.settlementAuthority === false)) {
    checks.push("phase12_world_asset_authority_boundary_preserved");
  }

  return {
    fetchedPackages,
    blockers: [...new Set(blockers)],
    checks: [...new Set(checks)].sort(),
  };
}

export async function fetchPhase12WorldAssetPackage(
  record: Phase12WorldAssetPackageRecord,
  options: Phase12FetchOptions,
): Promise<Phase12FetchedWorldAssetPackage> {
  if (!SHA256_PATTERN.test(record.expectedSha256)) throw new Error("expected_sha256_invalid");
  const failures: string[] = [];
  for (const uri of candidateUris(record)) {
    try {
      const bytes = await readCandidateBytes(uri, options);
      const sha256 = hashBytes(bytes);
      if (sha256 !== record.expectedSha256) {
        failures.push(`${redactUri(uri)}:sha256_mismatch`);
        continue;
      }
      if (bytes.byteLength > record.byteBudget) {
        failures.push(`${redactUri(uri)}:byte_budget_exceeded`);
        continue;
      }
      return {
        packageId: record.packageId,
        kind: record.kind,
        worldId: record.worldId,
        regionId: record.regionId,
        expectedSha256: record.expectedSha256,
        resolvedUri: redactUri(uri),
        sha256,
        byteLength: bytes.byteLength,
        canonicalAuthority: false,
        settlementAuthority: false,
      };
    } catch (error) {
      failures.push(`${redactUri(uri)}:${messageFromError(error)}`);
    }
  }
  throw new Error(failures.join("; "));
}

function validatePolicy(manifest: Phase12ContentAddressedAssetManifest, blockers: string[]): void {
  const policy = manifest.storagePolicy;
  if (policy?.requiresContentAddressedStorage !== true) blockers.push("policy_missing_content_addressed_storage");
  if (policy?.requiresSha256Verification !== true) blockers.push("policy_missing_sha256_verification");
  if (policy?.requiresMirrorFallback !== true) blockers.push("policy_missing_mirror_fallback");
  if (policy?.requiresWorldManifestBinding !== true) blockers.push("policy_missing_world_manifest_binding");
  if (policy?.clientCanCanonizeFetchedContent !== false) blockers.push("policy_allows_client_canon_from_fetch");
  if (policy?.clientCanSettleLocationFromFetch !== false) blockers.push("policy_allows_client_location_settlement_from_fetch");
}

function validatePackageRecord(record: Phase12WorldAssetPackageRecord): string[] {
  const blockers: string[] = [];
  if (!record.packageId?.trim()) blockers.push("package_id_missing");
  if (!PHASE12_REQUIRED_WORLD_ASSET_KINDS.includes(record.kind)) blockers.push("asset_kind_invalid");
  if (!record.worldId?.trim()) blockers.push("world_id_missing");
  if (!record.regionId?.trim()) blockers.push("region_id_missing");
  if (!SHA256_PATTERN.test(record.expectedSha256 ?? "")) blockers.push("expected_sha256_invalid");
  if (!Number.isInteger(record.byteBudget) || record.byteBudget <= 0) blockers.push("byte_budget_invalid");
  if (record.canonicalAuthority !== false) blockers.push("asset_package_claims_canonical_authority");
  if (record.settlementAuthority !== false) blockers.push("asset_package_claims_settlement_authority");
  if (!record.requiredReview?.includes("world_manifest_hash_check")) {
    blockers.push("required_review_missing:world_manifest_hash_check");
  }
  if (!Array.isArray(record.mirrors) || record.mirrors.length === 0) blockers.push("mirror_fallback_missing");
  return blockers;
}

function baseReport(
  input: Phase12WorldAssetFetchInput,
  manifest: Phase12ContentAddressedAssetManifest | undefined,
  fetchedPackages: Phase12FetchedWorldAssetPackage[],
  blockers: string[],
  checks: string[],
): Omit<Phase12WorldAssetFetchReport, "reportHash"> {
  const packages = manifest?.assetPackages ?? [];
  const coveredKinds = packages.map((item) => item.kind).filter(Boolean).sort();
  const missingKinds = PHASE12_REQUIRED_WORLD_ASSET_KINDS.filter((kind) => !coveredKinds.includes(kind));
  return {
    schemaVersion: "phase12.content_addressed_asset_fetch.v1",
    authority: "non_canonical_world_asset_fetch_rehearsal",
    canonicalAuthority: false,
    settlementAuthority: false,
    status: blockers.length === 0 ? "ready_for_world_streaming_review" : "blocked",
    manifestPath: input.manifestPath,
    localCasDirectory: input.localCasDirectory ? "<redacted-local-cas>" : undefined,
    manifestId: manifest?.manifestId,
    assetPackageCount: packages.length,
    fetchedPackageCount: fetchedPackages.length,
    coveredKinds,
    missingKinds,
    fetchedPackages,
    blockers,
    warnings: [
      "world_asset_fetch_is_local_or_operator_rehearsal_not_deployed_cdn_evidence",
      "canonical_world_activation_location_settlement_and_platform_performance_remain_external",
    ],
    checks,
  };
}

function finalizeReport(report: Omit<Phase12WorldAssetFetchReport, "reportHash">): Phase12WorldAssetFetchReport {
  return {
    ...report,
    reportHash: computePhase12WorldAssetFetchReportHash(report),
  };
}

function preflight(input: Phase12WorldAssetFetchInput): string[] {
  const blockers: string[] = [];
  if (!input.manifestPath) blockers.push("manifest_path_missing");
  if (!input.localCasDirectory) blockers.push("local_cas_directory_missing");
  return blockers;
}

function candidateUris(record: Phase12WorldAssetPackageRecord): string[] {
  const localCasUri = `local-cas://sha256/${record.expectedSha256.slice("sha256:".length)}`;
  return [record.contentUri ?? localCasUri, ...(record.mirrors ?? [])];
}

async function readCandidateBytes(uri: string, options: Phase12FetchOptions): Promise<Uint8Array> {
  if (uri.startsWith("local-cas://sha256/")) {
    const hash = uri.slice("local-cas://sha256/".length);
    if (!options.localCasDirectory) throw new Error("local_cas_directory_missing");
    const readBytes = options.readBytes ?? ((path) => readFile(path));
    try {
      return await readBytes(join(options.localCasDirectory, "sha256", hash, "asset.bin"));
    } catch {
      return await readBytes(join(options.localCasDirectory, hash));
    }
  }
  if (uri.startsWith("https://")) {
    if (!options.fetchBytes) throw new Error("https_fetch_not_configured");
    return options.fetchBytes(uri);
  }
  throw new Error(`unsupported_uri:${uri.split(":", 1)[0]}`);
}

function parseArgs(argv: string[]): Phase12WorldAssetFetchInput {
  const input: Phase12WorldAssetFetchInput = { pretty: false };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--manifest") input.manifestPath = requireValue(argv, ++index, arg);
    else if (arg === "--local-cas") input.localCasDirectory = requireValue(argv, ++index, arg);
    else if (arg === "--out") input.outPath = requireValue(argv, ++index, arg);
    else if (arg === "--pretty") input.pretty = true;
    else if (arg === "--help" || arg === "-h") {
      throw new Error("usage: npm run world:asset-fetch -- --manifest manifest.json --local-cas cas-dir [--out report.json] [--pretty]");
    } else {
      throw new Error(`unknown_arg:${arg}`);
    }
  }
  return input;
}

async function renderReport(
  report: Phase12WorldAssetFetchReport,
  input: Phase12WorldAssetFetchInput,
  writeText: (path: string, text: string) => Promise<void>,
  stdout: (text: string) => void,
): Promise<void> {
  const rendered = JSON.stringify(report, null, input.pretty ? 2 : 0);
  if (input.outPath) await writeText(input.outPath, `${rendered}\n`);
  else stdout(`${rendered}\n`);
}

function redactUri(uri: string): string {
  if (uri.startsWith("local-cas://sha256/")) return uri;
  try {
    const parsed = new URL(uri);
    parsed.search = "";
    parsed.username = "";
    parsed.password = "";
    return parsed.toString();
  } catch {
    return "<redacted-uri>";
  }
}

function hashBytes(bytes: Uint8Array): string {
  return `sha256:${createHash("sha256").update(bytes).digest("hex")}`;
}

function stableHash(value: unknown): string {
  return `sha256:${createHash("sha256").update(JSON.stringify(stableJson(value))).digest("hex")}`;
}

function stableJson(value: unknown): unknown {
  if (Array.isArray(value)) return value.map((item) => stableJson(item));
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>)
        .sort(([left], [right]) => left.localeCompare(right))
        .map(([key, entry]) => [key, stableJson(entry)]),
    );
  }
  return value;
}

function requireValue(argv: string[], index: number, flag: string): string {
  const value = argv[index];
  if (!value || value.startsWith("--")) throw new Error(`missing_value_for:${flag}`);
  return value;
}

function messageFromError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  runPhase12ContentAddressedAssetFetchCli().then((report) => {
    process.exitCode = report.status === "ready_for_world_streaming_review" ? 0 : 1;
  });
}
