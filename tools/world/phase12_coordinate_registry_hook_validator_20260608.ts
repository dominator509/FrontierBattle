import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

export const PHASE12_COORDINATE_REGISTRY_HOOK_FIXTURE_PATH =
  "content/world-fixtures/phase12_coordinate_registry_hook_fixture_20260608.json";

const SHA256_PATTERN = /^sha256:[a-f0-9]{64}$/;
const BYTES32_PATTERN = /^0x[a-f0-9]{64}$/;
const REQUIRED_TITLE_LOCATION_REVIEWS = [
  "validator_review",
  "indexer_mirror_confirmation",
  "on_chain_title_registry_setTitleLocation",
] as const;

export interface Phase12CoordinateBounds {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  minLayer: number;
  maxLayer: number;
}

export interface Phase12CoordinateRegistryHookFixture {
  schemaVersion: "phase12.coordinate_registry_hook_fixture.v1";
  fixtureId: string;
  authority: "LOCAL_COORDINATE_REGISTRY_HOOK_FIXTURE_NOT_CANONICAL";
  canonicalAuthority: false;
  activationAuthority: false;
  settlementAuthority: false;
  sourcePhase: "12";
  worldId: string;
  worldRecordId: string;
  registryPolicy: {
    requiresApprovedWorldRecord: boolean;
    requiresRegionBounds: boolean;
    requiresZoneBoundsInsideRegion: boolean;
    requiresChunkBoundsInsideZone: boolean;
    requiresContentAddressedManifestHash: boolean;
    requiresGovernanceApprovalReference: boolean;
    requiresValidatorReviewBeforeLocationSettlement: boolean;
    clientCanRegisterCanonRegion: boolean;
    clientCanActivateRegion: boolean;
    clientCanSettleLocation: boolean;
  };
  regions: Phase12CoordinateRegionRecord[];
  zones: Phase12CoordinateZoneRecord[];
  chunks: Phase12CoordinateChunkRecord[];
  titleLocationHandoffs: Phase12TitleLocationHandoff[];
  expected: {
    regionCount: number;
    zoneCount: number;
    chunkCount: number;
    titleLocationHandoffCount: number;
    warnings: string[];
  };
}

export interface Phase12CoordinateRegionRecord {
  regionId: string;
  recordId: string;
  parentWorldRecordId: string;
  bounds: Phase12CoordinateBounds;
  manifestHash: string;
  assetManifestRef: string;
  status: "APPROVED" | "PAUSED" | "DEPRECATED";
  approvalProposalId: string;
}

export interface Phase12CoordinateZoneRecord {
  zoneId: string;
  recordId: string;
  parentRegionRecordId: string;
  bounds: Phase12CoordinateBounds;
  manifestHash: string;
  assetManifestRef: string;
  status: "APPROVED" | "PAUSED" | "DEPRECATED";
}

export interface Phase12CoordinateChunkRecord {
  chunkKey: string;
  zoneRecordId: string;
  coordinate: { chunkX: number; chunkY: number; layer: number };
  tileSpan: { width: number; height: number };
  contentHash: string;
  collisionHash: string;
  status: "LOCAL_READY" | "MISSING" | "BLOCKED";
}

export interface Phase12TitleLocationHandoff {
  handoffId: string;
  titleKind: string;
  titleId: string;
  targetLocationId: string;
  targetLocationType: "Region" | "Zone" | "Chunk";
  requiredReviews: string[];
  clientCanSettleLocation: false;
  settlementAuthority: false;
}

export interface Phase12CoordinateRegistryHookReport {
  schemaVersion: "phase12.coordinate_registry_hook_check.v1";
  authority: "non_canonical_phase12_coordinate_registry_hook_validator";
  canonicalAuthority: false;
  activationAuthority: false;
  settlementAuthority: false;
  status: "passed" | "blocked" | "failed";
  fixturePath?: string;
  fixtureId?: string;
  worldRecordId?: string;
  regionCount: number;
  zoneCount: number;
  chunkCount: number;
  titleLocationHandoffCount: number;
  coordinateRegistryHookHash?: string;
  blockers: string[];
  warnings: string[];
  checks: string[];
  reportHash: string;
}

export function parsePhase12CoordinateRegistryHookFixture(text: string): Phase12CoordinateRegistryHookFixture {
  const parsed = JSON.parse(text) as Phase12CoordinateRegistryHookFixture;
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("phase12_coordinate_registry_hook_fixture_json_not_object");
  }
  return parsed;
}

export function evaluatePhase12CoordinateRegistryHookFixture(
  fixture: Phase12CoordinateRegistryHookFixture,
  fixturePath = PHASE12_COORDINATE_REGISTRY_HOOK_FIXTURE_PATH,
): Phase12CoordinateRegistryHookReport {
  const blockers: string[] = [];
  const checks: string[] = [];
  const warnings = [
    "coordinate_registry_hook_is_local_not_deployed",
    "title_location_handoffs_require_validator_indexer_and_on_chain_review",
  ];
  const regions = Array.isArray(fixture.regions) ? fixture.regions : [];
  const zones = Array.isArray(fixture.zones) ? fixture.zones : [];
  const chunks = Array.isArray(fixture.chunks) ? fixture.chunks : [];
  const handoffs = Array.isArray(fixture.titleLocationHandoffs) ? fixture.titleLocationHandoffs : [];

  if (fixture.schemaVersion !== "phase12.coordinate_registry_hook_fixture.v1") blockers.push("fixture_schema_invalid");
  else checks.push("coordinate_registry_hook_schema_valid");
  if (fixture.authority !== "LOCAL_COORDINATE_REGISTRY_HOOK_FIXTURE_NOT_CANONICAL") blockers.push("fixture_authority_invalid");
  else checks.push("coordinate_registry_hook_fixture_not_canonical");
  if (fixture.canonicalAuthority !== false) blockers.push("fixture_claims_canonical_authority");
  else checks.push("coordinate_registry_hook_no_canon_authority");
  if (fixture.activationAuthority !== false) blockers.push("fixture_claims_activation_authority");
  else checks.push("coordinate_registry_hook_no_activation_authority");
  if (fixture.settlementAuthority !== false) blockers.push("fixture_claims_settlement_authority");
  else checks.push("coordinate_registry_hook_no_settlement_authority");
  if (fixture.sourcePhase !== "12") blockers.push("fixture_source_phase_invalid");
  if (!fixture.worldId?.trim()) blockers.push("world_id_missing");
  if (!BYTES32_PATTERN.test(fixture.worldRecordId ?? "")) blockers.push("world_record_id_invalid");

  const policy = fixture.registryPolicy;
  if (policy?.requiresApprovedWorldRecord !== true) blockers.push("policy_missing_approved_world_record");
  if (policy?.requiresRegionBounds !== true) blockers.push("policy_missing_region_bounds");
  if (policy?.requiresZoneBoundsInsideRegion !== true) blockers.push("policy_missing_zone_bounds_inside_region");
  if (policy?.requiresChunkBoundsInsideZone !== true) blockers.push("policy_missing_chunk_bounds_inside_zone");
  if (policy?.requiresContentAddressedManifestHash !== true) blockers.push("policy_missing_content_addressed_hashes");
  if (policy?.requiresGovernanceApprovalReference !== true) blockers.push("policy_missing_governance_approval_reference");
  if (policy?.requiresValidatorReviewBeforeLocationSettlement !== true) {
    blockers.push("policy_missing_location_settlement_review");
  }
  if (policy?.clientCanRegisterCanonRegion !== false) blockers.push("policy_allows_client_region_registration");
  if (policy?.clientCanActivateRegion !== false) blockers.push("policy_allows_client_region_activation");
  if (policy?.clientCanSettleLocation !== false) blockers.push("policy_allows_client_location_settlement");

  if (regions.length !== fixture.expected?.regionCount) blockers.push("expected_region_count_mismatch");
  if (zones.length !== fixture.expected?.zoneCount) blockers.push("expected_zone_count_mismatch");
  if (chunks.length !== fixture.expected?.chunkCount) blockers.push("expected_chunk_count_mismatch");
  if (handoffs.length !== fixture.expected?.titleLocationHandoffCount) {
    blockers.push("expected_title_location_handoff_count_mismatch");
  }
  for (const warning of fixture.expected?.warnings ?? []) {
    if (!warnings.includes(warning)) blockers.push(`expected_warning_missing:${warning}`);
  }

  const regionById = new Map(regions.map((record) => [record.recordId, record]));
  const zoneById = new Map(zones.map((record) => [record.recordId, record]));

  for (const region of regions) {
    const prefix = `region:${region.regionId || "missing_id"}`;
    if (!region.regionId?.trim()) blockers.push(`${prefix}:region_id_missing`);
    if (!BYTES32_PATTERN.test(region.recordId ?? "")) blockers.push(`${prefix}:record_id_invalid`);
    if (region.parentWorldRecordId !== fixture.worldRecordId) blockers.push(`${prefix}:parent_world_record_mismatch`);
    validateBounds(region.bounds, `${prefix}:bounds`, blockers);
    if (!SHA256_PATTERN.test(region.manifestHash ?? "")) blockers.push(`${prefix}:manifest_hash_invalid`);
    else if (region.manifestHash !== computePhase12CoordinateRegionManifestHash(region)) {
      blockers.push(`${prefix}:manifest_hash_mismatch`);
    }
    if (!region.assetManifestRef?.startsWith("cid://")) blockers.push(`${prefix}:asset_manifest_ref_not_content_addressed`);
    if (region.status !== "APPROVED") blockers.push(`${prefix}:status_not_approved`);
    if (!BYTES32_PATTERN.test(region.approvalProposalId ?? "")) blockers.push(`${prefix}:approval_proposal_id_invalid`);
  }

  for (const zone of zones) {
    const prefix = `zone:${zone.zoneId || "missing_id"}`;
    const parent = regionById.get(zone.parentRegionRecordId);
    if (!zone.zoneId?.trim()) blockers.push(`${prefix}:zone_id_missing`);
    if (!BYTES32_PATTERN.test(zone.recordId ?? "")) blockers.push(`${prefix}:record_id_invalid`);
    if (!parent) blockers.push(`${prefix}:parent_region_missing`);
    validateBounds(zone.bounds, `${prefix}:bounds`, blockers);
    if (parent && !boundsInside(zone.bounds, parent.bounds)) blockers.push(`${prefix}:bounds_outside_parent_region`);
    if (!SHA256_PATTERN.test(zone.manifestHash ?? "")) blockers.push(`${prefix}:manifest_hash_invalid`);
    else if (zone.manifestHash !== computePhase12CoordinateZoneManifestHash(zone)) {
      blockers.push(`${prefix}:manifest_hash_mismatch`);
    }
    if (!zone.assetManifestRef?.startsWith("cid://")) blockers.push(`${prefix}:asset_manifest_ref_not_content_addressed`);
    if (zone.status !== "APPROVED") blockers.push(`${prefix}:status_not_approved`);
  }

  const seenChunkKeys = new Set<string>();
  for (const chunk of chunks) {
    const prefix = `chunk:${chunk.chunkKey || "missing_key"}`;
    const zone = zoneById.get(chunk.zoneRecordId);
    if (!chunk.chunkKey?.trim()) blockers.push(`${prefix}:chunk_key_missing`);
    if (seenChunkKeys.has(chunk.chunkKey)) blockers.push(`${prefix}:duplicate_chunk_key`);
    seenChunkKeys.add(chunk.chunkKey);
    if (!zone) blockers.push(`${prefix}:zone_missing`);
    if (!Number.isInteger(chunk.coordinate?.chunkX)) blockers.push(`${prefix}:chunk_x_invalid`);
    if (!Number.isInteger(chunk.coordinate?.chunkY)) blockers.push(`${prefix}:chunk_y_invalid`);
    if (!Number.isInteger(chunk.coordinate?.layer)) blockers.push(`${prefix}:layer_invalid`);
    if (!Number.isInteger(chunk.tileSpan?.width) || chunk.tileSpan.width <= 0) blockers.push(`${prefix}:tile_width_invalid`);
    if (!Number.isInteger(chunk.tileSpan?.height) || chunk.tileSpan.height <= 0) blockers.push(`${prefix}:tile_height_invalid`);
    if (zone && !chunkInsideZone(chunk, zone.bounds)) blockers.push(`${prefix}:bounds_outside_zone`);
    if (!SHA256_PATTERN.test(chunk.contentHash ?? "")) blockers.push(`${prefix}:content_hash_invalid`);
    else if (chunk.contentHash !== computePhase12CoordinateChunkContentHash(chunk)) {
      blockers.push(`${prefix}:content_hash_mismatch`);
    }
    if (!SHA256_PATTERN.test(chunk.collisionHash ?? "")) blockers.push(`${prefix}:collision_hash_invalid`);
    else if (chunk.collisionHash !== computePhase12CoordinateChunkCollisionHash(chunk)) {
      blockers.push(`${prefix}:collision_hash_mismatch`);
    }
    if (chunk.status !== "LOCAL_READY") blockers.push(`${prefix}:status_not_local_ready`);
  }

  const knownLocationIds = new Set<string>([
    ...regions.map((region) => region.recordId),
    ...zones.map((zone) => zone.recordId),
    ...chunks.map((chunk) => chunkLocationId(chunk)),
  ]);
  const seenHandoffIds = new Set<string>();
  for (const handoff of handoffs) {
    const prefix = `title_location_handoff:${handoff.handoffId || "missing_id"}`;
    if (!handoff.handoffId?.trim()) blockers.push(`${prefix}:handoff_id_missing`);
    if (seenHandoffIds.has(handoff.handoffId)) blockers.push(`${prefix}:duplicate_handoff_id`);
    seenHandoffIds.add(handoff.handoffId);
    if (!handoff.titleKind?.trim()) blockers.push(`${prefix}:title_kind_missing`);
    if (!BYTES32_PATTERN.test(handoff.titleId ?? "")) blockers.push(`${prefix}:title_id_invalid`);
    if (!knownLocationIds.has(handoff.targetLocationId)) blockers.push(`${prefix}:target_location_not_registered`);
    if (!["Region", "Zone", "Chunk"].includes(handoff.targetLocationType)) blockers.push(`${prefix}:target_location_type_invalid`);
    for (const review of REQUIRED_TITLE_LOCATION_REVIEWS) {
      if (!handoff.requiredReviews?.includes(review)) blockers.push(`${prefix}:required_review_missing:${review}`);
    }
    if (handoff.clientCanSettleLocation !== false) blockers.push(`${prefix}:client_can_settle_location`);
    if (handoff.settlementAuthority !== false) blockers.push(`${prefix}:claims_settlement_authority`);
  }

  if (blockers.length === 0) {
    checks.push("coordinate_bounds_nested");
    checks.push("chunk_coordinates_inside_zones");
    checks.push("title_location_handoffs_review_bound");
  }

  return finalizePhase12CoordinateRegistryHookReport({
    schemaVersion: "phase12.coordinate_registry_hook_check.v1",
    authority: "non_canonical_phase12_coordinate_registry_hook_validator",
    canonicalAuthority: false,
    activationAuthority: false,
    settlementAuthority: false,
    status: blockers.length === 0 ? "passed" : "blocked",
    fixturePath,
    fixtureId: fixture.fixtureId,
    worldRecordId: fixture.worldRecordId,
    regionCount: regions.length,
    zoneCount: zones.length,
    chunkCount: chunks.length,
    titleLocationHandoffCount: handoffs.length,
    coordinateRegistryHookHash: stableHash({
      worldRecordId: fixture.worldRecordId,
      regions,
      zones,
      chunks,
      handoffs,
      warnings,
    }),
    blockers: Array.from(new Set(blockers)),
    warnings,
    checks,
  });
}

export function computePhase12CoordinateRegistryHookReportHash(
  report:
    | Phase12CoordinateRegistryHookReport
    | Omit<Phase12CoordinateRegistryHookReport, "reportHash">,
): string {
  const payload = { ...report } as Partial<Phase12CoordinateRegistryHookReport>;
  delete payload.reportHash;
  return stableHash(payload);
}

function finalizePhase12CoordinateRegistryHookReport(
  report: Omit<Phase12CoordinateRegistryHookReport, "reportHash">,
): Phase12CoordinateRegistryHookReport {
  return {
    ...report,
    reportHash: computePhase12CoordinateRegistryHookReportHash(report),
  };
}

export async function runPhase12CoordinateRegistryHookCli(
  argv = process.argv.slice(2),
  io: {
    readText?: (path: string) => Promise<string>;
    writeText?: (path: string, text: string) => Promise<void>;
    stdout?: (text: string) => void;
    stderr?: (text: string) => void;
  } = {},
): Promise<Phase12CoordinateRegistryHookReport> {
  const input = parseArgs(argv);
  const fixturePath = input.fixturePath ?? PHASE12_COORDINATE_REGISTRY_HOOK_FIXTURE_PATH;
  const readText = io.readText ?? ((path) => readFile(path, "utf8"));
  const writeText = io.writeText ?? ((path, text) => writeFile(path, text, "utf8"));
  const stdout = io.stdout ?? ((text) => process.stdout.write(text));
  const stderr = io.stderr ?? ((text) => process.stderr.write(text));
  try {
    const fixture = parsePhase12CoordinateRegistryHookFixture(await readText(fixturePath));
    const report = evaluatePhase12CoordinateRegistryHookFixture(fixture, fixturePath);
    const rendered = JSON.stringify(report, null, input.pretty ? 2 : 0);
    if (input.outPath) await writeText(input.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    if (report.status !== "passed") stderr(`Phase 12 coordinate registry hook ${report.status}: ${report.blockers.join(", ")}\n`);
    return report;
  } catch (error) {
    const report = finalizePhase12CoordinateRegistryHookReport({
      schemaVersion: "phase12.coordinate_registry_hook_check.v1",
      authority: "non_canonical_phase12_coordinate_registry_hook_validator",
      canonicalAuthority: false,
      activationAuthority: false,
      settlementAuthority: false,
      status: "failed",
      fixturePath,
      regionCount: 0,
      zoneCount: 0,
      chunkCount: 0,
      titleLocationHandoffCount: 0,
      blockers: [`phase12_coordinate_registry_hook_failed:${messageFromError(error)}`],
      warnings: [],
      checks: [],
    });
    const rendered = JSON.stringify(report, null, input.pretty ? 2 : 0);
    if (input.outPath) await writeText(input.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    stderr(`Phase 12 coordinate registry hook failed: ${messageFromError(error)}\n`);
    return report;
  }
}

function validateBounds(bounds: Phase12CoordinateBounds, prefix: string, blockers: string[]): void {
  if (!Number.isInteger(bounds?.minX) || !Number.isInteger(bounds?.maxX) || bounds.minX > bounds.maxX) {
    blockers.push(`${prefix}:x_invalid`);
  }
  if (!Number.isInteger(bounds?.minY) || !Number.isInteger(bounds?.maxY) || bounds.minY > bounds.maxY) {
    blockers.push(`${prefix}:y_invalid`);
  }
  if (!Number.isInteger(bounds?.minLayer) || !Number.isInteger(bounds?.maxLayer) || bounds.minLayer > bounds.maxLayer) {
    blockers.push(`${prefix}:layer_invalid`);
  }
}

function boundsInside(child: Phase12CoordinateBounds, parent: Phase12CoordinateBounds): boolean {
  return (
    child.minX >= parent.minX &&
    child.maxX <= parent.maxX &&
    child.minY >= parent.minY &&
    child.maxY <= parent.maxY &&
    child.minLayer >= parent.minLayer &&
    child.maxLayer <= parent.maxLayer
  );
}

function chunkInsideZone(chunk: Phase12CoordinateChunkRecord, zoneBounds: Phase12CoordinateBounds): boolean {
  const minX = chunk.coordinate.chunkX * chunk.tileSpan.width;
  const maxX = minX + chunk.tileSpan.width - 1;
  const minY = chunk.coordinate.chunkY * chunk.tileSpan.height;
  const maxY = minY + chunk.tileSpan.height - 1;
  return boundsInside(
    {
      minX,
      maxX,
      minY,
      maxY,
      minLayer: chunk.coordinate.layer,
      maxLayer: chunk.coordinate.layer,
    },
    zoneBounds,
  );
}

function chunkLocationId(chunk: Phase12CoordinateChunkRecord): string {
  return `0x${createHash("sha256").update(chunk.chunkKey).digest("hex")}`;
}

function parseArgs(argv: string[]): { fixturePath?: string; outPath?: string; pretty: boolean } {
  const input: { fixturePath?: string; outPath?: string; pretty: boolean } = { pretty: false };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--fixture") input.fixturePath = requireValue(argv, ++index, arg);
    else if (arg === "--out") input.outPath = requireValue(argv, ++index, arg);
    else if (arg === "--pretty") input.pretty = true;
    else if (arg === "--help" || arg === "-h") {
      throw new Error("usage: npm run world:coordinate-registry-hook -- [--fixture fixture.json] [--out report.json] [--pretty]");
    } else {
      throw new Error(`unknown_arg:${arg}`);
    }
  }
  return input;
}

function stableHash(value: unknown): string {
  return `sha256:${createHash("sha256").update(JSON.stringify(stableJson(value))).digest("hex")}`;
}

export function computePhase12CoordinateChunkContentHash(chunk: Phase12CoordinateChunkRecord): string {
  return stableHash(buildUnsignedChunkHashPayload(chunk, "content"));
}

export function computePhase12CoordinateChunkCollisionHash(chunk: Phase12CoordinateChunkRecord): string {
  return stableHash(buildUnsignedChunkHashPayload(chunk, "collision"));
}

export function computePhase12CoordinateRegionManifestHash(region: Phase12CoordinateRegionRecord): string {
  const { manifestHash: _manifestHash, ...unsignedRegion } = region;
  return stableHash({
    schemaVersion: "phase12.coordinate_region_manifest_hash.v1",
    recordType: "Region",
    region: unsignedRegion,
  });
}

export function computePhase12CoordinateZoneManifestHash(zone: Phase12CoordinateZoneRecord): string {
  const { manifestHash: _manifestHash, ...unsignedZone } = zone;
  return stableHash({
    schemaVersion: "phase12.coordinate_zone_manifest_hash.v1",
    recordType: "Zone",
    zone: unsignedZone,
  });
}

function buildUnsignedChunkHashPayload(chunk: Phase12CoordinateChunkRecord, hashKind: "content" | "collision"): unknown {
  const { contentHash: _contentHash, collisionHash: _collisionHash, ...unsignedChunk } = chunk;
  return { ...unsignedChunk, hashKind };
}

function stableJson(value: unknown): unknown {
  if (Array.isArray(value)) return value.map((item) => stableJson(item));
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>)
        .sort(([left], [right]) => left.localeCompare(right))
        .map(([key, nested]) => [key, stableJson(nested)]),
    );
  }
  return value;
}

function requireValue(argv: string[], index: number, flag: string): string {
  const value = argv[index];
  if (!value) throw new Error(`missing_value:${flag}`);
  return value;
}

function messageFromError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  runPhase12CoordinateRegistryHookCli().then((report) => {
    process.exitCode = report.status === "passed" ? 0 : 1;
  });
}
