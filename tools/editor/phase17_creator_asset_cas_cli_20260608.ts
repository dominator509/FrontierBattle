import { createHash } from "node:crypto";
import { copyFile, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import {
  evaluatePhase17AssetImportFixture,
  parsePhase17AssetImportFixture,
  PHASE17_ASSET_IMPORT_FIXTURE_PATH,
  type Phase17AssetImportReport,
} from "./phase17_asset_import_transcode_cli_20260608";

export interface Phase17CreatorAssetCasEntry {
  assetId: string;
  normalizedHash: string;
  sourceHash: string;
  casUri: string;
  casPath: string;
  fetchedHash: string;
  byteLength: number;
  checks: string[];
  blockers: string[];
}

export interface Phase17CreatorAssetCasReport {
  schemaVersion: "phase17.creator_asset_cas_upload.v1";
  authority: "non_canonical_creator_asset_local_cas_rehearsal";
  canonicalAuthority: false;
  settlementAuthority: false;
  activationAuthority: false;
  productionStorageAuthority: false;
  status: "passed" | "blocked" | "failed";
  fixturePath?: string;
  localCasDirectory?: string;
  sourceImportReportHash?: string;
  uploadedAssetCount: number;
  blockedAssetCount: number;
  entries: Phase17CreatorAssetCasEntry[];
  externalEvidenceRequired: string[];
  blockers: string[];
  warnings: string[];
  checks: string[];
  casManifestHash?: string;
}

interface Phase17CreatorAssetCasInput {
  fixturePath: string;
  localCasDirectory?: string;
  outPath?: string;
  pretty: boolean;
  keepStaging: boolean;
}

export async function runPhase17CreatorAssetCasCli(
  argv = process.argv.slice(2),
  io: {
    readText?: (path: string) => Promise<string>;
    writeText?: (path: string, text: string) => Promise<void>;
    stdout?: (text: string) => void;
    stderr?: (text: string) => void;
  } = {},
): Promise<Phase17CreatorAssetCasReport> {
  const input = parseArgs(argv);
  const readText = io.readText ?? ((path) => readFile(path, "utf8"));
  const writeText = io.writeText ?? ((path, text) => writeFile(path, text, "utf8"));
  const stdout = io.stdout ?? ((text) => process.stdout.write(text));
  const stderr = io.stderr ?? ((text) => process.stderr.write(text));

  try {
    if (!input.localCasDirectory) {
      const report = blockedReport(input, ["local_cas_directory_missing"]);
      await renderReport(report, input, writeText, stdout);
      stderr("Phase 17 creator asset CAS blocked: local_cas_directory_missing\n");
      return report;
    }

    const fixture = parsePhase17AssetImportFixture(await readText(input.fixturePath));
    const repoRoot = process.cwd();
    const casRoot = resolve(repoRoot, input.localCasDirectory);
    const stagingDir = join(input.localCasDirectory, ".phase17-asset-cas-staging");
    const importReport = await evaluatePhase17AssetImportFixture(fixture, {
      fixturePath: input.fixturePath,
      outDir: stagingDir,
      repoRoot,
    });
    const report = await buildPhase17CreatorAssetCasReport(input, importReport, casRoot, repoRoot, stagingDir);
    await renderReport(report, input, writeText, stdout);
    if (!input.keepStaging) await rm(resolve(repoRoot, stagingDir), { recursive: true, force: true });
    if (report.status !== "passed") {
      stderr(`Phase 17 creator asset CAS ${report.status}: ${report.blockers.join(", ")}\n`);
    }
    return report;
  } catch (error) {
    const report: Phase17CreatorAssetCasReport = {
      ...blockedReport(input, [`creator_asset_cas_failed:${messageFromError(error)}`]),
      status: "failed",
    };
    await renderReport(report, input, writeText, stdout);
    stderr(`Phase 17 creator asset CAS failed: ${messageFromError(error)}\n`);
    return report;
  }
}

export async function buildPhase17CreatorAssetCasReport(
  input: Phase17CreatorAssetCasInput,
  importReport: Phase17AssetImportReport,
  casRoot: string,
  repoRoot = process.cwd(),
  stagingDir: string,
): Promise<Phase17CreatorAssetCasReport> {
  const blockers: string[] = [];
  const checks = [
    "creator_asset_cas_preserves_non_canonical_boundary",
    "creator_asset_cas_manifest_hash_bound",
    "creator_asset_cas_production_upload_remains_external",
  ];
  if (importReport.status !== "passed") blockers.push("source_asset_import_report_not_passed");
  if (importReport.canonicalAuthority !== false) blockers.push("source_asset_import_claims_canonical_authority");
  if (importReport.settlementAuthority !== false) blockers.push("source_asset_import_claims_settlement_authority");
  if (importReport.activationAuthority !== false) blockers.push("source_asset_import_claims_activation_authority");

  const entries: Phase17CreatorAssetCasEntry[] = [];
  if (blockers.length === 0) {
    for (const asset of importReport.importedAssets) {
      const entryBlockers: string[] = [];
      const hashHex = stripSha256(asset.normalizedHash);
      const stagingPath = resolve(repoRoot, stagingDir, asset.outputFileName);
      const casPath = resolve(casRoot, "sha256", hashHex.slice(0, 2), hashHex);
      if (!casPath.startsWith(resolve(casRoot))) entryBlockers.push("cas_path_outside_local_cas");
      let fetchedHash = "sha256:" + "0".repeat(64);
      let byteLength = 0;
      try {
        if (entryBlockers.length === 0) {
          await mkdir(dirname(casPath), { recursive: true });
          await copyFile(stagingPath, casPath);
          const fetchedBytes = await readFile(casPath);
          byteLength = fetchedBytes.byteLength;
          fetchedHash = sha256(fetchedBytes);
          if (fetchedHash !== asset.normalizedHash) entryBlockers.push("cas_fetch_hash_mismatch");
        }
      } catch (error) {
        entryBlockers.push(`cas_upload_fetch_failed:${messageFromError(error)}`);
      }
      entries.push({
        assetId: asset.assetId,
        normalizedHash: asset.normalizedHash,
        sourceHash: asset.sourceHash,
        casUri: `local-cas://phase17/creator-assets/${hashHex}`,
        casPath: redactCasPath(casPath, casRoot),
        fetchedHash,
        byteLength,
        checks: entryBlockers.length === 0 ? ["creator_asset_cas_uploaded", "creator_asset_cas_fetch_hash_verified"] : [],
        blockers: entryBlockers,
      });
    }
  }

  for (const entry of entries) {
    blockers.push(...entry.blockers.map((blocker) => `${entry.assetId}:${blocker}`));
  }
  const blockedAssetCount = entries.filter((entry) => entry.blockers.length > 0).length;
  if (entries.length > 0 && blockedAssetCount === 0) checks.push("creator_asset_cas_upload_fetch_verified");

  const reportWithoutHash = {
    schemaVersion: "phase17.creator_asset_cas_upload.v1" as const,
    authority: "non_canonical_creator_asset_local_cas_rehearsal" as const,
    canonicalAuthority: false as const,
    settlementAuthority: false as const,
    activationAuthority: false as const,
    productionStorageAuthority: false as const,
    status: blockers.length === 0 ? ("passed" as const) : ("blocked" as const),
    fixturePath: input.fixturePath,
    localCasDirectory: "<redacted-local-cas>",
    sourceImportReportHash: importReport.importReportHash,
    uploadedAssetCount: entries.length - blockedAssetCount,
    blockedAssetCount,
    entries,
    externalEvidenceRequired: [
      "production_content_addressed_storage_gateway_required",
      "durable_storage_upload_required",
      "cdn_or_mirror_integrity_required",
      "moderation_legal_ip_review_required",
      "governance_activation_transaction_required",
      "on_chain_manifest_approval_required",
    ],
    blockers: [...new Set(blockers)],
    warnings: [
      "creator_asset_cas_is_local_rehearsal_not_production_storage",
      "creator_asset_cas_does_not_publish_marketplace_content",
      "creator_asset_cas_does_not_activate_canon",
    ],
    checks: [...new Set(checks)],
  };
  return {
    ...reportWithoutHash,
    casManifestHash: `sha256:${stableStringifyHash(reportWithoutHash)}`,
  };
}

function blockedReport(input: Phase17CreatorAssetCasInput, blockers: string[]): Phase17CreatorAssetCasReport {
  return {
    schemaVersion: "phase17.creator_asset_cas_upload.v1",
    authority: "non_canonical_creator_asset_local_cas_rehearsal",
    canonicalAuthority: false,
    settlementAuthority: false,
    activationAuthority: false,
    productionStorageAuthority: false,
    status: "blocked",
    fixturePath: input.fixturePath,
    localCasDirectory: input.localCasDirectory ? "<redacted-local-cas>" : undefined,
    uploadedAssetCount: 0,
    blockedAssetCount: 0,
    entries: [],
    externalEvidenceRequired: ["local_cas_directory_required_before_upload_rehearsal"],
    blockers,
    warnings: ["creator_asset_cas_is_local_rehearsal_not_production_storage"],
    checks: ["creator_asset_cas_preserves_non_canonical_boundary"],
  };
}

function parseArgs(argv: string[]): Phase17CreatorAssetCasInput {
  const input: Phase17CreatorAssetCasInput = {
    fixturePath: PHASE17_ASSET_IMPORT_FIXTURE_PATH,
    pretty: false,
    keepStaging: false,
  };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--fixture") input.fixturePath = requireValue(argv, ++index, arg);
    else if (arg === "--local-cas") input.localCasDirectory = requireValue(argv, ++index, arg);
    else if (arg === "--out") input.outPath = requireValue(argv, ++index, arg);
    else if (arg === "--pretty") input.pretty = true;
    else if (arg === "--keep-staging") input.keepStaging = true;
    else if (arg === "--help" || arg === "-h") {
      throw new Error(
        "usage: npm run creator:asset-cas -- --local-cas <local-cas-dir> [--fixture fixture.json] [--out report.json] [--pretty] [--keep-staging]",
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
  report: Phase17CreatorAssetCasReport,
  input: Phase17CreatorAssetCasInput,
  writeText: (path: string, text: string) => Promise<void>,
  stdout: (text: string) => void,
): Promise<void> {
  const text = `${JSON.stringify(report, null, input.pretty ? 2 : 0)}\n`;
  if (input.outPath) {
    await mkdir(dirname(input.outPath), { recursive: true });
    await writeText(input.outPath, text);
  } else {
    stdout(text);
  }
}

function stripSha256(value: string): string {
  if (!/^sha256:[a-f0-9]{64}$/.test(value)) throw new Error(`invalid_sha256:${value}`);
  return value.slice("sha256:".length);
}

function sha256(bytes: Buffer): string {
  return `sha256:${createHash("sha256").update(bytes).digest("hex")}`;
}

function stableStringifyHash(value: unknown): string {
  return createHash("sha256").update(stableStringify(value)).digest("hex");
}

function stableStringify(value: unknown): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map((entry) => stableStringify(entry)).join(",")}]`;
  const record = value as Record<string, unknown>;
  return `{${Object.keys(record).sort().map((key) => `${JSON.stringify(key)}:${stableStringify(record[key])}`).join(",")}}`;
}

function redactCasPath(path: string, casRoot: string): string {
  return path.replace(resolve(casRoot), "<local-cas>");
}

function messageFromError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  runPhase17CreatorAssetCasCli().then((report) => {
    if (report.status !== "passed") process.exitCode = 1;
  });
}
