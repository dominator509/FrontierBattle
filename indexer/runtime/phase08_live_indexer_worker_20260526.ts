import {
  Phase08ChainEventListener,
  type ChainEventSink,
  type ChainEventSource,
  type EventCursor,
} from "../world-indexer/phase08_chain_event_listener_20260521";

export interface Phase08LiveIndexerCursorReader {
  getCursor(): Promise<EventCursor | undefined>;
}

export interface Phase08LiveIndexerHeadReader {
  getCurrentHeadBlock(): Promise<number>;
}

export interface Phase08LiveIndexerWorkerOptions {
  chainId: number;
  deploymentStartBlock: number;
  confirmationDepth: number;
  batchSize?: number;
  pollIntervalMs?: number;
  source: ChainEventSource;
  sink: ChainEventSink;
  cursorReader: Phase08LiveIndexerCursorReader;
  headReader: Phase08LiveIndexerHeadReader;
}

export interface Phase08LiveIndexerTickResult {
  chainId: number;
  fromBlock: number;
  toBlock: number;
  finalizedHeadBlock: number;
  batchesProcessed: number;
  eventsIngested: number;
  skipped: boolean;
}

export class Phase08LiveIndexerWorker {
  private readonly batchSize: number;
  private readonly pollIntervalMs: number;
  private readonly listener: Phase08ChainEventListener;
  private timer: NodeJS.Timeout | undefined;
  private running = false;
  private stopped = false;

  constructor(private readonly options: Phase08LiveIndexerWorkerOptions) {
    assertPositiveInteger(options.chainId, "chainId");
    assertNonNegativeInteger(options.deploymentStartBlock, "deploymentStartBlock");
    assertNonNegativeInteger(options.confirmationDepth, "confirmationDepth");
    this.batchSize = options.batchSize ?? 500;
    this.pollIntervalMs = options.pollIntervalMs ?? 5_000;
    assertPositiveInteger(this.batchSize, "batchSize");
    assertPositiveInteger(this.pollIntervalMs, "pollIntervalMs");
    this.listener = new Phase08ChainEventListener(options.source, this.chainGuardedSink());
  }

  async tick(): Promise<Phase08LiveIndexerTickResult> {
    if (this.running) {
      const currentHeadBlock = await this.options.headReader.getCurrentHeadBlock();
      const finalizedHeadBlock = Math.max(0, currentHeadBlock - this.options.confirmationDepth);
      const fromBlock = await this.nextFromBlock();
      return {
        chainId: this.options.chainId,
        fromBlock,
        toBlock: Math.max(fromBlock - 1, 0),
        finalizedHeadBlock,
        batchesProcessed: 0,
        eventsIngested: 0,
        skipped: true,
      };
    }

    this.running = true;
    try {
      const currentHeadBlock = await this.options.headReader.getCurrentHeadBlock();
      const finalizedHeadBlock = Math.max(0, currentHeadBlock - this.options.confirmationDepth);
      const fromBlock = await this.nextFromBlock();
      if (finalizedHeadBlock < fromBlock) {
        return {
          chainId: this.options.chainId,
          fromBlock,
          toBlock: finalizedHeadBlock,
          finalizedHeadBlock,
          batchesProcessed: 0,
          eventsIngested: 0,
          skipped: true,
        };
      }

      let eventsIngested = 0;
      let batchesProcessed = 0;
      for (let batchStart = fromBlock; batchStart <= finalizedHeadBlock; batchStart += this.batchSize) {
        const batchEnd = Math.min(batchStart + this.batchSize - 1, finalizedHeadBlock);
        eventsIngested += await this.listener.ingestRange(batchStart, batchEnd);
        batchesProcessed += 1;
        if (batchEnd === finalizedHeadBlock) break;
      }

      return {
        chainId: this.options.chainId,
        fromBlock,
        toBlock: finalizedHeadBlock,
        finalizedHeadBlock,
        batchesProcessed,
        eventsIngested,
        skipped: false,
      };
    } finally {
      this.running = false;
    }
  }

  start(onError: (error: unknown) => void = console.error): void {
    if (this.timer || this.stopped) return;
    const run = async () => {
      if (this.stopped) return;
      try {
        await this.tick();
      } catch (error) {
        onError(error);
      } finally {
        if (!this.stopped) this.timer = setTimeout(run, this.pollIntervalMs);
      }
    };
    this.timer = setTimeout(run, 0);
  }

  stop(): void {
    this.stopped = true;
    if (this.timer) clearTimeout(this.timer);
    this.timer = undefined;
  }

  private async nextFromBlock(): Promise<number> {
    const cursor = await this.options.cursorReader.getCursor();
    if (!cursor) return this.options.deploymentStartBlock;
    if (cursor.chainId !== this.options.chainId) {
      throw new Error("Phase 08 live indexer cursor chainId mismatch");
    }
    return Math.max(this.options.deploymentStartBlock, cursor.lastProcessedBlock);
  }

  private chainGuardedSink(): ChainEventSink {
    return {
      acceptVerifiedEvent: async (event) => {
        if (event.chainId !== this.options.chainId) {
          throw new Error("Phase 08 live indexer event chainId mismatch");
        }
        await this.options.sink.acceptVerifiedEvent(event);
      },
    };
  }
}

function assertPositiveInteger(value: number, field: string): void {
  if (!Number.isInteger(value) || value <= 0) {
    throw new Error(`Phase 08 live indexer ${field} must be a positive integer`);
  }
}

function assertNonNegativeInteger(value: number, field: string): void {
  if (!Number.isInteger(value) || value < 0) {
    throw new Error(`Phase 08 live indexer ${field} must be a non-negative integer`);
  }
}
