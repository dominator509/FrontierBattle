import { Phase08ClientSyncApi, type Phase08ClientSyncRequest, type Phase08ClientSyncResponse } from "./phase08_client_sync_api_20260521";
import { Phase08FileVerifiedRecordStore } from "../persistence/phase08_file_verified_record_store_20260523";
import { Phase08InMemoryVerifiedRecordStore } from "../persistence/phase08_verified_record_store_20260523";
import { Phase08FixtureChainEventSource } from "../rpc/phase08_fixture_chain_event_source_20260523";
import { Phase08ChainEventListener, type ChainEventEnvelope } from "../world-indexer/phase08_chain_event_listener_20260521";

export class Phase08IndexerSyncHarness {
  readonly source: Phase08FixtureChainEventSource;
  readonly store: Phase08InMemoryVerifiedRecordStore;
  readonly listener: Phase08ChainEventListener;
  readonly api: Phase08ClientSyncApi;

  constructor(events: ChainEventEnvelope[]) {
    this.source = new Phase08FixtureChainEventSource(events);
    this.store = new Phase08InMemoryVerifiedRecordStore();
    this.listener = new Phase08ChainEventListener(this.source, this.store);
    this.api = new Phase08ClientSyncApi(this.store);
  }

  ingestRange(fromBlock: number, toBlock: number): Promise<number> {
    return this.listener.ingestRange(fromBlock, toBlock);
  }

  getSync(request: Phase08ClientSyncRequest): Phase08ClientSyncResponse {
    return this.api.getSync(request);
  }

  isCanonicalAuthority(): false {
    return false;
  }
}

export class Phase08FileBackedIndexerSyncHarness {
  readonly source: Phase08FixtureChainEventSource;
  readonly store: Phase08FileVerifiedRecordStore;
  readonly listener: Phase08ChainEventListener;
  readonly api: Phase08ClientSyncApi;

  constructor(events: ChainEventEnvelope[], storePath: string) {
    this.source = new Phase08FixtureChainEventSource(events);
    this.store = new Phase08FileVerifiedRecordStore(storePath);
    this.listener = new Phase08ChainEventListener(this.source, this.store);
    this.api = new Phase08ClientSyncApi(this.store);
  }

  ingestRange(fromBlock: number, toBlock: number): Promise<number> {
    return this.listener.ingestRange(fromBlock, toBlock);
  }

  getSync(request: Phase08ClientSyncRequest): Phase08ClientSyncResponse {
    return this.api.getSync(request);
  }

  isCanonicalAuthority(): false {
    return false;
  }
}
