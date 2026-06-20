import { createServer, type IncomingMessage, type Server, type ServerResponse } from "node:http";
import { pathToFileURL } from "node:url";
import { Pool, type QueryResultRow } from "pg";
import {
  Phase08ClientSyncApi,
  type Phase08DiffProvider,
} from "../api/phase08_client_sync_api_20260521";
import {
  PHASE08_VERIFIED_CANON_SYNC_PATH,
  Phase08VerifiedCanonSyncEndpoint,
  type Phase08VerifiedCanonSyncHttpRequest,
} from "../api/phase08_verified_canon_sync_endpoint_20260524";
import {
  PHASE09_GUI_MANIFEST_STATUS_PATH,
  Phase09GuiManifestStatusEndpoint,
  Phase09InMemoryGuiManifestStatusProvider,
  type Phase09GuiManifestMetadata,
  type Phase09GuiManifestStatusHttpRequest,
} from "../api/phase09_gui_manifest_status_endpoint_20260607";
import {
  PHASE21_ECONOMY_BALANCE_PATH,
  PHASE21_SETTLEMENT_SYNC_PATH,
  Phase21SettlementSyncEndpoint,
  type Phase21SettlementReadProvider,
  type Phase21SettlementSyncHttpRequest,
} from "../api/phase21_settlement_sync_endpoint_20260531";
import {
  PHASE21_TITLES_BY_OWNER_PATH,
  PHASE21_TITLE_GET_PATH,
  Phase21TitleSyncEndpoint,
  type Phase21TitleReadProvider,
  type Phase21TitleSyncHttpRequest,
} from "../api/phase21_title_sync_endpoint_20260604";
import {
  PHASE13_GOVERNANCE_PROPOSAL_PATH,
  PHASE13_GOVERNANCE_SYNC_PATH,
  PHASE13_GOVERNANCE_VOTES_PATH,
  Phase13GovernanceSyncEndpoint,
  type Phase13GovernanceReadProvider,
  type Phase13GovernanceSyncHttpRequest,
} from "../api/phase13_governance_sync_endpoint_20260608";
import {
  type ClientSyncDiff,
  type VerifiedCanonRecord,
} from "../cache/phase08_verified_universe_cache_20260521";
import {
  PHASE08_INDEXER_HEALTH_PATH,
  Phase08IndexerHealthEndpoint,
  type Phase08IndexerHealthHttpRequest,
  type Phase08IndexerHealthProvider,
} from "../observability/phase08_indexer_health_endpoint_20260524";
import { evaluatePhase08IndexerHealth } from "../observability/phase08_indexer_health_monitor_20260523";
import { Phase08NodePostgresTransactionRunner } from "../persistence/phase08_node_postgres_transaction_runner_20260524";
import { Phase08PostgresMigrationExecutor } from "../persistence/phase08_postgres_migration_executor_20260524";
import { Phase08PostgresVerifiedRecordWriter } from "../persistence/phase08_postgres_verified_record_writer_20260524";
import { Phase21SettlementPostgresMigrationExecutor } from "../persistence/phase21_settlement_postgres_migration_executor_20260531";
import { Phase21PostgresSettlementWriter } from "../persistence/phase21_postgres_settlement_writer_20260531";
import { Phase21PostgresTitleWriter } from "../persistence/phase21_postgres_title_writer_20260604";
import { Phase13PostgresGovernanceWriter } from "../persistence/phase13_postgres_governance_writer_20260608";
import { Phase08RetryingTransactionRunner } from "../persistence/phase08_retrying_transaction_runner_20260524";
import {
  PHASE08_INDEXER_RUNTIME_ENV_KEYS,
  evaluatePhase08IndexerRuntimeConfig,
  type Phase08IndexerRuntimeConfig,
} from "./phase08_indexer_runtime_config_20260524";
import {
  FetchJsonRpcTransport,
  Phase08JsonRpcChainEventSource,
} from "../rpc/phase08_json_rpc_chain_event_source_20260523";
import {
  evaluatePhase21ManifestTrustBundle,
  parsePhase21ManifestTrustBundle,
  PHASE21_MANIFEST_TRUST_BUNDLE_PATH,
} from "../../tools/manifest-trust/phase21_manifest_trust_bundle_20260606";
import type {
  Phase21IndexedEconomyBalance,
  Phase21IndexedSettlementRecord,
  Phase21SettlementIndexerDiff,
} from "../settlement/phase21_settlement_event_indexer_20260531";
import {
  decodePhase21SettlementRegistryLog,
  ECONOMY_BALANCE_CHANGED_TOPIC0,
  Phase21SettlementEventStore,
  SETTLEMENT_RECORDED_TOPIC0,
} from "../settlement/phase21_settlement_event_indexer_20260531";
import {
  decodePhase21TitleRegistryLog,
  Phase21TitleEventStore,
  Phase21TitleRegistryStateReader,
  TITLE_CREATED_TOPIC0,
  TITLE_LOCATION_UPDATED_TOPIC0,
  TITLE_RISK_STATUS_CHANGED_TOPIC0,
  TITLE_SETTLEMENT_TRANSFERRED_TOPIC0,
  TITLE_TRANSFERRED_TOPIC0,
  type Phase21IndexedTitleEventKind,
  type Phase21IndexedTitleRecord,
} from "../title/phase21_title_event_indexer_20260604";
import {
  decodePhase13GovernanceRegistryLog,
  GOVERNANCE_PROPOSAL_CREATED_TOPIC0,
  GOVERNANCE_PROPOSAL_STATUS_CHANGED_TOPIC0,
  GOVERNANCE_PROPOSAL_VOTE_CAST_TOPIC0,
  PHASE13_PROPOSAL_ACTIVATION_READINESS_RECORDED_TOPIC0,
  PHASE13_PROPOSAL_ACTIVATED_TOPIC0,
  PHASE13_PROPOSAL_APPEAL_EVIDENCE_RECORDED_TOPIC0,
  PHASE13_PROPOSAL_CONSENSUS_TALLY_RECORDED_TOPIC0,
  PHASE13_PROPOSAL_CONSENSUS_VOTER_EVIDENCE_RECORDED_TOPIC0,
  PHASE13_PROPOSAL_REVIEW_ATTESTED_TOPIC0,
  PHASE13_PROPOSAL_STATUS_CHANGED_TOPIC0,
  PHASE13_PROPOSAL_SUBMITTED_TOPIC0,
  PHASE13_PROPOSAL_SUPERSEDED_TOPIC0,
  PHASE13_PROPOSAL_TIMELOCK_SCHEDULED_TOPIC0,
  Phase13GovernanceEventStore,
  type GovernanceEventName,
  type Phase13GovernanceIndexerDiff,
  type Phase13IndexedGovernanceProposal,
  type Phase13IndexedGovernanceProposalStatus,
  type Phase13IndexedGovernanceVote,
} from "../governance-indexer/phase13_governance_event_indexer_20260521";
import { Phase08LiveIndexerWorker } from "./phase08_live_indexer_worker_20260526";
import type { ChainEventEnvelope, ChainEventSink, EventCursor } from "../world-indexer/phase08_chain_event_listener_20260521";

const JSON_LIMIT_BYTES = 1_000_000;
const PHASE08_MIGRATION_SQL_PATH = new URL(
  "../persistence/migrations/20260524_phase08_verified_indexer_postgres.sql",
  import.meta.url,
);
const PHASE21_SETTLEMENT_MIGRATION_SQL_PATH = new URL(
  "../persistence/migrations/20260531_phase21_settlement_indexer_postgres.sql",
  import.meta.url,
);

export interface Phase08IndexerHttpServerOptions {
  env: Record<string, string | undefined>;
  pool?: Pool;
  now?: () => Date;
}

export interface Phase08IndexerHttpServerHandle {
  server: Server;
  pool: Pool;
  port: number;
  close(): Promise<void>;
}

interface Phase08PostgresSnapshot {
  records: VerifiedCanonRecordWithSource[];
  cursor?: EventCursor;
}

interface VerifiedCanonRecordWithSource extends VerifiedCanonRecord {
  sourceBlockNumber: number;
  sourceLogIndex: number;
  sourceTransactionHash: string;
}

export async function startPhase08IndexerHttpServer(
  options: Phase08IndexerHttpServerOptions,
): Promise<Phase08IndexerHttpServerHandle> {
  const runtime = evaluatePhase08IndexerRuntimeConfig(options.env);
  if (runtime.status !== "ready_for_dry_run" || !runtime.config) {
    throw new Error(`Phase 08 indexer runtime config blocked: ${runtime.blockers.join(", ")}`);
  }

  const pool = options.pool ?? new Pool({ connectionString: options.env[PHASE08_INDEXER_RUNTIME_ENV_KEYS.databaseUrl] });
  await runMigrations(pool);

  const readModel = new Phase08PostgresReadModel(pool, runtime.config);
  const settlementReadModel = new Phase21PostgresSettlementReadModel(pool, runtime.config.chainId);
  const titleReadModel = new Phase21PostgresTitleReadModel(pool, runtime.config.chainId);
  const governanceReadModel = new Phase13PostgresGovernanceReadModel(pool, runtime.config.chainId);
  await readModel.refresh();
  await settlementReadModel.refresh();
  await titleReadModel.refresh();
  await governanceReadModel.refresh();
  const transactionRunner = new Phase08RetryingTransactionRunner(new Phase08NodePostgresTransactionRunner(pool));
  const eventSource = new Phase08JsonRpcChainEventSource({
    rpcUrl: options.env[PHASE08_INDEXER_RUNTIME_ENV_KEYS.rpcUrl],
    chainId: runtime.config.chainId,
    contractAddresses: runtime.config.contractAddresses,
  });
  const settlementEventSource = new Phase08JsonRpcChainEventSource({
    rpcUrl: options.env[PHASE08_INDEXER_RUNTIME_ENV_KEYS.rpcUrl],
    chainId: runtime.config.chainId,
    contractAddresses: settlementRegistryAddresses(options.env, runtime.config.contractAddresses),
    topic0: [SETTLEMENT_RECORDED_TOPIC0, ECONOMY_BALANCE_CHANGED_TOPIC0],
    decodeLog: decodePhase21SettlementRegistryLog,
  });
  const titleEventSource = new Phase08JsonRpcChainEventSource({
    rpcUrl: options.env[PHASE08_INDEXER_RUNTIME_ENV_KEYS.rpcUrl],
    chainId: runtime.config.chainId,
    contractAddresses: titleRegistryAddresses(options.env, runtime.config.contractAddresses),
    topic0: [
      TITLE_CREATED_TOPIC0,
      TITLE_TRANSFERRED_TOPIC0,
      TITLE_SETTLEMENT_TRANSFERRED_TOPIC0,
      TITLE_RISK_STATUS_CHANGED_TOPIC0,
      TITLE_LOCATION_UPDATED_TOPIC0,
    ],
    decodeLog: decodePhase21TitleRegistryLog,
  });
  const governanceEventSource = new Phase08JsonRpcChainEventSource({
    rpcUrl: options.env[PHASE08_INDEXER_RUNTIME_ENV_KEYS.rpcUrl],
    chainId: runtime.config.chainId,
    contractAddresses: governanceRegistryAddresses(options.env, runtime.config.contractAddresses),
    topic0: [
      GOVERNANCE_PROPOSAL_CREATED_TOPIC0,
      GOVERNANCE_PROPOSAL_VOTE_CAST_TOPIC0,
      GOVERNANCE_PROPOSAL_STATUS_CHANGED_TOPIC0,
      PHASE13_PROPOSAL_SUBMITTED_TOPIC0,
      PHASE13_PROPOSAL_STATUS_CHANGED_TOPIC0,
      PHASE13_PROPOSAL_TIMELOCK_SCHEDULED_TOPIC0,
      PHASE13_PROPOSAL_ACTIVATED_TOPIC0,
      PHASE13_PROPOSAL_SUPERSEDED_TOPIC0,
      PHASE13_PROPOSAL_APPEAL_EVIDENCE_RECORDED_TOPIC0,
      PHASE13_PROPOSAL_REVIEW_ATTESTED_TOPIC0,
      PHASE13_PROPOSAL_CONSENSUS_TALLY_RECORDED_TOPIC0,
      PHASE13_PROPOSAL_CONSENSUS_VOTER_EVIDENCE_RECORDED_TOPIC0,
      PHASE13_PROPOSAL_ACTIVATION_READINESS_RECORDED_TOPIC0,
    ],
    decodeLog: decodePhase13GovernanceRegistryLog,
  });
  const eventWriter = new Phase08PostgresVerifiedRecordWriter(transactionRunner, {
    finalizedBlockLag: runtime.config.confirmationDepth,
    clock: options.now,
  });
  const settlementEventWriter = new Phase21LiveSettlementPostgresSink(
    new Phase21PostgresSettlementWriter(transactionRunner),
    runtime.config.chainId,
  );
  const titleEventWriter = new Phase21LiveTitlePostgresSink(
    new Phase21PostgresTitleWriter(transactionRunner),
    new Phase21TitleRegistryStateReader(options.env[PHASE08_INDEXER_RUNTIME_ENV_KEYS.rpcUrl] ?? ""),
    runtime.config.chainId,
  );
  const governanceEventWriter = new Phase13LiveGovernancePostgresSink(
    new Phase13PostgresGovernanceWriter(transactionRunner),
    runtime.config.chainId,
  );
  const liveIndexer = new Phase08LiveIndexerWorker({
    chainId: runtime.config.chainId,
    deploymentStartBlock: runtime.config.deploymentStartBlock,
    confirmationDepth: runtime.config.confirmationDepth,
    batchSize: optionalPositiveInteger(options.env.PHASE08_INDEXER_BATCH_SIZE, 500),
    pollIntervalMs: optionalPositiveInteger(options.env.PHASE08_INDEXER_POLL_INTERVAL_MS, 5_000),
    source: eventSource,
    sink: eventWriter,
    cursorReader: readModel,
    headReader: new Phase08RpcHeadReader(options.env[PHASE08_INDEXER_RUNTIME_ENV_KEYS.rpcUrl] ?? ""),
  });
  const liveSettlementIndexer = new Phase08LiveIndexerWorker({
    chainId: runtime.config.chainId,
    deploymentStartBlock: runtime.config.deploymentStartBlock,
    confirmationDepth: runtime.config.confirmationDepth,
    batchSize: optionalPositiveInteger(options.env.PHASE21_SETTLEMENT_INDEXER_BATCH_SIZE, 500),
    pollIntervalMs: optionalPositiveInteger(options.env.PHASE21_SETTLEMENT_INDEXER_POLL_INTERVAL_MS, 5_000),
    source: settlementEventSource,
    sink: settlementEventWriter,
    cursorReader: settlementReadModel,
    headReader: new Phase08RpcHeadReader(options.env[PHASE08_INDEXER_RUNTIME_ENV_KEYS.rpcUrl] ?? ""),
  });
  const liveTitleIndexer = new Phase08LiveIndexerWorker({
    chainId: runtime.config.chainId,
    deploymentStartBlock: runtime.config.deploymentStartBlock,
    confirmationDepth: runtime.config.confirmationDepth,
    batchSize: optionalPositiveInteger(options.env.PHASE21_TITLE_INDEXER_BATCH_SIZE, 500),
    pollIntervalMs: optionalPositiveInteger(options.env.PHASE21_TITLE_INDEXER_POLL_INTERVAL_MS, 5_000),
    source: titleEventSource,
    sink: titleEventWriter,
    cursorReader: titleReadModel,
    headReader: new Phase08RpcHeadReader(options.env[PHASE08_INDEXER_RUNTIME_ENV_KEYS.rpcUrl] ?? ""),
  });
  const liveGovernanceIndexer = new Phase08LiveIndexerWorker({
    chainId: runtime.config.chainId,
    deploymentStartBlock: runtime.config.deploymentStartBlock,
    confirmationDepth: runtime.config.confirmationDepth,
    batchSize: optionalPositiveInteger(options.env.PHASE13_GOVERNANCE_INDEXER_BATCH_SIZE, 500),
    pollIntervalMs: optionalPositiveInteger(options.env.PHASE13_GOVERNANCE_INDEXER_POLL_INTERVAL_MS, 5_000),
    source: governanceEventSource,
    sink: governanceEventWriter,
    cursorReader: governanceReadModel,
    headReader: new Phase08RpcHeadReader(options.env[PHASE08_INDEXER_RUNTIME_ENV_KEYS.rpcUrl] ?? ""),
  });

  const syncEndpoint = new Phase08VerifiedCanonSyncEndpoint(new Phase08ClientSyncApi(readModel));
  const guiManifestStatusEndpoint = new Phase09GuiManifestStatusEndpoint(await buildPhase09GuiManifestStatusProvider());
  const settlementEndpoint = new Phase21SettlementSyncEndpoint(settlementReadModel);
  const titleEndpoint = new Phase21TitleSyncEndpoint(titleReadModel);
  const governanceEndpoint = new Phase13GovernanceSyncEndpoint(governanceReadModel);
  const healthEndpoint = new Phase08IndexerHealthEndpoint(
    new Phase08LiveHealthProvider(readModel, runtime.config, options.env),
    () => options.now?.().getTime() ?? Date.now(),
  );

  const server = createServer(async (request, response) => {
    try {
      const path = parsePath(request);
      if (path === PHASE08_VERIFIED_CANON_SYNC_PATH) {
        const body = await readJsonBody(request);
        await readModel.refresh();
        const result = await syncEndpoint.handle({
          method: request.method ?? "GET",
          path,
          body,
        } satisfies Phase08VerifiedCanonSyncHttpRequest);
        writeJson(response, result.statusCode, result.headers, result.body);
        return;
      }

      if (path === PHASE09_GUI_MANIFEST_STATUS_PATH) {
        const body = await readJsonBody(request);
        const result = await guiManifestStatusEndpoint.handle({
          method: request.method ?? "GET",
          path,
          body,
        } satisfies Phase09GuiManifestStatusHttpRequest);
        writeJson(response, result.statusCode, result.headers, result.body);
        return;
      }

      if (path === PHASE21_SETTLEMENT_SYNC_PATH || path === PHASE21_ECONOMY_BALANCE_PATH) {
        const body = await readJsonBody(request);
        await settlementReadModel.refresh();
        const result = settlementEndpoint.handle({
          method: request.method ?? "GET",
          path,
          body,
        } satisfies Phase21SettlementSyncHttpRequest);
        writeJson(response, result.statusCode, result.headers, result.body);
        return;
      }

      if (path === PHASE21_TITLE_GET_PATH || path === PHASE21_TITLES_BY_OWNER_PATH) {
        const body = await readJsonBody(request);
        await titleReadModel.refresh();
        const result = titleEndpoint.handle({
          method: request.method ?? "GET",
          path,
          body,
        } satisfies Phase21TitleSyncHttpRequest);
        writeJson(response, result.statusCode, result.headers, result.body);
        return;
      }

      if (
        path === PHASE13_GOVERNANCE_SYNC_PATH ||
        path === PHASE13_GOVERNANCE_PROPOSAL_PATH ||
        path === PHASE13_GOVERNANCE_VOTES_PATH
      ) {
        const body = await readJsonBody(request);
        await governanceReadModel.refresh();
        const result = governanceEndpoint.handle({
          method: request.method ?? "GET",
          path,
          body,
        } satisfies Phase13GovernanceSyncHttpRequest);
        writeJson(response, result.statusCode, result.headers, result.body);
        return;
      }

      if (path === PHASE08_INDEXER_HEALTH_PATH) {
        const result = await healthEndpoint.handle({
          method: request.method ?? "GET",
          path,
        } satisfies Phase08IndexerHealthHttpRequest);
        writeJson(response, result.statusCode, result.headers, result.body);
        return;
      }

      writeJson(response, 404, defaultHeaders(), {
        ok: false,
        errors: ["phase08_indexer_http_route_not_found"],
      });
    } catch (error) {
      writeJson(response, 500, defaultHeaders(), {
        ok: false,
        errors: [error instanceof Error ? error.message : String(error)],
      });
    }
  });

  await listen(server, runtime.config.healthPort);
  liveIndexer.start((error) => {
    process.stderr.write(`Phase 08 live indexer poll failed: ${error instanceof Error ? error.message : String(error)}\n`);
  });
  liveSettlementIndexer.start((error) => {
    process.stderr.write(
      `Phase 21 settlement live indexer poll failed: ${error instanceof Error ? error.message : String(error)}\n`,
    );
  });
  liveTitleIndexer.start((error) => {
    process.stderr.write(`Phase 21 title live indexer poll failed: ${error instanceof Error ? error.message : String(error)}\n`);
  });
  liveGovernanceIndexer.start((error) => {
    process.stderr.write(
      `Phase 13 governance live indexer poll failed: ${error instanceof Error ? error.message : String(error)}\n`,
    );
  });
  return {
    server,
    pool,
    port: runtime.config.healthPort,
    close: async () => {
      liveIndexer.stop();
      liveSettlementIndexer.stop();
      liveTitleIndexer.stop();
      liveGovernanceIndexer.stop();
      await closeServer(server);
      await pool.end();
    },
  };
}

class Phase08PostgresReadModel implements Phase08DiffProvider {
  private snapshot: Phase08PostgresSnapshot = { records: [] };

  constructor(
    private readonly pool: Pool,
    private readonly config: Phase08IndexerRuntimeConfig,
  ) {}

  async refresh(): Promise<Phase08PostgresSnapshot> {
    const [records, cursor] = await Promise.all([this.readRecords(), this.readCursor()]);
    this.snapshot = { records, cursor };
    return this.snapshot;
  }

  createDiff(fromVersion: string, chainId: number): ClientSyncDiff {
    const records = this.snapshot.records.filter((record) => record.status === "ACTIVE");
    const removedOrPausedRecordIds = this.snapshot.records
      .filter((record) => ["PAUSED", "DEPRECATED", "SUPERSEDED", "REJECTED"].includes(record.status))
      .map((record) => record.recordId);

    return {
      fromVersion,
      toVersion: this.version(),
      chainId,
      changedRecords: records,
      removedOrPausedRecordIds,
      minimumClientVersion: "phase08-dev-client",
      schemaVersion: "phase08.sync.v1",
      warnings: chainId === this.config.chainId ? [] : ["requested_chain_id_does_not_match_indexer_chain"],
      repairRequired: chainId !== this.config.chainId,
    };
  }

  getSnapshot(): Phase08PostgresSnapshot {
    return this.snapshot;
  }

  async getCursor(): Promise<EventCursor | undefined> {
    return this.readCursor();
  }

  private version(): string {
    const cursor = this.snapshot.cursor;
    if (!cursor) return `phase08-postgres-${this.config.chainId}-empty`;
    return `phase08-postgres-${cursor.chainId}-${cursor.lastProcessedBlock}-${cursor.lastProcessedLogIndex}`;
  }

  private async readRecords(): Promise<VerifiedCanonRecordWithSource[]> {
    const result = await this.pool.query<VerifiedRecordRow>(
      `
        SELECT record_id,
               record_type,
               status,
               manifest_hash,
               content_uri,
               schema_version,
               ruleset_version,
               supersedes_record_id,
               verified_at,
               source_block_number,
               source_log_index,
               source_transaction_hash
        FROM phase08_verified_records
        WHERE chain_id = $1
        ORDER BY source_block_number ASC, source_log_index ASC
      `,
      [this.config.chainId],
    );

    return result.rows.map((row) => ({
      recordId: row.record_id,
      recordType: row.record_type,
      status: row.status,
      manifestHash: row.manifest_hash,
      contentUri: row.content_uri,
      schemaVersion: row.schema_version,
      rulesetVersion: row.ruleset_version,
      supersedesRecordId: row.supersedes_record_id ?? undefined,
      verifiedAtIso: row.verified_at.toISOString(),
      sourceBlockNumber: Number(row.source_block_number),
      sourceLogIndex: row.source_log_index,
      sourceTransactionHash: row.source_transaction_hash,
    }));
  }

  private async readCursor(): Promise<EventCursor | undefined> {
    const result = await this.pool.query<CursorRow>(
      `
        SELECT chain_id, last_finalized_block, last_processed_block, last_processed_log_index
        FROM phase08_indexer_cursor
        WHERE chain_id = $1
      `,
      [this.config.chainId],
    );
    const row = result.rows[0];
    if (!row) return undefined;
    return {
      chainId: row.chain_id,
      lastFinalizedBlock: Number(row.last_finalized_block),
      lastProcessedBlock: Number(row.last_processed_block),
      lastProcessedLogIndex: row.last_processed_log_index,
    };
  }
}

class Phase21PostgresSettlementReadModel implements Phase21SettlementReadProvider {
  private settlements: Phase21IndexedSettlementRecord[] = [];
  private balances: Phase21IndexedEconomyBalance[] = [];

  constructor(
    private readonly pool: Pool,
    private readonly configuredChainId: number,
  ) {}

  async refresh(): Promise<void> {
    const [settlements, balances] = await Promise.all([this.readSettlements(), this.readBalances()]);
    this.settlements = settlements;
    this.balances = balances;
  }

  createSettlementDiff(fromVersion: string, chainId: number): Phase21SettlementIndexerDiff {
    const changedSettlements = chainId === this.configuredChainId ? this.settlements : [];
    const changedBalances = chainId === this.configuredChainId ? this.balances : [];
    const warnings = ["settlement_indexer_is_rebuildable_not_canonical"];
    if (chainId !== this.configuredChainId) warnings.push("requested_chain_id_does_not_match_indexer_chain");
    return {
      schemaVersion: "phase21.settlement_indexer_diff.v1",
      authority: "non_canonical_settlement_indexer_mirror",
      chainId,
      fromVersion,
      toVersion: this.version(),
      changedSettlements,
      changedBalances,
      warnings,
      canonicalAuthority: false,
    };
  }

  getBalance(chainId: number, account: string, assetId: string): Phase21IndexedEconomyBalance | undefined {
    if (chainId !== this.configuredChainId) return undefined;
    const key = `${account.toLowerCase()}:${assetId.toLowerCase()}`;
    return this.balances.find((balance) => `${balance.account}:${balance.assetId}` === key);
  }

  async getCursor(): Promise<EventCursor | undefined> {
    await this.refresh();
    const latest = [...this.settlements, ...this.balances].sort(compareSourceOrder).at(-1);
    if (!latest) return undefined;
    return {
      chainId: this.configuredChainId,
      lastFinalizedBlock: Math.max(0, latest.sourceBlockNumber),
      lastProcessedBlock: latest.sourceBlockNumber,
      lastProcessedLogIndex: latest.sourceLogIndex,
    };
  }

  private version(): string {
    const latest = [...this.settlements, ...this.balances].sort(compareSourceOrder).at(-1);
    if (!latest) return `phase21-settlement-postgres-${this.configuredChainId}-empty`;
    return `phase21-settlement-postgres-${this.configuredChainId}-${this.settlements.length}-${this.balances.length}-${latest.sourceBlockNumber}-${latest.sourceLogIndex}`;
  }

  private async readSettlements(): Promise<Phase21IndexedSettlementRecord[]> {
    const result = await this.pool.query<SettlementRow>(
      `
        SELECT settlement_id,
               session_id,
               settlement_kind,
               validator,
               final_balance_root,
               participant_count,
               balance_delta_count,
               status,
               source_block_number,
               source_log_index,
               source_transaction_hash
        FROM phase21_settlement_records
        WHERE chain_id = $1
        ORDER BY source_block_number ASC, source_log_index ASC, settlement_id ASC
      `,
      [this.configuredChainId],
    );
    return result.rows.map((row) => ({
      settlementId: row.settlement_id,
      sessionId: row.session_id,
      settlementKind: row.settlement_kind,
      validator: row.validator,
      finalBalanceRoot: row.final_balance_root,
      participantCount: row.participant_count,
      balanceDeltaCount: row.balance_delta_count,
      status: row.status,
      sourceBlockNumber: Number(row.source_block_number),
      sourceLogIndex: row.source_log_index,
      sourceTransactionHash: row.source_transaction_hash,
      canonicalAuthority: false,
    }));
  }

  private async readBalances(): Promise<Phase21IndexedEconomyBalance[]> {
    const result = await this.pool.query<EconomyBalanceRow>(
      `
        SELECT account,
               asset_id,
               balance,
               last_settlement_id,
               last_reason_hash,
               source_block_number,
               source_log_index
        FROM phase21_economy_balances
        WHERE chain_id = $1
        ORDER BY account ASC, asset_id ASC
      `,
      [this.configuredChainId],
    );
    return result.rows.map((row) => ({
      account: row.account,
      assetId: row.asset_id,
      balance: String(row.balance),
      lastSettlementId: row.last_settlement_id,
      lastReasonHash: row.last_reason_hash,
      sourceBlockNumber: Number(row.source_block_number),
      sourceLogIndex: row.source_log_index,
      canonicalAuthority: false,
    }));
  }
}

class Phase21LiveSettlementPostgresSink implements ChainEventSink {
  private readonly store = new Phase21SettlementEventStore();

  constructor(
    private readonly writer: Phase21PostgresSettlementWriter,
    private readonly chainId: number,
  ) {}

  async acceptVerifiedEvent(event: ChainEventEnvelope): Promise<void> {
    if (event.chainId !== this.chainId) throw new Error("Phase 21 settlement event chainId mismatch");
    await this.store.acceptVerifiedEvent(event);
    const diff = this.store.createDiff("phase21-live-settlement-worker", this.chainId);
    await this.writer.writeSettlementDiff(diff);
  }
}

class Phase21PostgresTitleReadModel implements Phase21TitleReadProvider {
  private titles: Phase21IndexedTitleRecord[] = [];

  constructor(
    private readonly pool: Pool,
    private readonly configuredChainId: number,
  ) {}

  async refresh(): Promise<void> {
    this.titles = await this.readTitles();
  }

  getTitle(chainId: number, titleId: string): Phase21IndexedTitleRecord | undefined {
    if (chainId !== this.configuredChainId) return undefined;
    const normalizedTitleId = titleId.toLowerCase();
    return this.titles.find((title) => title.titleId === normalizedTitleId);
  }

  listTitlesByOwner(chainId: number, owner: string): Phase21IndexedTitleRecord[] {
    if (chainId !== this.configuredChainId) return [];
    const normalizedOwner = owner.toLowerCase();
    return this.titles.filter((title) => title.owner === normalizedOwner);
  }

  async getCursor(): Promise<EventCursor | undefined> {
    await this.refresh();
    const latest = [...this.titles].sort(compareTitleSourceOrder).at(-1);
    if (!latest) return undefined;
    return {
      chainId: this.configuredChainId,
      lastFinalizedBlock: Number(latest.sourceBlockNumber),
      lastProcessedBlock: Number(latest.sourceBlockNumber),
      lastProcessedLogIndex: latest.sourceLogIndex,
    };
  }

  private async readTitles(): Promise<Phase21IndexedTitleRecord[]> {
    const result = await this.pool.query<TitleRow>(
      `
        SELECT title_id,
               title_kind,
               definition_id,
               location_id,
               owner,
               manifest_hash,
               transferable,
               at_risk,
               active,
               created_at_chain,
               updated_at_chain,
               last_event_kind,
               last_settlement_id,
               source_block_number,
               source_log_index,
               source_transaction_hash
        FROM phase21_title_records
        WHERE chain_id = $1
        ORDER BY source_block_number ASC, source_log_index ASC, title_id ASC
      `,
      [this.configuredChainId],
    );
    return result.rows.map((row) => ({
      titleId: row.title_id,
      kind: row.title_kind,
      definitionId: row.definition_id,
      locationId: row.location_id,
      owner: row.owner,
      manifestHash: row.manifest_hash,
      transferable: row.transferable,
      atRisk: row.at_risk,
      active: row.active,
      createdAt: String(row.created_at_chain),
      updatedAt: String(row.updated_at_chain),
      lastEventKind: row.last_event_kind,
      lastSettlementId: row.last_settlement_id ?? undefined,
      sourceBlockNumber: Number(row.source_block_number),
      sourceLogIndex: row.source_log_index,
      sourceTransactionHash: row.source_transaction_hash,
      canonicalAuthority: false,
    }));
  }
}

function compareTitleSourceOrder(left: Phase21IndexedTitleRecord, right: Phase21IndexedTitleRecord): number {
  return left.sourceBlockNumber - right.sourceBlockNumber || left.sourceLogIndex - right.sourceLogIndex;
}

class Phase21LiveTitlePostgresSink implements ChainEventSink {
  private readonly store: Phase21TitleEventStore;

  constructor(
    private readonly writer: Phase21PostgresTitleWriter,
    titleReader: Phase21TitleRegistryStateReader,
    private readonly chainId: number,
  ) {
    this.store = new Phase21TitleEventStore(titleReader);
  }

  async acceptVerifiedEvent(event: ChainEventEnvelope): Promise<void> {
    if (event.chainId !== this.chainId) throw new Error("Phase 21 title event chainId mismatch");
    await this.store.acceptVerifiedEvent(event);
    const diff = this.store.createDiff("phase21-live-title-worker", this.chainId);
    await this.writer.writeTitleDiff(diff);
  }
}

class Phase13PostgresGovernanceReadModel implements Phase13GovernanceReadProvider {
  private proposals: Phase13IndexedGovernanceProposal[] = [];
  private votes: Array<{ proposalId: string; vote: Phase13IndexedGovernanceVote }> = [];

  constructor(
    private readonly pool: Pool,
    private readonly configuredChainId: number,
  ) {}

  async refresh(): Promise<void> {
    const [proposals, votes] = await Promise.all([this.readProposals(), this.readVotes()]);
    this.proposals = proposals;
    this.votes = votes;
  }

  createGovernanceDiff(fromVersion: string, chainId: number): Phase13GovernanceIndexerDiff {
    const changedProposals = chainId === this.configuredChainId ? this.proposals : [];
    const changedVotes = chainId === this.configuredChainId ? this.votes : [];
    const warnings = [
      "governance_indexer_is_rebuildable_not_canonical",
      "governance_indexer_cannot_activate_or_approve_canon",
    ];
    if (chainId !== this.configuredChainId) warnings.push("requested_chain_id_does_not_match_indexer_chain");
    return {
      schemaVersion: "phase13.governance_indexer_diff.v1",
      authority: "non_canonical_governance_indexer_mirror",
      chainId,
      fromVersion,
      toVersion: this.version(),
      changedProposals,
      changedVotes,
      warnings,
      canonicalAuthority: false,
      activationAuthority: false,
    };
  }

  getProposal(chainId: number, proposalId: string): Phase13IndexedGovernanceProposal | undefined {
    if (chainId !== this.configuredChainId) return undefined;
    const normalizedProposalId = proposalId.toLowerCase();
    return this.proposals.find((proposal) => proposal.proposalId === normalizedProposalId);
  }

  listVotes(chainId: number, proposalId: string): Phase13IndexedGovernanceVote[] {
    if (chainId !== this.configuredChainId) return [];
    const normalizedProposalId = proposalId.toLowerCase();
    return this.votes.filter((entry) => entry.proposalId === normalizedProposalId).map((entry) => entry.vote);
  }

  async getCursor(): Promise<EventCursor | undefined> {
    await this.refresh();
    const latest = [...this.proposals, ...this.votes.map((entry) => entry.vote)].sort(compareGovernanceSourceOrder).at(-1);
    if (!latest) return undefined;
    return {
      chainId: this.configuredChainId,
      lastFinalizedBlock: Number(latest.sourceBlockNumber),
      lastProcessedBlock: Number(latest.sourceBlockNumber),
      lastProcessedLogIndex: latest.sourceLogIndex,
    };
  }

  private version(): string {
    const latest = [...this.proposals, ...this.votes.map((entry) => entry.vote)].sort(compareGovernanceSourceOrder).at(-1);
    if (!latest) return `phase13-governance-postgres-${this.configuredChainId}-empty`;
    return `phase13-governance-postgres-${this.configuredChainId}-${this.proposals.length}-${this.votes.length}-${latest.sourceBlockNumber}-${latest.sourceLogIndex}`;
  }

  private async readProposals(): Promise<Phase13IndexedGovernanceProposal[]> {
    const result = await this.pool.query<GovernanceProposalRow>(
      `
        SELECT proposal_id,
               target_record_id,
               manifest_hash,
               proposer,
               content_package_hash,
               proposal_kind,
               status,
               previous_status,
               yes_votes,
               no_votes,
               vote_count,
               voting_starts_at,
               voting_ends_at,
               timelock_ends_at,
               supersedes_proposal_id,
               superseded_by_proposal_id,
               reason_hash,
               appeal_content_package_hash,
               appeal_evidence_hash,
               review_attestation_count,
               review_attestation_kind_count,
               last_review_attester,
               last_review_kind,
               last_review_content_package_hash,
               last_review_attestation_hash,
               consensus_eligible_weight,
               consensus_participation_weight,
               consensus_yes_weight,
               consensus_no_weight,
               consensus_abstain_weight,
               consensus_tally_hash,
               consensus_tally_passed,
               consensus_eligible_voter_root_hash,
               consensus_vote_weight_root_hash,
               consensus_delegation_root_hash,
               activation_readiness_content_package_hash,
               activation_schema_support_hash,
               activation_indexer_client_sync_hash,
               source_block_number,
               source_log_index,
               source_transaction_hash,
               last_event_name
        FROM phase13_governance_proposals
        WHERE chain_id = $1
        ORDER BY source_block_number ASC, source_log_index ASC, proposal_id ASC
      `,
      [this.configuredChainId],
    );
    return result.rows.map((row) => ({
      proposalId: row.proposal_id,
      targetRecordId: row.target_record_id ?? undefined,
      manifestHash: row.manifest_hash ?? undefined,
      proposer: row.proposer ?? undefined,
      contentPackageHash: row.content_package_hash ?? undefined,
      proposalKind: row.proposal_kind ?? undefined,
      status: row.status,
      previousStatus: row.previous_status ?? undefined,
      yesVotes: String(row.yes_votes),
      noVotes: String(row.no_votes),
      voteCount: row.vote_count,
      votingStartsAt: optionalNumber(row.voting_starts_at),
      votingEndsAt: optionalNumber(row.voting_ends_at),
      timelockEndsAt: optionalNumber(row.timelock_ends_at),
      supersedesProposalId: row.supersedes_proposal_id ?? undefined,
      supersededByProposalId: row.superseded_by_proposal_id ?? undefined,
      reasonHash: row.reason_hash ?? undefined,
      appealContentPackageHash: row.appeal_content_package_hash ?? undefined,
      appealEvidenceHash: row.appeal_evidence_hash ?? undefined,
      reviewAttestationCount: optionalNumber(row.review_attestation_count),
      reviewAttestationKindCount: optionalNumber(row.review_attestation_kind_count),
      lastReviewAttester: row.last_review_attester ?? undefined,
      lastReviewKind: optionalNumber(row.last_review_kind),
      lastReviewContentPackageHash: row.last_review_content_package_hash ?? undefined,
      lastReviewAttestationHash: row.last_review_attestation_hash ?? undefined,
      consensusEligibleWeight: optionalString(row.consensus_eligible_weight),
      consensusParticipationWeight: optionalString(row.consensus_participation_weight),
      consensusYesWeight: optionalString(row.consensus_yes_weight),
      consensusNoWeight: optionalString(row.consensus_no_weight),
      consensusAbstainWeight: optionalString(row.consensus_abstain_weight),
      consensusTallyHash: row.consensus_tally_hash ?? undefined,
      consensusTallyPassed: row.consensus_tally_passed ?? undefined,
      consensusEligibleVoterRootHash: row.consensus_eligible_voter_root_hash ?? undefined,
      consensusVoteWeightRootHash: row.consensus_vote_weight_root_hash ?? undefined,
      consensusDelegationRootHash: row.consensus_delegation_root_hash ?? undefined,
      activationReadinessContentPackageHash: row.activation_readiness_content_package_hash ?? undefined,
      activationSchemaSupportHash: row.activation_schema_support_hash ?? undefined,
      activationIndexerClientSyncHash: row.activation_indexer_client_sync_hash ?? undefined,
      sourceBlockNumber: Number(row.source_block_number),
      sourceLogIndex: row.source_log_index,
      sourceTransactionHash: row.source_transaction_hash,
      lastEventName: row.last_event_name,
      canonicalAuthority: false,
    }));
  }

  private async readVotes(): Promise<Array<{ proposalId: string; vote: Phase13IndexedGovernanceVote }>> {
    const result = await this.pool.query<GovernanceVoteRow>(
      `
        SELECT proposal_id,
               voter,
               support_vote,
               weight,
               source_block_number,
               source_log_index,
               source_transaction_hash
        FROM phase13_governance_votes
        WHERE chain_id = $1
        ORDER BY proposal_id ASC, source_block_number ASC, source_log_index ASC, voter ASC
      `,
      [this.configuredChainId],
    );
    return result.rows.map((row) => ({
      proposalId: row.proposal_id,
      vote: {
        voter: row.voter,
        supportVote: row.support_vote,
        weight: String(row.weight),
        sourceBlockNumber: Number(row.source_block_number),
        sourceLogIndex: row.source_log_index,
        sourceTransactionHash: row.source_transaction_hash,
        canonicalAuthority: false,
      },
    }));
  }
}

function compareGovernanceSourceOrder(
  left: Pick<Phase13IndexedGovernanceProposal | Phase13IndexedGovernanceVote, "sourceBlockNumber" | "sourceLogIndex">,
  right: Pick<Phase13IndexedGovernanceProposal | Phase13IndexedGovernanceVote, "sourceBlockNumber" | "sourceLogIndex">,
): number {
  return left.sourceBlockNumber - right.sourceBlockNumber || left.sourceLogIndex - right.sourceLogIndex;
}

class Phase13LiveGovernancePostgresSink implements ChainEventSink {
  private readonly store = new Phase13GovernanceEventStore();

  constructor(
    private readonly writer: Phase13PostgresGovernanceWriter,
    private readonly chainId: number,
  ) {}

  async acceptVerifiedEvent(event: ChainEventEnvelope): Promise<void> {
    if (event.chainId !== this.chainId) throw new Error("Phase 13 governance event chainId mismatch");
    await this.store.acceptVerifiedEvent(event);
    const diff = this.store.createDiff("phase13-live-governance-worker", this.chainId);
    await this.writer.writeGovernanceDiff(diff);
  }
}

class Phase08RpcHeadReader {
  private readonly transport: FetchJsonRpcTransport;

  constructor(rpcUrl: string) {
    this.transport = new FetchJsonRpcTransport(rpcUrl);
  }

  async getCurrentHeadBlock(): Promise<number> {
    const result = await this.transport.request("eth_blockNumber", []);
    if (typeof result !== "string") throw new Error("Invalid JSON-RPC eth_blockNumber response");
    return Number.parseInt(result.replace(/^0x/, ""), 16);
  }
}

class Phase08LiveHealthProvider implements Phase08IndexerHealthProvider {
  private readonly transport: FetchJsonRpcTransport;

  constructor(
    private readonly readModel: Phase08PostgresReadModel,
    private readonly config: Phase08IndexerRuntimeConfig,
    env: Record<string, string | undefined>,
  ) {
    this.transport = new FetchJsonRpcTransport(env[PHASE08_INDEXER_RUNTIME_ENV_KEYS.rpcUrl] ?? "");
  }

  async getHealthReport() {
    const [snapshot, currentHeadBlock] = await Promise.all([this.readModel.refresh(), this.readCurrentHeadBlock()]);
    return evaluatePhase08IndexerHealth({
      expectedChainId: this.config.chainId,
      records: snapshot.records,
      cursor: snapshot.cursor,
      currentHeadBlock,
      readiness: {
        productionRpcConfigured: true,
        productionDatabaseConfigured: true,
        deployedServiceConfigured: true,
        alertingConfigured: true,
      },
    });
  }

  private async readCurrentHeadBlock(): Promise<number | undefined> {
    const result = await this.transport.request("eth_blockNumber", []);
    if (typeof result !== "string") return undefined;
    return Number.parseInt(result.replace(/^0x/, ""), 16);
  }
}

async function buildPhase09GuiManifestStatusProvider(): Promise<Phase09InMemoryGuiManifestStatusProvider> {
  const fs = await import("node:fs/promises");
  const bundle = parsePhase21ManifestTrustBundle(await fs.readFile(PHASE21_MANIFEST_TRUST_BUNDLE_PATH, "utf8"));
  const report = await evaluatePhase21ManifestTrustBundle(bundle, PHASE21_MANIFEST_TRUST_BUNDLE_PATH);
  const manifests: Phase09GuiManifestMetadata[] = [];
  for (const entry of bundle.manifests.filter((manifest) => manifest.manifestKind === "gui")) {
    const entryReport = report.entryReports.find((candidate) => candidate.manifestId === entry.manifestId);
    const manifest = JSON.parse(await fs.readFile(entry.manifestPath, "utf8")) as Record<string, unknown>;
    manifests.push({
      manifestId: entry.manifestId,
      manifestKind: "gui",
      manifestPath: entry.manifestPath,
      manifestVersion: stringValue(manifest.manifest_version),
      minimumClientVersion: stringValue(manifest.minimum_client_version),
      approvedStatus: statusValue(manifest.approved_status, entryReport?.ok === true),
      packageHash: entryReport?.computedPayloadHash ?? "",
      trustedRecordStatus: entryReport?.ok === true ? "verified_local_fixture" : "blocked",
      trustRootId: entryReport?.trustRootId,
      localFixture: entry.trustedRecord?.localFixture === true || entry.trustedRecord?.local_fixture === true,
      canonicalAuthority: false,
      settlementAuthority: false,
      warnings: [
        "gui_manifest_metadata_is_rebuildable_indexer_view",
        "local_fixture_trust_root_is_not_production_approval",
      ],
    });
  }
  return new Phase09InMemoryGuiManifestStatusProvider(manifests);
}

interface VerifiedRecordRow extends QueryResultRow {
  record_id: string;
  record_type: string;
  status: VerifiedCanonRecord["status"];
  manifest_hash: string;
  content_uri: string;
  schema_version: string;
  ruleset_version: string;
  supersedes_record_id: string | null;
  verified_at: Date;
  source_block_number: string;
  source_log_index: number;
  source_transaction_hash: string;
}

interface CursorRow extends QueryResultRow {
  chain_id: number;
  last_finalized_block: string;
  last_processed_block: string;
  last_processed_log_index: number;
}

interface SettlementRow extends QueryResultRow {
  settlement_id: string;
  session_id: string;
  settlement_kind: string;
  validator: string;
  final_balance_root: string;
  participant_count: number;
  balance_delta_count: number;
  status: Phase21IndexedSettlementRecord["status"];
  source_block_number: string;
  source_log_index: number;
  source_transaction_hash: string;
}

interface EconomyBalanceRow extends QueryResultRow {
  account: string;
  asset_id: string;
  balance: string;
  last_settlement_id: string;
  last_reason_hash: string;
  source_block_number: string;
  source_log_index: number;
}

interface TitleRow extends QueryResultRow {
  title_id: string;
  title_kind: string;
  definition_id: string;
  location_id: string;
  owner: string;
  manifest_hash: string;
  transferable: boolean;
  at_risk: boolean;
  active: boolean;
  created_at_chain: string;
  updated_at_chain: string;
  last_event_kind: Phase21IndexedTitleEventKind;
  last_settlement_id: string | null;
  source_block_number: string;
  source_log_index: number;
  source_transaction_hash: string;
}

interface GovernanceProposalRow extends QueryResultRow {
  proposal_id: string;
  target_record_id: string | null;
  manifest_hash: string | null;
  proposer: string | null;
  content_package_hash: string | null;
  proposal_kind: string | null;
  status: Phase13IndexedGovernanceProposalStatus;
  previous_status: Phase13IndexedGovernanceProposalStatus | null;
  yes_votes: string;
  no_votes: string;
  vote_count: number;
  voting_starts_at: string | number | null;
  voting_ends_at: string | number | null;
  timelock_ends_at: string | number | null;
  supersedes_proposal_id: string | null;
  superseded_by_proposal_id: string | null;
  reason_hash: string | null;
  appeal_content_package_hash: string | null;
  appeal_evidence_hash: string | null;
  review_attestation_count: string | number | null;
  review_attestation_kind_count: string | number | null;
  last_review_attester: string | null;
  last_review_kind: string | number | null;
  last_review_content_package_hash: string | null;
  last_review_attestation_hash: string | null;
  consensus_eligible_weight: string | number | bigint | null;
  consensus_participation_weight: string | number | bigint | null;
  consensus_yes_weight: string | number | bigint | null;
  consensus_no_weight: string | number | bigint | null;
  consensus_abstain_weight: string | number | bigint | null;
  consensus_tally_hash: string | null;
  consensus_tally_passed: boolean | null;
  consensus_eligible_voter_root_hash: string | null;
  consensus_vote_weight_root_hash: string | null;
  consensus_delegation_root_hash: string | null;
  activation_readiness_content_package_hash: string | null;
  activation_schema_support_hash: string | null;
  activation_indexer_client_sync_hash: string | null;
  source_block_number: string;
  source_log_index: number;
  source_transaction_hash: string;
  last_event_name: GovernanceEventName;
}

interface GovernanceVoteRow extends QueryResultRow {
  proposal_id: string;
  voter: string;
  support_vote: boolean;
  weight: string;
  source_block_number: string;
  source_log_index: number;
  source_transaction_hash: string;
}

async function runMigrations(pool: Pool): Promise<void> {
  const fs = await import("node:fs/promises");
  const runner = new Phase08NodePostgresTransactionRunner(pool);
  await new Phase08PostgresMigrationExecutor(runner).execute(await fs.readFile(PHASE08_MIGRATION_SQL_PATH, "utf8"));
  await new Phase21SettlementPostgresMigrationExecutor(runner).execute(
    await fs.readFile(PHASE21_SETTLEMENT_MIGRATION_SQL_PATH, "utf8"),
  );
}

function compareSourceOrder(
  left: Pick<Phase21IndexedSettlementRecord | Phase21IndexedEconomyBalance, "sourceBlockNumber" | "sourceLogIndex">,
  right: Pick<Phase21IndexedSettlementRecord | Phase21IndexedEconomyBalance, "sourceBlockNumber" | "sourceLogIndex">,
): number {
  return left.sourceBlockNumber - right.sourceBlockNumber || left.sourceLogIndex - right.sourceLogIndex;
}

function parsePath(request: IncomingMessage): string {
  const url = new URL(request.url ?? "/", "http://phase08-indexer.local");
  return url.pathname;
}

async function readJsonBody(request: IncomingMessage): Promise<unknown> {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of request) {
    const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    size += buffer.length;
    if (size > JSON_LIMIT_BYTES) throw new Error("phase08_indexer_http_json_body_too_large");
    chunks.push(buffer);
  }
  if (chunks.length === 0) return undefined;
  const text = Buffer.concat(chunks).toString("utf8");
  return text.length > 0 ? JSON.parse(text) : undefined;
}

function writeJson(response: ServerResponse, statusCode: number, headers: Record<string, string>, body: unknown): void {
  response.writeHead(statusCode, headers);
  response.end(JSON.stringify(body));
}

function defaultHeaders(): Record<string, string> {
  return {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
    "x-phase08-authority": "non_canonical_indexer_http_server",
    "x-canonical-authority": "false",
  };
}

function listen(server: Server, port: number): Promise<void> {
  return new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(port, () => {
      server.off("error", reject);
      resolve();
    });
  });
}

function closeServer(server: Server): Promise<void> {
  return new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
}

function optionalPositiveInteger(value: string | undefined, fallback: number): number {
  if (value === undefined || value.trim() === "") return fallback;
  const parsed = Number.parseInt(value, 10);
  if (!Number.isSafeInteger(parsed) || parsed <= 0 || String(parsed) !== value.trim()) {
    throw new Error("Phase 08 indexer optional numeric runtime setting must be a positive integer");
  }
  return parsed;
}

function stringValue(value: unknown): string | undefined {
  return typeof value === "string" && value.trim().length > 0 ? value.trim() : undefined;
}

function statusValue(value: unknown, trustedRecordOk: boolean): Phase09GuiManifestMetadata["approvedStatus"] {
  if (!trustedRecordOk) return "blocked";
  if (value === "active" || value === "draft" || value === "deprecated") return value;
  return "missing";
}

function settlementRegistryAddresses(env: Record<string, string | undefined>, fallback: readonly string[]): string[] {
  const configured = env.PHASE21_SETTLEMENT_REGISTRY_ADDRESSES?.trim();
  if (!configured) return [...fallback];
  return configured
    .split(",")
    .map((address) => address.trim().toLowerCase())
    .filter(Boolean);
}

function titleRegistryAddresses(env: Record<string, string | undefined>, fallback: readonly string[]): string[] {
  const configured = env.PHASE21_TITLE_REGISTRY_ADDRESSES?.trim();
  if (!configured) return [...fallback];
  return configured
    .split(",")
    .map((address) => address.trim().toLowerCase())
    .filter(Boolean);
}

function governanceRegistryAddresses(env: Record<string, string | undefined>, fallback: readonly string[]): string[] {
  const configured = env.PHASE13_GOVERNANCE_REGISTRY_ADDRESSES?.trim();
  if (!configured) return [...fallback];
  return configured
    .split(",")
    .map((address) => address.trim().toLowerCase())
    .filter(Boolean);
}

function optionalNumber(value: string | number | null): number | undefined {
  if (value === null) return undefined;
  const parsed = typeof value === "number" ? value : Number(value);
  return Number.isSafeInteger(parsed) ? parsed : undefined;
}

function optionalString(value: string | number | bigint | null): string | undefined {
  return value === null ? undefined : String(value);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  startPhase08IndexerHttpServer({ env: process.env })
    .then((handle) => {
      process.stdout.write(`Phase 08 indexer HTTP server listening on port ${handle.port}\n`);
      const shutdown = async () => {
        await handle.close();
        process.exit(0);
      };
      process.once("SIGINT", shutdown);
      process.once("SIGTERM", shutdown);
    })
    .catch((error) => {
      process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
      process.exit(1);
    });
}
