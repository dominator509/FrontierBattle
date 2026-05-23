import type { ChainEventEnvelope, ChainEventSource } from "../world-indexer/phase08_chain_event_listener_20260521";

export class Phase08FixtureChainEventSource implements ChainEventSource {
  private readonly events: ChainEventEnvelope[];

  constructor(events: ChainEventEnvelope[]) {
    this.events = [...events].sort((left, right) => {
      if (left.blockNumber !== right.blockNumber) return left.blockNumber - right.blockNumber;
      return left.logIndex - right.logIndex;
    });
  }

  async readEvents(fromBlock: number, toBlock: number): Promise<ChainEventEnvelope[]> {
    return this.events.filter((event) => event.blockNumber >= fromBlock && event.blockNumber <= toBlock);
  }
}

export function buildPhase08DevCanonRegisteredEvent(overrides: Partial<ChainEventEnvelope> = {}): ChainEventEnvelope {
  return {
    chainId: 84532,
    blockNumber: 100,
    transactionHash: "0x" + "1".repeat(64),
    logIndex: 0,
    contractAddress: "0x" + "2".repeat(40),
    kind: "CANON_REGISTERED",
    recordId: "dev-region-record",
    manifestHash: "sha256:" + "a".repeat(64),
    status: "ACTIVE",
    schemaVersion: "phase08.sync.v1",
    payload: {
      recordType: "Region",
      contentUri: "cid://dev/region",
      rulesetVersion: "phase08-dev-rules",
    },
    ...overrides,
  };
}
