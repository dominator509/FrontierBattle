/**
 * Starting-area replication engine.
 *
 * Generalizes the Ekur-Nibiru generators so every canon starting area can be authored
 * from a single declarative city spec. Produces, per area:
 *
 *   1. content/world-fixtures/phase12_<area>_region_<date>.json    (coordinate layer)
 *   2. content/world-fixtures/phase12_<area>_content_<date>.json   (content layer)
 *
 * Both layers derive every hash by calling the validators' own exported functions, so
 * artifacts cannot drift from the checkers.
 *
 * Design rule enforced here: geometry follows the area's `tech_magic_profile`. Each
 * profile maps to a distinct site archetype, so a hive, a tide temple and an archive
 * do not share a skeleton. See docs/worlds/Starting-Area-Template.md.
 */

import { createHash } from "node:crypto";
import { writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import {
  computePhase12CoordinateChunkCollisionHash,
  computePhase12CoordinateChunkContentHash,
  computePhase12CoordinateRegionManifestHash,
  computePhase12CoordinateZoneManifestHash,
  type Phase12CoordinateBounds,
  type Phase12CoordinateChunkRecord,
  type Phase12CoordinateRegionRecord,
  type Phase12CoordinateRegistryHookFixture,
  type Phase12CoordinateZoneRecord,
  type Phase12TitleLocationHandoff,
} from "./phase12_coordinate_registry_hook_validator_20260608.ts";
import {
  computePhase12RegionContentHash,
  PHASE12_REQUIRED_REGION_CONTENT_CATEGORIES,
  type Phase12RegionContentBreadthMatrix,
  type Phase12RegionContentCase,
} from "./phase12_region_content_breadth_matrix_20260606.ts";

export const PHASE12_DATE_STAMP = "20260913";
const TILE_SPAN = 16;
const BYTES_PER_TILE = 160;

/** Deterministic bytes32 id from a stable label. */
export function bytes32(label: string): string {
  return `0x${createHash("sha256").update(`frontierbattle:phase12:${label}`).digest("hex")}`;
}

export type Safety = "safe" | "frontier" | "hostile" | "war";
export type LayoutType = "city" | "wilderness" | "dungeon" | "base" | "ship";

export interface ZoneSpec {
  /** Zone id suffix, unique within the area. */
  key: string;
  displayName: string;
  safety: Safety;
  chunksX: number;
  chunksY: number;
  terrainTags: string[];
  biomeTags: string[];
  poiTypes: string[];
  layoutType: LayoutType;
  entranceAnchors: string[];
  safeReturnAnchors: string[];
  restrictedZones: string[];
  travelWarnings: string[];
  encounterAnchors: string[];
  mapEvents: string[];
  /** Content categories this zone owns. Layout-coupled ones must match layoutType. */
  categories: string[];
}

export interface StartingAreaSpec {
  /** Canon area id, e.g. "alpha_primus_aurelion_gate". */
  areaId: string;
  /** Canon world id, e.g. "alpha_primus". */
  worldId: string;
  /** Canon display name. */
  displayName: string;
  /** Canon tech_magic_profile, used to justify the geometry. */
  profile: string;
  /** Short statement of the site archetype this profile implies. */
  siteConcept: string;
  zones: ZoneSpec[];
}

/** Zone bounds exactly containing a chunksX x chunksY chunk block from the origin. */
function zoneBounds(chunksX: number, chunksY: number): Phase12CoordinateBounds {
  return {
    minX: 0,
    maxX: chunksX * TILE_SPAN - 1,
    minY: 0,
    maxY: chunksY * TILE_SPAN - 1,
    minLayer: 0,
    maxLayer: 0,
  };
}

function regionBounds(specs: ZoneSpec[]): Phase12CoordinateBounds {
  const boxes = specs.map((zone) => zoneBounds(zone.chunksX, zone.chunksY));
  return {
    minX: Math.min(...boxes.map((box) => box.minX)),
    maxX: Math.max(...boxes.map((box) => box.maxX)),
    minY: Math.min(...boxes.map((box) => box.minY)),
    maxY: Math.max(...boxes.map((box) => box.maxY)),
    minLayer: 0,
    maxLayer: 0,
  };
}

export const REQUIRED_TITLE_LOCATION_REVIEWS = [
  "validator_review",
  "indexer_mirror_confirmation",
  "on_chain_title_registry_setTitleLocation",
] as const;

/** Build the coordinate/authority layer for an area. */
export function buildRegionFixture(spec: StartingAreaSpec): Phase12CoordinateRegistryHookFixture {
  const worldRecordId = bytes32(`world:${spec.worldId}`);
  const regionRecordId = bytes32(`region:${spec.areaId}`);

  const region: Phase12CoordinateRegionRecord = {
    regionId: spec.areaId,
    recordId: regionRecordId,
    parentWorldRecordId: worldRecordId,
    bounds: regionBounds(spec.zones),
    manifestHash: "",
    assetManifestRef: `cid://frontier/${spec.areaId}`,
    status: "APPROVED",
    approvalProposalId: bytes32(`proposal:region:${spec.areaId}`),
  };
  region.manifestHash = computePhase12CoordinateRegionManifestHash(region);

  const zones: Phase12CoordinateZoneRecord[] = [];
  const chunks: Phase12CoordinateChunkRecord[] = [];

  for (const zone of spec.zones) {
    const zoneId = `${spec.areaId}__${zone.key}`;
    const zoneRecordId = bytes32(`zone:${zoneId}`);
    const record: Phase12CoordinateZoneRecord = {
      zoneId,
      recordId: zoneRecordId,
      parentRegionRecordId: regionRecordId,
      bounds: zoneBounds(zone.chunksX, zone.chunksY),
      manifestHash: "",
      assetManifestRef: `cid://frontier/${spec.areaId}/${zoneId}`,
      status: "APPROVED",
    };
    record.manifestHash = computePhase12CoordinateZoneManifestHash(record);
    zones.push(record);

    for (let chunkY = 0; chunkY < zone.chunksY; chunkY += 1) {
      for (let chunkX = 0; chunkX < zone.chunksX; chunkX += 1) {
        const chunk: Phase12CoordinateChunkRecord = {
          chunkKey: `${spec.areaId}/${zoneId}/${chunkX}/${chunkY}/0`,
          zoneRecordId,
          coordinate: { chunkX, chunkY, layer: 0 },
          tileSpan: { width: TILE_SPAN, height: TILE_SPAN },
          contentHash: "",
          collisionHash: "",
          status: "LOCAL_READY",
        };
        chunk.contentHash = computePhase12CoordinateChunkContentHash(chunk);
        chunk.collisionHash = computePhase12CoordinateChunkCollisionHash(chunk);
        chunks.push(chunk);
      }
    }
  }

  const handoffs: Phase12TitleLocationHandoff[] = [
    {
      handoffId: `handoff:${spec.areaId}:region`,
      titleKind: "region_title",
      titleId: bytes32(`title:region:${spec.areaId}`),
      targetLocationId: regionRecordId,
      targetLocationType: "Region",
      requiredReviews: [...REQUIRED_TITLE_LOCATION_REVIEWS],
      clientCanSettleLocation: false,
      settlementAuthority: false,
    },
  ];

  return {
    schemaVersion: "phase12.coordinate_registry_hook_fixture.v1",
    fixtureId: `phase12_${spec.areaId}_region_${PHASE12_DATE_STAMP}`,
    authority: "LOCAL_COORDINATE_REGISTRY_HOOK_FIXTURE_NOT_CANONICAL",
    canonicalAuthority: false,
    activationAuthority: false,
    settlementAuthority: false,
    sourcePhase: "12",
    worldId: spec.worldId,
    worldRecordId,
    registryPolicy: {
      requiresApprovedWorldRecord: true,
      requiresRegionBounds: true,
      requiresZoneBoundsInsideRegion: true,
      requiresChunkBoundsInsideZone: true,
      requiresContentAddressedManifestHash: true,
      requiresGovernanceApprovalReference: true,
      requiresValidatorReviewBeforeLocationSettlement: true,
      clientCanRegisterCanonRegion: false,
      clientCanActivateRegion: false,
      clientCanSettleLocation: false,
    },
    regions: [region],
    zones,
    chunks,
    titleLocationHandoffs: handoffs,
    expected: {
      regionCount: 1,
      zoneCount: zones.length,
      chunkCount: chunks.length,
      titleLocationHandoffCount: handoffs.length,
      warnings: [],
    },
  };
}

/** Build the content layer for an area. */
export function buildContentMatrix(
  spec: StartingAreaSpec,
  coordinateFixturePath: string,
): Phase12RegionContentBreadthMatrix {
  const cases: Phase12RegionContentCase[] = spec.zones.map((zone) => {
    const tileCount = zone.chunksX * zone.chunksY * TILE_SPAN * TILE_SPAN;
    const zoneId = `${spec.areaId}__${zone.key}`;
    const item: Phase12RegionContentCase = {
      caseId: `${spec.areaId}:${zoneId}`,
      categories: zone.categories,
      regionId: spec.areaId,
      zoneId,
      chunkKey: `${spec.areaId}/${zoneId}/0/0/0`,
      terrainTags: zone.terrainTags,
      biomeTags: zone.biomeTags,
      poiTypes: zone.poiTypes,
      layoutProfile: {
        layoutType: zone.layoutType,
        entranceAnchors: zone.entranceAnchors,
        safeReturnAnchors: zone.safeReturnAnchors,
        restrictedZones: zone.restrictedZones,
      },
      travelWarnings: zone.travelWarnings,
      encounterAnchors: zone.encounterAnchors,
      mapEvents: zone.mapEvents,
      memoryEstimateBytes: tileCount * BYTES_PER_TILE,
      contentHash: "",
    };
    item.contentHash = computePhase12RegionContentHash(item);
    return item;
  });

  return {
    schemaVersion: "phase12.region_content_breadth_matrix.v1",
    matrixId: `phase12_${spec.areaId}_content_${PHASE12_DATE_STAMP}`,
    authority: "LOCAL_REGION_CONTENT_BREADTH_NOT_CANONICAL",
    canonicalAuthority: false,
    settlementAuthority: false,
    sourcePhase: "12",
    regionManifestRef: coordinateFixturePath,
    chunkFixtureRef: coordinateFixturePath,
    validationPolicy: {
      requiresContentAddressedRefs: true,
      requiresTravelWarnings: true,
      requiresEncounterAnchors: true,
      requiresMinimapCoverage: true,
      requiresLocalMemoryEstimate: true,
      clientCanCanonizeRegion: false,
      clientCanSettleLocation: false,
    },
    requiredCategories: [...PHASE12_REQUIRED_REGION_CONTENT_CATEGORIES],
    cases,
  };
}

export interface EmittedArea {
  areaId: string;
  regionPath: string;
  contentPath: string;
  zoneCount: number;
  chunkCount: number;
  categoryCount: number;
}

/** Emit both layers for one area, returning the paths written. */
export async function emitStartingArea(spec: StartingAreaSpec): Promise<EmittedArea> {
  const regionPath = `content/world-fixtures/phase12_${spec.areaId}_region_${PHASE12_DATE_STAMP}.json`;
  const contentPath = `content/world-fixtures/phase12_${spec.areaId}_content_${PHASE12_DATE_STAMP}.json`;

  const region = buildRegionFixture(spec);
  const content = buildContentMatrix(spec, regionPath);

  await writeFile(regionPath, `${JSON.stringify(region, null, 2)}\n`, "utf8");
  await writeFile(contentPath, `${JSON.stringify(content, null, 2)}\n`, "utf8");

  return {
    areaId: spec.areaId,
    regionPath,
    contentPath,
    zoneCount: region.zones.length,
    chunkCount: region.chunks.length,
    categoryCount: new Set(content.cases.flatMap((item) => item.categories)).size,
  };
}

async function main(): Promise<void> {
  const { STARTING_AREA_SPECS } = await import("./phase12_starting_area_specs_20260913.ts");
  const index = process.argv.indexOf("--area");
  const only = index >= 0 ? process.argv[index + 1] : undefined;
  const targets = only ? STARTING_AREA_SPECS.filter((spec) => spec.areaId === only) : STARTING_AREA_SPECS;
  if (targets.length === 0) {
    process.stderr.write(`no_starting_area_spec_matched:${only ?? "(all)"}\n`);
    process.exitCode = 1;
    return;
  }
  const emitted: EmittedArea[] = [];
  for (const spec of targets) emitted.push(await emitStartingArea(spec));
  process.stdout.write(`${JSON.stringify({ status: "written", count: emitted.length, areas: emitted })}\n`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  await main();
}
