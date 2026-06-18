import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import type { ChainEventEnvelope, ChainEventSink } from "./phase08_chain_event_listener_20260521";
import { Phase08ChainEventListener } from "./phase08_chain_event_listener_20260521";
import { Phase08FixtureChainEventSource } from "../rpc/phase08_fixture_chain_event_source_20260523";
import type {
  Phase08JsonRpcLog,
  Phase08JsonRpcLogDecodeContext,
} from "../rpc/phase08_json_rpc_chain_event_source_20260523";
import { decodePhase08CanonRecordRegisteredLog } from "../rpc/phase08_json_rpc_chain_event_source_20260523";
import { decodePhase13GovernanceRegistryLog } from "../governance-indexer/phase13_governance_event_indexer_20260521";

export const PHASE12_REGION_PROPOSAL_INDEXER_FIXTURE_PATH =
  "content/world-fixtures/phase12_region_proposal_indexer_fixture_20260608.json";

const BYTES32_PATTERN = /^0x[a-f0-9]{64}$/;
const SHA256_PATTERN = /^sha256:[a-f0-9]{64}$/;
const ADDRESS_PATTERN = /^0x[a-f0-9]{40}$/;

export type Phase12WorldRegionRecordType = "World" | "Region" | "Zone";
export type Phase12WorldRegionProposalStatus =
  | "SUBMITTED"
  | "PROPOSED"
  | "VALIDATED"
  | "REVIEW"
  | "VOTING"
  | "APPROVED"
  | "REJECTED"
  | "TIMELOCKED"
  | "ACTIVE"
  | "SUPERSEDED"
  | "UNKNOWN";

export interface Phase12IndexedWorldRegionRecord {
  recordId: string;
  recordType: Phase12WorldRegionRecordType;
  parentId?: string;
  manifestHash: string;
  contentUri?: string;
  schemaVersion?: string;
  rulesetVersion?: string;
  status: string;
  creator?: string;
  sourceBlockNumber: number;
  sourceLogIndex: number;
  sourceTransactionHash: string;
  canonicalAuthority: false;
  settlementAuthority: false;
}

export interface Phase12IndexedWorldRegionProposal {
  proposalId: string;
  proposalKind: "REGION_EXPANSION";
  targetRecordId?: string;
  manifestHash?: string;
  contentPackageHash?: string;
  proposer?: string;
  status: Phase12WorldRegionProposalStatus;
  sourceBlockNumber: number;
  sourceLogIndex: number;
  sourceTransactionHash: string;
  canonicalAuthority: false;
  activationAuthority: false;
  settlementAuthority: false;
}

export interface Phase12WorldRegionProposalIndexerDiff {
  schemaVersion: "phase12.world_region_proposal_indexer_diff.v1";
  authority: "non_canonical_world_region_proposal_indexer_mirror";
  chainId: number;
  fromVersion: string;
  toVersion: string;
  changedRegionRecords: Phase12IndexedWorldRegionRecord[];
  changedRegionProposals: Phase12IndexedWorldRegionProposal[];
  warnings: string[];
  canonicalAuthority: false;
  activationAuthority: false;
  settlementAuthority: false;
}

export interface Phase12RegionProposalIndexerFixture {
  schemaVersion: "phase12.world_region_proposal_indexer_fixture.v1";
  fixtureId: string;
  authority: "LOCAL_WORLD_REGION_PROPOSAL_INDEXER_FIXTURE_NOT_CANONICAL";
  canonicalAuthority: false;
  activationAuthority: false;
  settlementAuthority: false;
  fromVersion: string;
  events: ChainEventEnvelope[];
}

export class Phase12WorldRegionProposalEventStore implements ChainEventSink {
  private readonly regionRecords = new Map<string, Phase12IndexedWorldRegionRecord>();
  private readonly regionProposals = new Map<string, Phase12IndexedWorldRegionProposal>();
  private chainId = 0;
  private version = "phase12-world-region-empty";

  async acceptVerifiedEvent(event: ChainEventEnvelope): Promise<void> {
    if (event.kind === "CANON_REGISTERED") {
      this.acceptCanonRegistration(event);
    } else if (event.kind === "GOVERNANCE_PROPOSAL_REGISTERED" || event.kind === "GOVERNANCE_PROPOSAL_APPROVED") {
      this.acceptRegionProposal(event);
    }
    this.chainId = event.chainId;
    this.version = `phase12-world-region-${this.regionRecords.size}-${this.regionProposals.size}-${event.blockNumber}-${event.logIndex}`;
  }

  getRegionRecord(recordId: string): Phase12IndexedWorldRegionRecord | undefined {
    return this.regionRecords.get(normalizeBytes32(recordId));
  }

  getRegionProposal(proposalId: string): Phase12IndexedWorldRegionProposal | undefined {
    return this.regionProposals.get(normalizeBytes32(proposalId));
  }

  createDiff(fromVersion: string, chainId = this.chainId): Phase12WorldRegionProposalIndexerDiff {
    return {
      schemaVersion: "phase12.world_region_proposal_indexer_diff.v1",
      authority: "non_canonical_world_region_proposal_indexer_mirror",
      chainId,
      fromVersion,
      toVersion: this.version,
      changedRegionRecords: [...this.regionRecords.values()].sort((left, right) =>
        left.recordId.localeCompare(right.recordId),
      ),
      changedRegionProposals: [...this.regionProposals.values()].sort((left, right) =>
        left.proposalId.localeCompare(right.proposalId),
      ),
      warnings: [
        "world_region_proposal_indexer_is_rebuildable_not_canonical",
        "world_region_proposal_indexer_cannot_activate_regions_or_settle_locations",
      ],
      canonicalAuthority: false,
      activationAuthority: false,
      settlementAuthority: false,
    };
  }

  isCanonicalAuthority(): false {
    return false;
  }

  private acceptCanonRegistration(event: ChainEventEnvelope): void {
    const payload = event.payload;
    const recordType = readWorldRecordType(payload.recordType);
    if (!recordType) return;
    const record: Phase12IndexedWorldRegionRecord = {
      recordId: normalizeBytes32(event.recordId),
      recordType,
      parentId: readOptionalBytes32(payload.parentId),
      manifestHash: requireSha256(event.manifestHash, "manifestHash"),
      contentUri: typeof payload.contentUri === "string" ? payload.contentUri : undefined,
      schemaVersion: event.schemaVersion,
      rulesetVersion: typeof payload.rulesetVersion === "string" ? payload.rulesetVersion : undefined,
      status: typeof event.status === "string" ? event.status.toUpperCase() : "UNKNOWN",
      creator: typeof payload.creator === "string" ? normalizeAddress(payload.creator) : undefined,
      sourceBlockNumber: event.blockNumber,
      sourceLogIndex: event.logIndex,
      sourceTransactionHash: normalizeHex(event.transactionHash),
      canonicalAuthority: false,
      settlementAuthority: false,
    };
    this.regionRecords.set(record.recordId, record);
  }

  private acceptRegionProposal(event: ChainEventEnvelope): void {
    const payload = event.payload;
    if (payload.proposalKind !== "REGION_EXPANSION") return;
    const existing = this.regionProposals.get(normalizeBytes32(event.recordId));
    const proposal: Phase12IndexedWorldRegionProposal = {
      proposalId: normalizeBytes32(event.recordId),
      proposalKind: "REGION_EXPANSION",
      targetRecordId: readOptionalBytes32(payload.targetRecordId) ?? existing?.targetRecordId,
      manifestHash: event.manifestHash ?? existing?.manifestHash,
      contentPackageHash: readOptionalBytes32(payload.contentPackageHash) ?? existing?.contentPackageHash,
      proposer: typeof payload.proposer === "string" ? normalizeAddress(payload.proposer) : existing?.proposer,
      status: readProposalStatus(event.status ?? payload.nextStatus ?? payload.eventName),
      sourceBlockNumber: event.blockNumber,
      sourceLogIndex: event.logIndex,
      sourceTransactionHash: normalizeHex(event.transactionHash),
      canonicalAuthority: false,
      activationAuthority: false,
      settlementAuthority: false,
    };
    this.regionProposals.set(proposal.proposalId, proposal);
  }
}

export function decodePhase12WorldRegionOrProposalLog(
  log: Phase08JsonRpcLog,
  context: Phase08JsonRpcLogDecodeContext,
): ChainEventEnvelope | undefined {
  const canonEvent = decodePhase08CanonRecordRegisteredLog(log, context);
  if (canonEvent && readWorldRecordType(canonEvent.payload.recordType)) return canonEvent;
  const governanceEvent = decodePhase13GovernanceRegistryLog(log, context);
  if (governanceEvent?.payload.proposalKind === "REGION_EXPANSION") return governanceEvent;
  return undefined;
}

export function parsePhase12RegionProposalIndexerFixture(text: string): Phase12RegionProposalIndexerFixture {
  const parsed = JSON.parse(text) as Phase12RegionProposalIndexerFixture;
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("phase12_region_proposal_indexer_fixture_json_not_object");
  }
  return parsed;
}

export function computePhase12RegionProposalEventManifestHash(event: ChainEventEnvelope): string {
  const { manifestHash: _manifestHash, ...unsignedEvent } = event;
  return stableHash({
    schemaVersion: "phase12.region_proposal_event_manifest_hash.v1",
    event: unsignedEvent,
  });
}

export async function buildPhase12WorldRegionProposalIndexerDiffFromFixture(
  fixture: Phase12RegionProposalIndexerFixture,
): Promise<Phase12WorldRegionProposalIndexerDiff> {
  validateFixture(fixture);
  const store = new Phase12WorldRegionProposalEventStore();
  const listener = new Phase08ChainEventListener(new Phase08FixtureChainEventSource(fixture.events), store);
  const blocks = fixture.events.map((event) => event.blockNumber);
  await listener.ingestRange(Math.min(...blocks), Math.max(...blocks));
  return store.createDiff(fixture.fromVersion);
}

export async function runPhase12WorldRegionProposalIndexerCli(
  argv = process.argv.slice(2),
  io: {
    readText?: (path: string) => Promise<string>;
    writeText?: (path: string, text: string) => Promise<void>;
    stdout?: (text: string) => void;
    stderr?: (text: string) => void;
  } = {},
): Promise<Phase12WorldRegionProposalIndexerDiff> {
  const input = parseArgs(argv);
  const fixturePath = input.fixturePath ?? PHASE12_REGION_PROPOSAL_INDEXER_FIXTURE_PATH;
  const readText = io.readText ?? ((path) => readFile(path, "utf8"));
  const writeText = io.writeText ?? ((path, text) => writeFile(path, text, "utf8"));
  const stdout = io.stdout ?? ((text) => process.stdout.write(text));
  const fixture = parsePhase12RegionProposalIndexerFixture(await readText(fixturePath));
  const diff = await buildPhase12WorldRegionProposalIndexerDiffFromFixture(fixture);
  const rendered = JSON.stringify(diff, null, input.pretty ? 2 : 0);
  if (input.outPath) await writeText(input.outPath, `${rendered}\n`);
  else stdout(`${rendered}\n`);
  return diff;
}

export function isPhase12WorldRegionProposalIndexerCanonicalAuthority(): false {
  return false;
}

function validateFixture(fixture: Phase12RegionProposalIndexerFixture): void {
  if (fixture.schemaVersion !== "phase12.world_region_proposal_indexer_fixture.v1") {
    throw new Error("fixture_schema_invalid");
  }
  if (fixture.authority !== "LOCAL_WORLD_REGION_PROPOSAL_INDEXER_FIXTURE_NOT_CANONICAL") {
    throw new Error("fixture_authority_invalid");
  }
  if (fixture.canonicalAuthority !== false || fixture.activationAuthority !== false || fixture.settlementAuthority !== false) {
    throw new Error("fixture_claims_authority");
  }
  if (!Array.isArray(fixture.events) || fixture.events.length === 0) throw new Error("fixture_events_missing");
  for (const event of fixture.events) {
    if (!SHA256_PATTERN.test(event.manifestHash ?? "")) {
      throw new Error(`event_manifest_hash_invalid:${event.recordId ?? "missing_record_id"}`);
    }
    if (event.manifestHash !== computePhase12RegionProposalEventManifestHash(event)) {
      throw new Error(`event_manifest_hash_mismatch:${event.recordId ?? "missing_record_id"}`);
    }
  }
}

function readWorldRecordType(value: unknown): Phase12WorldRegionRecordType | undefined {
  if (value === "World" || value === "Region" || value === "Zone") return value;
  return undefined;
}

function readProposalStatus(value: unknown): Phase12WorldRegionProposalStatus {
  if (value === "ProposalSubmitted") return "SUBMITTED";
  if (typeof value !== "string") return "UNKNOWN";
  const upper = value.toUpperCase();
  if (
    upper === "SUBMITTED" ||
    upper === "PROPOSED" ||
    upper === "VALIDATED" ||
    upper === "REVIEW" ||
    upper === "VOTING" ||
    upper === "APPROVED" ||
    upper === "REJECTED" ||
    upper === "TIMELOCKED" ||
    upper === "ACTIVE" ||
    upper === "SUPERSEDED"
  ) {
    return upper;
  }
  return "UNKNOWN";
}

function parseArgs(argv: string[]): { fixturePath?: string; outPath?: string; pretty: boolean } {
  const input: { fixturePath?: string; outPath?: string; pretty: boolean } = { pretty: false };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--fixture") input.fixturePath = requireValue(argv, ++index, arg);
    else if (arg === "--out") input.outPath = requireValue(argv, ++index, arg);
    else if (arg === "--pretty") input.pretty = true;
    else if (arg === "--help" || arg === "-h") {
      throw new Error("usage: npm run world:region-proposal-index -- [--fixture fixture.json] [--out diff.json] [--pretty]");
    } else {
      throw new Error(`unknown_arg:${arg}`);
    }
  }
  return input;
}

function readOptionalBytes32(value: unknown): string | undefined {
  return typeof value === "string" ? normalizeBytes32(value) : undefined;
}

function normalizeBytes32(value: string): string {
  const normalized = normalizeHex(value).toLowerCase();
  if (!BYTES32_PATTERN.test(normalized)) throw new Error(`Invalid bytes32: ${value}`);
  return normalized;
}

function normalizeAddress(value: string): string {
  const normalized = normalizeHex(value).toLowerCase();
  if (!ADDRESS_PATTERN.test(normalized)) throw new Error(`Invalid address: ${value}`);
  return normalized;
}

function requireSha256(value: unknown, field: string): string {
  if (typeof value !== "string" || !SHA256_PATTERN.test(value)) throw new Error(`Invalid sha256 field: ${field}`);
  return value;
}

function normalizeHex(value: string): string {
  if (typeof value !== "string" || !value.startsWith("0x") || !/^[0-9a-fA-F]*$/.test(value.slice(2))) {
    throw new Error(`Invalid hex value: ${value}`);
  }
  return value.length % 2 === 0 ? value : `0x0${value.slice(2)}`;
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
        .map(([key, nested]) => [key, stableJson(nested)]),
    );
  }
  return value;
}

function requireValue(argv: string[], index: number, flag: string): string {
  const value = argv[index];
  if (!value || value.startsWith("--")) throw new Error(`missing_value:${flag}`);
  return value;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  runPhase12WorldRegionProposalIndexerCli().catch((error: unknown) => {
    process.stderr.write(`Phase 12 world region proposal indexer failed: ${error instanceof Error ? error.message : String(error)}\n`);
    process.exitCode = 1;
  });
}
