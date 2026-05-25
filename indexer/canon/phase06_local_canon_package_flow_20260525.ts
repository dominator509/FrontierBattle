import { createHash } from "node:crypto";
import { copyFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, isAbsolute, relative, resolve } from "node:path";
import { Phase08IndexerSyncHarness } from "../api/phase08_indexer_sync_harness_20260523";
import {
  PHASE08_VERIFIED_CANON_SYNC_PATH,
  Phase08VerifiedCanonSyncEndpoint,
} from "../api/phase08_verified_canon_sync_endpoint_20260524";
import type { ChainEventEnvelope } from "../world-indexer/phase08_chain_event_listener_20260521";

const NON_CANONICAL_AUTHORITY = "non_canonical_phase06_local_canon_package_flow";

export interface Phase06CanonManifest {
  manifest_id: string;
  schema_version: string;
  ruleset_version: string;
  canon_status: string;
  package_path: string;
  package_sha256: string;
}

export interface Phase06LocalCanonPackageFlowInput {
  repositoryRoot: string;
  manifestPath: string;
  contentAddressedStorePath: string;
  chainId?: number;
  blockNumber?: number;
  manifestOverride?: Record<string, unknown>;
}

export interface Phase06ContentAddressedPackageRecord {
  contentAddress: string;
  contentUri: string;
  storedPath: string;
  actualSha256: string;
}

export interface Phase06LocalCanonPackageSyncSummary {
  endpoint: typeof PHASE08_VERIFIED_CANON_SYNC_PATH;
  endpointAuthority: "non_canonical_indexer_api";
  statusCode?: number;
  changedRecordCount: number;
  recordManifestHash?: string;
  recordContentUri?: string;
  cacheCanonicalAuthority: false;
}

export interface Phase06LocalCanonPackageClientVerification {
  expectedManifestHash?: string;
  actualManifestHash?: string;
  loadedPackageId?: string;
  loadedFromContentAddressedStore: boolean;
  verified: boolean;
  canonicalAuthority: false;
}

export interface Phase06LocalCanonPackageFlowResult {
  schemaVersion: "phase06.local_canon_package_flow.v1";
  authority: typeof NON_CANONICAL_AUTHORITY;
  status: "ready_for_local_client_sync" | "blocked";
  checks: string[];
  blockers: string[];
  warnings: string[];
  manifestId?: string;
  canonStatus?: string;
  packageSha256?: string;
  contentAddress?: string;
  contentUri?: string;
  sync: Phase06LocalCanonPackageSyncSummary;
  clientVerification: Phase06LocalCanonPackageClientVerification;
  settlementAuthority: false;
}

export class Phase06LocalContentAddressedPackageStore {
  private readonly storeRoot: string;

  constructor(storeRoot: string) {
    this.storeRoot = resolve(storeRoot);
  }

  putPackage(packagePath: string, expectedSha256: string): Phase06ContentAddressedPackageRecord {
    if (!/^[a-f0-9]{64}$/.test(expectedSha256)) {
      throw new Error("package_sha256_invalid");
    }
    if (!existsSync(packagePath)) {
      throw new Error("package_file_missing");
    }

    const actualSha256 = sha256File(packagePath);
    if (actualSha256 !== expectedSha256) {
      throw new Error("package_sha256_mismatch");
    }

    const storedPath = resolve(this.storeRoot, "sha256", `${actualSha256}.json`);
    mkdirSync(dirname(storedPath), { recursive: true });
    copyFileSync(packagePath, storedPath);
    return {
      contentAddress: `sha256:${actualSha256}`,
      contentUri: `local-cas://sha256/${actualSha256}`,
      storedPath,
      actualSha256,
    };
  }

  readPackageJson(contentUri: string): Record<string, unknown> {
    const hash = parseLocalCasUri(contentUri);
    const storedPath = resolve(this.storeRoot, "sha256", `${hash}.json`);
    return parseJsonObject(readFileSync(storedPath, "utf8"));
  }

  isCanonicalAuthority(): false {
    return false;
  }
}

export async function runPhase06LocalCanonPackageFlow(
  input: Phase06LocalCanonPackageFlowInput,
): Promise<Phase06LocalCanonPackageFlowResult> {
  const checks: string[] = [];
  const blockers: string[] = [];
  const warnings: string[] = [];
  const chainId = input.chainId ?? 84532;
  const blockNumber = input.blockNumber ?? 606;
  const sync: Phase06LocalCanonPackageSyncSummary = {
    endpoint: PHASE08_VERIFIED_CANON_SYNC_PATH,
    endpointAuthority: "non_canonical_indexer_api",
    changedRecordCount: 0,
    cacheCanonicalAuthority: false,
  };
  const clientVerification: Phase06LocalCanonPackageClientVerification = {
    loadedFromContentAddressedStore: false,
    verified: false,
    canonicalAuthority: false,
  };

  let manifest: Phase06CanonManifest | undefined;
  let contentRecord: Phase06ContentAddressedPackageRecord | undefined;

  try {
    const repositoryRoot = resolve(input.repositoryRoot);
    const manifestPath = resolveInsideRoot(repositoryRoot, input.manifestPath);
    const manifestValue = input.manifestOverride ?? parseJsonObject(readFileSync(manifestPath, "utf8"));
    manifest = parsePhase06CanonManifest(manifestValue);
    checks.push("phase06_manifest_schema_fields_present");

    if (manifest.canon_status === "draft_local") {
      checks.push("phase06_manifest_declares_draft_local");
    } else {
      warnings.push(`phase06_manifest_status_not_draft_local:${manifest.canon_status}`);
    }

    const packagePath = resolveInsideRoot(repositoryRoot, manifest.package_path);
    const store = new Phase06LocalContentAddressedPackageStore(input.contentAddressedStorePath);
    contentRecord = store.putPackage(packagePath, manifest.package_sha256.toLowerCase());
    checks.push("phase06_package_hash_verified");
    checks.push("phase06_package_staged_in_content_addressed_store");

    const event = buildLocalCanonRegisteredEvent(manifest, contentRecord, chainId, blockNumber);
    const harness = new Phase08IndexerSyncHarness([event]);
    await harness.ingestRange(blockNumber, blockNumber);
    checks.push("phase08_indexer_ingested_local_canon_package_event");

    const endpoint = new Phase08VerifiedCanonSyncEndpoint(harness.api);
    const response = endpoint.handle({
      method: "POST",
      path: PHASE08_VERIFIED_CANON_SYNC_PATH,
      body: {
        clientVersion: "phase08-dev-client",
        schemaVersion: "phase08.sync.v1",
        localCanonVersion: "phase08-empty",
        chainId,
      },
    });
    sync.statusCode = response.statusCode;
    const syncResponse = "response" in response.body ? response.body.response : undefined;
    const changedRecords = syncResponse?.diff?.changedRecords ?? [];
    const record = changedRecords[0];
    sync.changedRecordCount = changedRecords.length;
    sync.recordManifestHash = record?.manifestHash;
    sync.recordContentUri = record?.contentUri;

    if (endpoint.isCanonicalAuthority() === false && harness.isCanonicalAuthority() === false) {
      checks.push("phase08_sync_endpoint_and_indexer_non_canonical");
    }

    const loadedPackage = store.readPackageJson(contentRecord.contentUri);
    const actualManifestHash = `sha256:${contentRecord.actualSha256}`;
    clientVerification.expectedManifestHash = record?.manifestHash;
    clientVerification.actualManifestHash = actualManifestHash;
    clientVerification.loadedPackageId = stringField(loadedPackage.package_id);
    clientVerification.loadedFromContentAddressedStore = true;
    clientVerification.verified = record?.manifestHash === actualManifestHash && record.contentUri === contentRecord.contentUri;
    if (clientVerification.verified) {
      checks.push("client_hash_verification_matches_indexer_record");
    } else {
      blockers.push("client_hash_verification_failed");
    }
  } catch (error) {
    blockers.push(error instanceof Error ? error.message : "phase06_local_canon_package_flow_failed");
  }

  return {
    schemaVersion: "phase06.local_canon_package_flow.v1",
    authority: NON_CANONICAL_AUTHORITY,
    status: blockers.length === 0 ? "ready_for_local_client_sync" : "blocked",
    checks,
    blockers,
    warnings,
    manifestId: manifest?.manifest_id,
    canonStatus: manifest?.canon_status,
    packageSha256: manifest?.package_sha256,
    contentAddress: contentRecord?.contentAddress,
    contentUri: contentRecord?.contentUri,
    sync,
    clientVerification,
    settlementAuthority: false,
  };
}

export function isPhase06LocalCanonPackageFlowCanonicalAuthority(): false {
  return false;
}

function buildLocalCanonRegisteredEvent(
  manifest: Phase06CanonManifest,
  contentRecord: Phase06ContentAddressedPackageRecord,
  chainId: number,
  blockNumber: number,
): ChainEventEnvelope {
  return {
    chainId,
    blockNumber,
    transactionHash: "0x" + "6".repeat(64),
    logIndex: 0,
    contractAddress: "0x" + "1".repeat(40),
    kind: "CANON_REGISTERED",
    recordId: manifest.manifest_id,
    manifestHash: contentRecord.contentAddress,
    status: "ACTIVE",
    schemaVersion: manifest.schema_version,
    payload: {
      recordType: "CANON_PACKAGE",
      status: "ACTIVE",
      contentUri: contentRecord.contentUri,
      schemaVersion: manifest.schema_version,
      rulesetVersion: manifest.ruleset_version,
      canonStatus: manifest.canon_status,
    },
  };
}

function parsePhase06CanonManifest(value: Record<string, unknown>): Phase06CanonManifest {
  const manifest: Phase06CanonManifest = {
    manifest_id: requiredString(value.manifest_id, "manifest_id"),
    schema_version: requiredString(value.schema_version, "schema_version"),
    ruleset_version: requiredString(value.ruleset_version, "ruleset_version"),
    canon_status: requiredString(value.canon_status, "canon_status"),
    package_path: requiredString(value.package_path, "package_path"),
    package_sha256: requiredString(value.package_sha256, "package_sha256").toLowerCase(),
  };
  if (!/^[a-f0-9]{64}$/.test(manifest.package_sha256)) {
    throw new Error("package_sha256_invalid");
  }
  return manifest;
}

function resolveInsideRoot(repositoryRoot: string, relativePath: string): string {
  if (!relativePath || isAbsolute(relativePath)) {
    throw new Error("path_must_be_repository_relative");
  }
  if (relativePath.split(/[\\/]+/).includes("..")) {
    throw new Error("path_contains_parent_segment");
  }
  const resolved = resolve(repositoryRoot, relativePath);
  const rootRelative = relative(repositoryRoot, resolved);
  if (rootRelative.startsWith("..") || isAbsolute(rootRelative)) {
    throw new Error("path_outside_repository");
  }
  return resolved;
}

function parseLocalCasUri(contentUri: string): string {
  const prefix = "local-cas://sha256/";
  if (!contentUri.startsWith(prefix)) {
    throw new Error("unsupported_content_addressed_uri");
  }
  const hash = contentUri.slice(prefix.length);
  if (!/^[a-f0-9]{64}$/.test(hash)) {
    throw new Error("invalid_content_addressed_hash");
  }
  return hash;
}

function sha256File(path: string): string {
  return createHash("sha256").update(readFileSync(path)).digest("hex");
}

function parseJsonObject(jsonText: string): Record<string, unknown> {
  const parsed = JSON.parse(jsonText) as unknown;
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    throw new Error("json_must_be_object");
  }
  return parsed as Record<string, unknown>;
}

function requiredString(value: unknown, fieldName: string): string {
  if (typeof value !== "string" || value.trim() === "") {
    throw new Error(`missing_manifest_field:${fieldName}`);
  }
  return value;
}

function stringField(value: unknown): string | undefined {
  return typeof value === "string" && value.length > 0 ? value : undefined;
}
