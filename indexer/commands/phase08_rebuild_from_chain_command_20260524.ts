import {
  Phase08ChainEventListener,
  type ChainEventEnvelope,
  type ChainEventSink,
  type ChainEventSource,
  type EventCursor,
} from "../world-indexer/phase08_chain_event_listener_20260521";

export const PHASE08_REBUILD_FROM_CHAIN_DEFAULT_BATCH_SIZE = 500;

export interface Phase08RebuildCursorReader {
  getCursor(): EventCursor | undefined;
}

export interface Phase08RebuildFromChainOptions {
  chainId: number;
  fromBlock: number;
  toBlock: number;
  batchSize?: number;
  source: ChainEventSource;
  sink: ChainEventSink & Partial<Phase08RebuildCursorReader> & Partial<{ isCanonicalAuthority(): false }>;
}

export interface Phase08RebuildBatchSummary {
  fromBlock: number;
  toBlock: number;
  eventsIngested: number;
}

export interface Phase08RebuildFromChainResult {
  authority: "non_canonical_indexer_rebuild";
  chainId: number;
  fromBlock: number;
  toBlock: number;
  batchSize: number;
  batchesProcessed: number;
  eventsIngested: number;
  batchSummaries: Phase08RebuildBatchSummary[];
  finalCursor?: EventCursor;
  warnings: string[];
}

export class Phase08RebuildFromChainCommand {
  private readonly chainId: number;
  private readonly fromBlock: number;
  private readonly toBlock: number;
  private readonly batchSize: number;
  private readonly source: ChainEventSource;
  private readonly sink: ChainEventSink & Partial<Phase08RebuildCursorReader>;

  constructor(options: Phase08RebuildFromChainOptions) {
    assertPositiveInteger(options.chainId, "chainId");
    assertNonNegativeInteger(options.fromBlock, "fromBlock");
    assertNonNegativeInteger(options.toBlock, "toBlock");
    if (options.toBlock < options.fromBlock) {
      throw new Error("Invalid Phase 08 rebuild range: toBlock must be >= fromBlock");
    }

    const batchSize = options.batchSize ?? PHASE08_REBUILD_FROM_CHAIN_DEFAULT_BATCH_SIZE;
    assertPositiveInteger(batchSize, "batchSize");
    if (!options.source || typeof options.source.readEvents !== "function") {
      throw new Error("Invalid Phase 08 rebuild source: readEvents is required");
    }
    if (!options.sink || typeof options.sink.acceptVerifiedEvent !== "function") {
      throw new Error("Invalid Phase 08 rebuild sink: acceptVerifiedEvent is required");
    }
    if (typeof options.sink.isCanonicalAuthority === "function" && options.sink.isCanonicalAuthority() !== false) {
      throw new Error("Invalid Phase 08 rebuild sink: indexer rebuild sinks must be non-canonical");
    }

    this.chainId = options.chainId;
    this.fromBlock = options.fromBlock;
    this.toBlock = options.toBlock;
    this.batchSize = batchSize;
    this.source = options.source;
    this.sink = options.sink;
  }

  async run(): Promise<Phase08RebuildFromChainResult> {
    const listener = new Phase08ChainEventListener(this.source, this.chainGuardedSink());
    const batchSummaries: Phase08RebuildBatchSummary[] = [];
    let eventsIngested = 0;

    for (let batchStart = this.fromBlock; batchStart <= this.toBlock; batchStart += this.batchSize) {
      const batchEnd = Math.min(batchStart + this.batchSize - 1, this.toBlock);
      const batchEventCount = await listener.ingestRange(batchStart, batchEnd);
      batchSummaries.push({
        fromBlock: batchStart,
        toBlock: batchEnd,
        eventsIngested: batchEventCount,
      });
      eventsIngested += batchEventCount;
      if (batchEnd === this.toBlock) break;
    }

    const finalCursor = this.readFinalCursor();
    const warnings = this.buildWarnings(eventsIngested, finalCursor);
    return {
      authority: "non_canonical_indexer_rebuild",
      chainId: this.chainId,
      fromBlock: this.fromBlock,
      toBlock: this.toBlock,
      batchSize: this.batchSize,
      batchesProcessed: batchSummaries.length,
      eventsIngested,
      batchSummaries,
      finalCursor,
      warnings,
    };
  }

  isCanonicalAuthority(): false {
    return false;
  }

  private chainGuardedSink(): ChainEventSink {
    return {
      acceptVerifiedEvent: async (event: ChainEventEnvelope) => {
        if (event.chainId !== this.chainId) {
          throw new Error("Invalid Phase 08 rebuild event: chainId mismatch");
        }
        await this.sink.acceptVerifiedEvent(event);
      },
    };
  }

  private readFinalCursor(): EventCursor | undefined {
    if (typeof this.sink.getCursor !== "function") return undefined;
    return this.sink.getCursor();
  }

  private buildWarnings(eventsIngested: number, finalCursor: EventCursor | undefined): string[] {
    const warnings: string[] = [];
    if (typeof this.sink.getCursor !== "function") {
      warnings.push("rebuild_cursor_unavailable");
    }
    if (eventsIngested === 0) {
      warnings.push("rebuild_completed_without_events");
    }
    if (finalCursor && finalCursor.chainId !== this.chainId) {
      warnings.push("rebuild_cursor_chain_id_mismatch");
    }
    return warnings;
  }
}

function assertPositiveInteger(value: number, field: string): void {
  if (!Number.isInteger(value) || value <= 0) {
    throw new Error(`Invalid Phase 08 rebuild ${field}: must be a positive integer`);
  }
}

function assertNonNegativeInteger(value: number, field: string): void {
  if (!Number.isInteger(value) || value < 0) {
    throw new Error(`Invalid Phase 08 rebuild ${field}: must be a non-negative integer`);
  }
}
