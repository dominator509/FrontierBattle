import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

export interface Phase14VisualAssetPackRecord {
  pack_id: string;
  status?: string;
  content_hash: string;
  content_uri?: string;
  mirrors?: string[];
  canonical_authority?: boolean;
  settlement_authority?: boolean;
}

export interface Phase14VisualAssetPackFetchReport {
  schemaVersion: "phase14.visual_asset_pack_fetch.v1";
  authority: "non_canonical_visual_asset_pack_fetch";
  canonicalAuthority: false;
  settlementAuthority: false;
  status: "ready_for_visual_review" | "blocked" | "failed";
  manifestPath?: string;
  localCasDirectory?: string;
  assetPackCount: number;
  fetchedPackCount: number;
  fetchedPacks: Phase14FetchedVisualAssetPack[];
  blockers: string[];
  warnings: string[];
  checks: string[];
  reportHash: string;
}

export interface Phase14FetchedVisualAssetPack {
  packId: string;
  expectedSha256: string;
  resolvedUri: string;
  sha256: string;
  byteLength: number;
  status?: string;
  canonicalAuthority: false;
  settlementAuthority: false;
}

interface Phase14VisualAssetPackFetchInput {
  manifestPath?: string;
  localCasDirectory?: string;
  outPath?: string;
  pretty: boolean;
}

interface Phase14FetchCandidateOptions {
  localCasDirectory?: string;
  fetchBytes?: (url: string) => Promise<Uint8Array>;
  readBytes?: (path: string) => Promise<Uint8Array>;
}

const SHA256_PATTERN = /^sha256:[a-f0-9]{64}$/;

export function computePhase14VisualAssetPackFetchReportHash(
  report: Phase14VisualAssetPackFetchReport | Omit<Phase14VisualAssetPackFetchReport, "reportHash">,
): string {
  const unsigned = { ...report } as Partial<Phase14VisualAssetPackFetchReport>;
  delete unsigned.reportHash;
  return hashText(stableStringify(unsigned));
}

export async function runPhase14VisualAssetPackFetchCli(
  argv = process.argv.slice(2),
  io: {
    readText?: (path: string) => Promise<string>;
    readBytes?: (path: string) => Promise<Uint8Array>;
    writeText?: (path: string, text: string) => Promise<void>;
    fetchBytes?: (url: string) => Promise<Uint8Array>;
    stdout?: (text: string) => void;
    stderr?: (text: string) => void;
  } = {},
): Promise<Phase14VisualAssetPackFetchReport> {
  const input = parseArgs(argv);
  const readText = io.readText ?? ((path) => readFile(path, "utf8"));
  const readBytes = io.readBytes ?? ((path) => readFile(path));
  const writeText = io.writeText ?? ((path, text) => writeFile(path, text, "utf8"));
  const stdout = io.stdout ?? ((text) => process.stdout.write(text));
  const stderr = io.stderr ?? ((text) => process.stderr.write(text));

  try {
    const preflightBlockers = preflight(input);
    if (preflightBlockers.length > 0) {
      const report = finalizeReport(baseReport(input, [], preflightBlockers, []));
      await renderReport(report, input, writeText, stdout);
      stderr(`Phase 14 visual asset pack fetch blocked: ${preflightBlockers.join(", ")}\n`);
      return report;
    }

    const manifest = JSON.parse(await readText(input.manifestPath!)) as Record<string, unknown>;
    const assetPacks = normalizeAssetPacks(manifest);
    const blockers: string[] = [];
    const checks = [
      "visual_asset_pack_manifest_loaded",
      "visual_asset_pack_fetch_non_canonical",
      "visual_asset_pack_hash_verification_required",
    ];
    if (assetPacks.length === 0) blockers.push("visual_asset_pack_manifest_missing_packs");
    if (manifestAllowsAuthority(manifest)) blockers.push("visual_asset_manifest_claims_authority");

    const fetchedPacks: Phase14FetchedVisualAssetPack[] = [];
    for (const pack of assetPacks) {
      const packBlockers = validatePackRecord(pack);
      blockers.push(...packBlockers.map((blocker) => `${pack.pack_id || "unknown"}:${blocker}`));
      if (packBlockers.length > 0) continue;
      try {
        fetchedPacks.push(
          await fetchPhase14VisualAssetPack(pack, {
            localCasDirectory: input.localCasDirectory,
            readBytes,
            fetchBytes: io.fetchBytes,
          }),
        );
      } catch (error) {
        blockers.push(`${pack.pack_id}:asset_pack_fetch_failed:${messageFromError(error)}`);
      }
    }

    if (fetchedPacks.length === assetPacks.length && assetPacks.length > 0) {
      checks.push("visual_asset_pack_all_packs_fetched");
      checks.push("visual_asset_pack_hashes_verified");
    }

    const report = baseReport(input, fetchedPacks, [...new Set(blockers)], checks);
    report.assetPackCount = assetPacks.length;
    report.fetchedPackCount = fetchedPacks.length;
    report.status = blockers.length === 0 ? "ready_for_visual_review" : "blocked";
    const finalizedReport = finalizeReport(report);
    await renderReport(finalizedReport, input, writeText, stdout);
    if (finalizedReport.status !== "ready_for_visual_review") {
      stderr(`Phase 14 visual asset pack fetch blocked: ${finalizedReport.blockers.join(", ")}\n`);
    }
    return finalizedReport;
  } catch (error) {
    const report = baseReport(input, [], [`visual_asset_pack_fetch_failed:${messageFromError(error)}`], []);
    report.status = "failed";
    const finalizedReport = finalizeReport(report);
    await renderReport(finalizedReport, input, writeText, stdout);
    stderr(`Phase 14 visual asset pack fetch failed: ${messageFromError(error)}\n`);
    return finalizedReport;
  }
}

export async function fetchPhase14VisualAssetPack(
  pack: Phase14VisualAssetPackRecord,
  options: Phase14FetchCandidateOptions,
): Promise<Phase14FetchedVisualAssetPack> {
  if (!SHA256_PATTERN.test(pack.content_hash)) throw new Error("invalid_content_hash");
  const candidates = candidateUris(pack);
  const failures: string[] = [];
  for (const uri of candidates) {
    try {
      const bytes = await readCandidateBytes(uri, options);
      const sha256 = hashBytes(bytes);
      if (sha256 !== pack.content_hash) {
        failures.push(`${uri}:sha256_mismatch`);
        continue;
      }
      return {
        packId: pack.pack_id,
        expectedSha256: pack.content_hash,
        resolvedUri: redactUri(uri),
        sha256,
        byteLength: bytes.byteLength,
        status: pack.status,
        canonicalAuthority: false,
        settlementAuthority: false,
      };
    } catch (error) {
      failures.push(`${uri}:${messageFromError(error)}`);
    }
  }
  throw new Error(failures.join("; "));
}

function preflight(input: Phase14VisualAssetPackFetchInput): string[] {
  const blockers: string[] = [];
  if (!input.manifestPath) blockers.push("manifest_path_missing");
  if (!input.localCasDirectory) blockers.push("local_cas_directory_missing");
  return blockers;
}

function baseReport(
  input: Phase14VisualAssetPackFetchInput,
  fetchedPacks: Phase14FetchedVisualAssetPack[],
  blockers: string[],
  checks: string[],
): Omit<Phase14VisualAssetPackFetchReport, "reportHash"> {
  return {
    schemaVersion: "phase14.visual_asset_pack_fetch.v1",
    authority: "non_canonical_visual_asset_pack_fetch",
    canonicalAuthority: false,
    settlementAuthority: false,
    status: blockers.length === 0 ? "ready_for_visual_review" : "blocked",
    manifestPath: input.manifestPath,
    localCasDirectory: input.localCasDirectory ? "<redacted-local-cas>" : undefined,
    assetPackCount: 0,
    fetchedPackCount: fetchedPacks.length,
    fetchedPacks,
    blockers,
    warnings: [
      "visual_asset_pack_fetch_is_local_rehearsal_only",
      "final_art_platform_review_and_production_storage_remain_external",
    ],
    checks,
  };
}

function finalizeReport(report: Omit<Phase14VisualAssetPackFetchReport, "reportHash">): Phase14VisualAssetPackFetchReport {
  return {
    ...report,
    reportHash: computePhase14VisualAssetPackFetchReportHash(report),
  };
}

function normalizeAssetPacks(manifest: Record<string, unknown>): Phase14VisualAssetPackRecord[] {
  const packs = manifest.asset_packs;
  if (!Array.isArray(packs)) return [];
  return packs.filter((pack): pack is Phase14VisualAssetPackRecord => Boolean(pack) && typeof pack === "object").map((pack) => {
    const record = pack as unknown as Record<string, unknown>;
    return {
      pack_id: String(record.pack_id ?? ""),
      status: typeof record.status === "string" ? record.status : undefined,
      content_hash: String(record.content_hash ?? ""),
      content_uri: typeof record.content_uri === "string" ? record.content_uri : undefined,
      mirrors: Array.isArray(record.mirrors) ? record.mirrors.filter((uri): uri is string => typeof uri === "string") : undefined,
      canonical_authority: record.canonical_authority === true,
      settlement_authority: record.settlement_authority === true,
    };
  });
}

function validatePackRecord(pack: Phase14VisualAssetPackRecord): string[] {
  const blockers: string[] = [];
  if (!pack.pack_id.trim()) blockers.push("pack_id_missing");
  if (!SHA256_PATTERN.test(pack.content_hash)) blockers.push("content_hash_invalid");
  if (pack.canonical_authority === true) blockers.push("asset_pack_claims_canonical_authority");
  if (pack.settlement_authority === true) blockers.push("asset_pack_claims_settlement_authority");
  return blockers;
}

function manifestAllowsAuthority(manifest: Record<string, unknown>): boolean {
  const boundary = manifest.authority_boundary;
  if (!boundary || typeof boundary !== "object" || Array.isArray(boundary)) return true;
  return (boundary as Record<string, unknown>).presentation_only !== true;
}

function candidateUris(pack: Phase14VisualAssetPackRecord): string[] {
  const localCasUri = `local-cas://sha256/${pack.content_hash.slice("sha256:".length)}`;
  return [pack.content_uri ?? localCasUri, ...(pack.mirrors ?? [])];
}

async function readCandidateBytes(uri: string, options: Phase14FetchCandidateOptions): Promise<Uint8Array> {
  if (uri.startsWith("local-cas://sha256/")) return readLocalCas(uri, options);
  if (uri.startsWith("file://")) return options.readBytes ? options.readBytes(pathFromFileUri(uri)) : readFile(pathFromFileUri(uri));
  if (uri.startsWith("http://") || uri.startsWith("https://")) return readHttpBytes(uri, options);
  throw new Error("unsupported_visual_asset_pack_uri");
}

async function readLocalCas(uri: string, options: Phase14FetchCandidateOptions): Promise<Uint8Array> {
  if (!options.localCasDirectory) throw new Error("local_cas_directory_required");
  const hash = uri.slice("local-cas://sha256/".length);
  if (!/^[a-f0-9]{64}$/.test(hash)) throw new Error("invalid_local_cas_hash");
  const readBytes = options.readBytes ?? ((path: string) => readFile(path));
  for (const path of [
    join(options.localCasDirectory, hash),
    join(options.localCasDirectory, `${hash}.bin`),
    join(options.localCasDirectory, `${hash}.json`),
    join(options.localCasDirectory, "sha256", hash),
    join(options.localCasDirectory, "sha256", `${hash}.bin`),
    join(options.localCasDirectory, "sha256", hash, "asset-pack.bin"),
  ]) {
    try {
      return await readBytes(path);
    } catch {
      // Continue across supported local CAS layouts.
    }
  }
  throw new Error("local_cas_asset_pack_not_found");
}

async function readHttpBytes(uri: string, options: Phase14FetchCandidateOptions): Promise<Uint8Array> {
  const fetchBytes = options.fetchBytes ?? defaultFetchBytes;
  return fetchBytes(uri);
}

async function defaultFetchBytes(url: string): Promise<Uint8Array> {
  const response = await fetch(url, { headers: { accept: "application/octet-stream, application/json" } });
  if (!response.ok) throw new Error(`http_${response.status}`);
  return new Uint8Array(await response.arrayBuffer());
}

function pathFromFileUri(uri: string): string {
  return fileURLToPath(uri);
}

function renderReport(
  report: Phase14VisualAssetPackFetchReport,
  input: Phase14VisualAssetPackFetchInput,
  writeText: (path: string, text: string) => Promise<void>,
  stdout: (text: string) => void,
): Promise<void> {
  const text = `${JSON.stringify(report, null, input.pretty ? 2 : 0)}\n`;
  return input.outPath ? writeText(input.outPath, text) : Promise.resolve(stdout(text));
}

function parseArgs(argv: string[]): Phase14VisualAssetPackFetchInput {
  const input: Phase14VisualAssetPackFetchInput = { pretty: false };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--manifest") input.manifestPath = requireValue(argv, ++index, arg);
    else if (arg === "--local-cas") input.localCasDirectory = requireValue(argv, ++index, arg);
    else if (arg === "--out") input.outPath = requireValue(argv, ++index, arg);
    else if (arg === "--pretty") input.pretty = true;
    else if (arg === "--help" || arg === "-h") {
      throw new Error(
        "usage: npm run visual:asset-pack-fetch -- --manifest <visual-manifest.json> --local-cas <dir> [--out report.json] [--pretty]",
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

function stableStringify(value: unknown): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(",")}]`;
  const obj = value as Record<string, unknown>;
  return `{${Object.keys(obj)
    .sort()
    .map((key) => `${JSON.stringify(key)}:${stableStringify(obj[key])}`)
    .join(",")}}`;
}

function hashBytes(bytes: Uint8Array): string {
  return `sha256:${createHash("sha256").update(bytes).digest("hex")}`;
}

function hashText(text: string): string {
  return `sha256:${createHash("sha256").update(text, "utf8").digest("hex")}`;
}

function redactUri(uri: string): string {
  return uri.replace(/([?&](?:apikey|api_key|key|token|password)=)[^&\s]+/gi, "$1<redacted>");
}

function messageFromError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  runPhase14VisualAssetPackFetchCli().then((report) => {
    if (report.status !== "ready_for_visual_review") process.exitCode = report.status === "blocked" ? 2 : 1;
  });
}
