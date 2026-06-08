import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";

export const PHASE17_ASSET_IMPORT_FIXTURE_PATH =
  "content/mod-fixtures/phase17_asset_import_fixture_20260608.json";

const HASH_PATTERN = /^sha256:[a-f0-9]{64}$/;
const SAFE_LICENSE_STATUSES = new Set(["original", "licensed"]);
const SUPPORTED_KINDS = new Set(["svg", "json", "text", "binary"]);
const SUPPORTED_TRANSCODES = new Set([
  "svg_safe_normalized",
  "json_stable_canonical",
  "text_utf8_normalized",
  "binary_passthrough_review",
]);

export interface Phase17AssetImportFixture {
  schemaVersion: "phase17.asset_import_transcode_fixture.v1";
  fixtureId: string;
  authority: "LOCAL_CREATOR_ASSET_IMPORT_NOT_CANONICAL";
  canonicalAuthority: false;
  settlementAuthority: false;
  activationAuthority: false;
  importPolicy: {
    cleanRoomRequired: true;
    licenseRequired: true;
    executableContentAllowed: false;
    clientCanActivateCanon: false;
    clientCanUploadToProductionStorage: false;
    clientCanBypassModeration: false;
    maxTotalBytes: number;
  };
  assets: Phase17AssetImportEntry[];
}

export interface Phase17AssetImportEntry {
  assetId: string;
  sourcePath: string;
  assetKind: "svg" | "json" | "text" | "binary";
  declaredMimeType: string;
  licenseStatus: "unknown" | "original" | "licensed" | "blocked";
  cleanRoomProvenance: "missing" | "creator_original" | "licensed_source" | "blocked_source";
  transcode: "svg_safe_normalized" | "json_stable_canonical" | "text_utf8_normalized" | "binary_passthrough_review";
  maxBytes: number;
  outputFileName: string;
  expectedNormalizedHash?: string;
}

export interface Phase17ImportedAsset {
  assetId: string;
  assetKind: string;
  declaredMimeType: string;
  transcode: string;
  sourceHash: string;
  normalizedHash: string;
  sourceByteLength: number;
  normalizedByteLength: number;
  contentAddress: string;
  outputFileName: string;
  stagedPath?: string;
  checks: string[];
  blockers: string[];
}

export interface Phase17AssetImportReport {
  schemaVersion: "phase17.asset_import_transcode_report.v1";
  authority: "non_canonical_creator_asset_import_transcode";
  canonicalAuthority: false;
  settlementAuthority: false;
  activationAuthority: false;
  status: "passed" | "blocked" | "failed";
  fixturePath?: string;
  fixtureId?: string;
  importedAssetCount: number;
  blockedAssetCount: number;
  totalSourceBytes: number;
  totalNormalizedBytes: number;
  importedAssets: Phase17ImportedAsset[];
  checks: string[];
  blockers: string[];
  warnings: string[];
  externalEvidenceRequired: string[];
  importReportHash: string;
}

export function parsePhase17AssetImportFixture(text: string): Phase17AssetImportFixture {
  const parsed = JSON.parse(text) as Phase17AssetImportFixture;
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("phase17_asset_import_fixture_json_not_object");
  }
  return parsed;
}

export async function evaluatePhase17AssetImportFixture(
  fixture: Phase17AssetImportFixture,
  options: { fixturePath?: string; outDir?: string; repoRoot?: string } = {},
): Promise<Phase17AssetImportReport> {
  const repoRoot = resolve(options.repoRoot ?? process.cwd());
  const blockers: string[] = [];
  const checks: string[] = [];
  const warnings = ["creator_asset_import_is_local_rehearsal_not_canon_activation"];
  const importedAssets: Phase17ImportedAsset[] = [];
  let totalSourceBytes = 0;
  let totalNormalizedBytes = 0;

  if (fixture.schemaVersion !== "phase17.asset_import_transcode_fixture.v1") blockers.push("asset_import_fixture_schema_invalid");
  if (fixture.authority !== "LOCAL_CREATOR_ASSET_IMPORT_NOT_CANONICAL") blockers.push("asset_import_fixture_authority_invalid");
  if (fixture.canonicalAuthority !== false) blockers.push("asset_import_fixture_claims_canonical_authority");
  if (fixture.settlementAuthority !== false) blockers.push("asset_import_fixture_claims_settlement_authority");
  if (fixture.activationAuthority !== false) blockers.push("asset_import_fixture_claims_activation_authority");
  if (!fixture.importPolicy?.cleanRoomRequired) blockers.push("asset_import_clean_room_policy_missing");
  if (!fixture.importPolicy?.licenseRequired) blockers.push("asset_import_license_policy_missing");
  if (fixture.importPolicy?.executableContentAllowed !== false) blockers.push("asset_import_executable_content_allowed");
  if (fixture.importPolicy?.clientCanActivateCanon !== false) blockers.push("asset_import_client_activation_authority_claimed");
  if (fixture.importPolicy?.clientCanUploadToProductionStorage !== false) blockers.push("asset_import_production_upload_authority_claimed");
  if (fixture.importPolicy?.clientCanBypassModeration !== false) blockers.push("asset_import_moderation_bypass_claimed");
  if (!Number.isSafeInteger(fixture.importPolicy?.maxTotalBytes) || fixture.importPolicy.maxTotalBytes <= 0) {
    blockers.push("asset_import_total_byte_budget_invalid");
  }

  const assetIds = new Set<string>();
  const assets = Array.isArray(fixture.assets) ? fixture.assets : [];
  if (assets.length === 0) blockers.push("asset_import_assets_missing");

  for (const asset of assets) {
    const assetResult = await evaluateAsset(asset, repoRoot, options.outDir);
    totalSourceBytes += assetResult.sourceByteLength;
    totalNormalizedBytes += assetResult.normalizedByteLength;
    if (assetIds.has(asset.assetId)) assetResult.blockers.push(`asset_id_duplicate:${asset.assetId}`);
    assetIds.add(asset.assetId);
    importedAssets.push(assetResult);
  }

  if (totalSourceBytes > fixture.importPolicy?.maxTotalBytes) blockers.push("asset_import_total_byte_budget_exceeded");
  for (const result of importedAssets) {
    if (result.blockers.length > 0) blockers.push(...result.blockers.map((blocker) => `${result.assetId}:${blocker}`));
    checks.push(...result.checks.map((check) => `${result.assetId}:${check}`));
  }

  if (importedAssets.length > 0 && importedAssets.every((asset) => asset.blockers.length === 0)) {
    checks.push("phase17_creator_asset_import_transcodes_verified");
    checks.push("phase17_creator_asset_import_hashes_bound");
    checks.push("phase17_creator_asset_import_clean_room_metadata_checked");
    checks.push("phase17_creator_asset_import_preserves_non_canonical_boundary");
  }

  const blockedAssetCount = importedAssets.filter((asset) => asset.blockers.length > 0).length;
  const reportWithoutHash = {
    schemaVersion: "phase17.asset_import_transcode_report.v1" as const,
    authority: "non_canonical_creator_asset_import_transcode" as const,
    canonicalAuthority: false as const,
    settlementAuthority: false as const,
    activationAuthority: false as const,
    status: blockers.length === 0 ? ("passed" as const) : ("blocked" as const),
    fixturePath: options.fixturePath,
    fixtureId: fixture.fixtureId,
    importedAssetCount: importedAssets.length - blockedAssetCount,
    blockedAssetCount,
    totalSourceBytes,
    totalNormalizedBytes,
    importedAssets,
    checks,
    blockers,
    warnings,
    externalEvidenceRequired: [
      "production_creator_asset_moderation_required",
      "legal_ip_review_required",
      "durable_content_addressed_storage_upload_required",
      "governance_activation_transaction_required",
      "on_chain_manifest_approval_required",
    ],
  };
  return {
    ...reportWithoutHash,
    importReportHash: hashStable(reportWithoutHash),
  };
}

async function evaluateAsset(
  asset: Phase17AssetImportEntry,
  repoRoot: string,
  outDir?: string,
): Promise<Phase17ImportedAsset> {
  const blockers: string[] = [];
  const checks: string[] = [];
  if (!asset.assetId) blockers.push("asset_id_missing");
  if (!SUPPORTED_KINDS.has(asset.assetKind)) blockers.push("asset_kind_unsupported");
  if (!SUPPORTED_TRANSCODES.has(asset.transcode)) blockers.push("asset_transcode_unsupported");
  if (!SAFE_LICENSE_STATUSES.has(asset.licenseStatus)) blockers.push("asset_license_not_proposal_safe");
  if (asset.cleanRoomProvenance !== "creator_original" && asset.cleanRoomProvenance !== "licensed_source") {
    blockers.push("asset_clean_room_provenance_missing");
  }
  if (!Number.isSafeInteger(asset.maxBytes) || asset.maxBytes <= 0) blockers.push("asset_byte_budget_invalid");
  if (!asset.outputFileName || asset.outputFileName.includes("..") || asset.outputFileName.includes(":")) {
    blockers.push("asset_output_file_name_invalid");
  }

  const sourcePath = resolve(repoRoot, asset.sourcePath);
  if (!sourcePath.startsWith(repoRoot)) blockers.push("asset_source_path_outside_repo");
  let sourceBytes: Buffer<ArrayBufferLike> = Buffer.alloc(0);
  let normalizedBytes: Buffer<ArrayBufferLike> = Buffer.alloc(0);
  let stagedPath: string | undefined;
  try {
    sourceBytes = await readFile(sourcePath);
    if (sourceBytes.byteLength > asset.maxBytes) blockers.push("asset_source_byte_budget_exceeded");
    normalizedBytes = transcodeAsset(asset, sourceBytes, blockers, checks);
    if (normalizedBytes.byteLength > asset.maxBytes) blockers.push("asset_normalized_byte_budget_exceeded");
    if (outDir && blockers.length === 0) {
      stagedPath = resolve(repoRoot, outDir, asset.outputFileName);
      if (!stagedPath.startsWith(resolve(repoRoot, outDir))) blockers.push("asset_staged_path_outside_output_dir");
      if (blockers.length === 0) {
        await mkdir(dirname(stagedPath), { recursive: true });
        await writeFile(stagedPath, normalizedBytes);
      }
    }
  } catch (error) {
    blockers.push(`asset_import_failed:${messageFromError(error)}`);
  }

  const sourceHash = sha256(sourceBytes);
  const normalizedHash = sha256(normalizedBytes);
  if (asset.expectedNormalizedHash && asset.expectedNormalizedHash !== normalizedHash) {
    blockers.push("asset_expected_normalized_hash_mismatch");
  }
  if (asset.expectedNormalizedHash && !HASH_PATTERN.test(asset.expectedNormalizedHash)) {
    blockers.push("asset_expected_normalized_hash_invalid");
  }
  if (!HASH_PATTERN.test(sourceHash) || !HASH_PATTERN.test(normalizedHash)) blockers.push("asset_hash_invalid");
  if (blockers.length === 0) {
    checks.push("asset_import_source_hash_recorded");
    checks.push("asset_import_normalized_hash_recorded");
    checks.push("asset_import_content_address_bound");
  }

  return {
    assetId: asset.assetId,
    assetKind: asset.assetKind,
    declaredMimeType: asset.declaredMimeType,
    transcode: asset.transcode,
    sourceHash,
    normalizedHash,
    sourceByteLength: sourceBytes.byteLength,
    normalizedByteLength: normalizedBytes.byteLength,
    contentAddress: normalizedHash,
    outputFileName: asset.outputFileName,
    stagedPath: stagedPath ? redactRepoPath(stagedPath, repoRoot) : undefined,
    checks,
    blockers,
  };
}

function transcodeAsset(
  asset: Phase17AssetImportEntry,
  sourceBytes: Buffer<ArrayBufferLike>,
  blockers: string[],
  checks: string[],
): Buffer<ArrayBufferLike> {
  const text = sourceBytes.toString("utf8");
  if (asset.assetKind === "svg") {
    if (asset.transcode !== "svg_safe_normalized") blockers.push("asset_transcode_kind_mismatch");
    const lower = text.toLowerCase();
    if (lower.includes("<script") || /\son[a-z]+\s*=/.test(lower) || lower.includes("javascript:")) {
      blockers.push("asset_svg_executable_payload_rejected");
    }
    checks.push("asset_svg_safe_normalized");
    return Buffer.from(normalizeText(text), "utf8");
  }
  if (asset.assetKind === "json") {
    if (asset.transcode !== "json_stable_canonical") blockers.push("asset_transcode_kind_mismatch");
    try {
      checks.push("asset_json_stable_canonical");
      return Buffer.from(stableStringify(JSON.parse(text)), "utf8");
    } catch (error) {
      blockers.push(`asset_json_parse_failed:${messageFromError(error)}`);
      return Buffer.alloc(0);
    }
  }
  if (asset.assetKind === "text") {
    if (asset.transcode !== "text_utf8_normalized") blockers.push("asset_transcode_kind_mismatch");
    if (text.includes("\u0000")) blockers.push("asset_text_contains_null_byte");
    checks.push("asset_text_utf8_normalized");
    return Buffer.from(normalizeText(text), "utf8");
  }
  if (asset.assetKind === "binary") {
    if (asset.transcode !== "binary_passthrough_review") blockers.push("asset_transcode_kind_mismatch");
    checks.push("asset_binary_passthrough_review_only");
    return sourceBytes;
  }
  blockers.push("asset_kind_unsupported");
  return Buffer.alloc(0);
}

function normalizeText(text: string): string {
  return text.replace(/\r\n/g, "\n").replace(/\r/g, "\n").split("\n").map((line) => line.trimEnd()).join("\n").trim() + "\n";
}

function stableStringify(value: unknown): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map((entry) => stableStringify(entry)).join(",")}]`;
  const record = value as Record<string, unknown>;
  return `{${Object.keys(record).sort().map((key) => `${JSON.stringify(key)}:${stableStringify(record[key])}`).join(",")}}`;
}

function hashStable(value: unknown): string {
  return sha256(Buffer.from(stableStringify(value), "utf8"));
}

function sha256(bytes: Buffer<ArrayBufferLike>): string {
  return `sha256:${createHash("sha256").update(bytes).digest("hex")}`;
}

function redactRepoPath(path: string, repoRoot: string): string {
  return path.replace(resolve(repoRoot), "<repo>");
}

function messageFromError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

async function readJson(path: string): Promise<Phase17AssetImportFixture> {
  return parsePhase17AssetImportFixture(await readFile(path, "utf8"));
}

export async function runPhase17AssetImportTranscodeCli(args = process.argv.slice(2)): Promise<number> {
  let fixturePath = PHASE17_ASSET_IMPORT_FIXTURE_PATH;
  let outPath = "";
  let outDir = "";
  let pretty = false;
  for (let index = 0; index < args.length; index++) {
    const arg = args[index];
    if (arg === "--fixture") fixturePath = args[++index] ?? "";
    else if (arg === "--out") outPath = args[++index] ?? "";
    else if (arg === "--out-dir") outDir = args[++index] ?? "";
    else if (arg === "--pretty") pretty = true;
    else throw new Error(`unknown_arg:${arg}`);
  }
  if (!fixturePath) {
    throw new Error("usage: npm run creator:asset-import -- --fixture <fixture.json> [--out report.json] [--out-dir staging] [--pretty]");
  }

  const fixture = await readJson(fixturePath);
  const report = await evaluatePhase17AssetImportFixture(fixture, { fixturePath, outDir: outDir || undefined });
  const text = JSON.stringify(report, null, pretty ? 2 : 0);
  if (outPath) {
    await mkdir(dirname(outPath), { recursive: true });
    await writeFile(outPath, `${text}\n`, "utf8");
  } else {
    process.stdout.write(`${text}\n`);
  }
  if (report.status !== "passed") {
    process.stderr.write(`Phase 17 creator asset import ${report.status}: ${report.blockers.join(", ")}\n`);
    return 1;
  }
  return 0;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  runPhase17AssetImportTranscodeCli().then((code) => {
    process.exitCode = code;
  }).catch((error) => {
    process.stderr.write(`Phase 17 creator asset import failed: ${messageFromError(error)}\n`);
    process.exitCode = 1;
  });
}
