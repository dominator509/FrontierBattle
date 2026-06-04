/**
 * phase08_chain_event_listener_20260521.ts
 * Phase 08 scaffold: chain event ingestion for the canonical universe sync system.
 *
 * This file is intentionally versioned and scaffold-level only. It does not connect to
 * a live RPC provider, does not require private keys, and does not make the indexer canonical.
 */

export type CanonEventKind =
  | "CANON_REGISTERED"
  | "CANON_STATUS_CHANGED"
  | "CANON_SUPERSEDED"
  | "DEFINITION_REGISTERED"
  | "TITLE_REGISTERED"
  | "TITLE_CREATED"
  | "TITLE_TRANSFERRED"
  | "TITLE_SETTLEMENT_TRANSFERRED"
  | "TITLE_RISK_STATUS_CHANGED"
  | "TITLE_LOCATION_UPDATED"
  | "SETTLEMENT_RECORDED"
  | "ECONOMY_BALANCE_CHANGED"
  | "GOVERNANCE_PROPOSAL_REGISTERED"
  | "GOVERNANCE_PROPOSAL_APPROVED"
  | "SCHEMA_VERSION_ACTIVATED"
  | "CLIENT_MIN_VERSION_CHANGED";

export interface ChainEventEnvelope {
  chainId: number;
  blockNumber: number;
  transactionHash: string;
  logIndex: number;
  contractAddress: string;
  kind: CanonEventKind;
  recordId: string;
  manifestHash?: string;
  status?: string;
  schemaVersion?: string;
  payload: Record<string, unknown>;
}

export interface EventCursor {
  chainId: number;
  lastFinalizedBlock: number;
  lastProcessedBlock: number;
  lastProcessedLogIndex: number;
}

export interface ChainEventSource {
  readEvents(fromBlock: number, toBlock: number): Promise<ChainEventEnvelope[]>;
}

export interface ChainEventSink {
  acceptVerifiedEvent(event: ChainEventEnvelope): Promise<void>;
}

export class Phase08ChainEventListener {
  private readonly source: ChainEventSource;
  private readonly sink: ChainEventSink;

  constructor(source: ChainEventSource, sink: ChainEventSink) {
    this.source = source;
    this.sink = sink;
  }

  async ingestRange(fromBlock: number, toBlock: number): Promise<number> {
    if (toBlock < fromBlock) {
      throw new Error("Invalid block range: toBlock must be >= fromBlock");
    }

    const events = await this.source.readEvents(fromBlock, toBlock);
    for (const event of events) {
      this.validateEnvelope(event);
      await this.sink.acceptVerifiedEvent(event);
    }
    return events.length;
  }

  private validateEnvelope(event: ChainEventEnvelope): void {
    if (!event.transactionHash || !event.transactionHash.startsWith("0x")) {
      throw new Error("Invalid event: transactionHash must be a 0x-prefixed value");
    }
    if (!event.recordId) {
      throw new Error("Invalid event: recordId is required");
    }
    if (event.blockNumber < 0 || event.logIndex < 0) {
      throw new Error("Invalid event: blockNumber/logIndex cannot be negative");
    }
  }
}
