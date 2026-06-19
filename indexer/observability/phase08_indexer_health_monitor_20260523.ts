import { createHash } from "node:crypto";
import type { PersistedPhase08CanonRecord } from "../persistence/phase08_verified_record_store_20260523";
import type { Phase08ReorgRepairRecord } from "../persistence/phase08_file_verified_record_store_20260523";
import type { Phase08ReorgCheckResult } from "../rpc/phase08_json_rpc_reorg_detector_20260523";
import type { EventCursor } from "../world-indexer/phase08_chain_event_listener_20260521";
import type {
  Phase18TelemetryReport,
  Phase18TelemetrySeverity,
} from "../../telemetry/backend/phase18_telemetry_ingest_api_20260521";

const NON_CANONICAL_AUTHORITY = "non_canonical_indexer_observability";
const DEFAULT_MAX_CURSOR_LAG_BLOCKS = 32;
const REMOVED_OR_PAUSED_STATUSES = new Set(["PAUSED", "DEPRECATED", "SUPERSEDED", "REJECTED"]);

export type Phase08IndexerHealthStatus = "healthy" | "degraded" | "repair_required" | "blocked";

export interface Phase08IndexerProductionReadiness {
  productionRpcConfigured: boolean;
  productionDatabaseConfigured: boolean;
  deployedServiceConfigured: boolean;
  alertingConfigured: boolean;
}

export interface Phase08IndexerHealthInput {
  expectedChainId: number;
  records: readonly PersistedPhase08CanonRecord[];
  readiness: Phase08IndexerProductionReadiness;
  cursor?: EventCursor;
  currentHeadBlock?: number;
  maxCursorLagBlocks?: number;
  lastRepair?: Phase08ReorgRepairRecord;
  reorgCheck?: Phase08ReorgCheckResult;
}

export interface Phase08IndexerHealthMetrics {
  recordCount: number;
  activeRecordCount: number;
  removedOrPausedRecordCount: number;
  latestRecordBlock?: number;
  lastProcessedBlock?: number;
  lastFinalizedBlock?: number;
  cursorLagBlocks?: number;
  lastRepairSafeBlock?: number;
}

export interface Phase08IndexerHealthReport {
  schemaVersion: "phase08.indexer.health.v1";
  authority: typeof NON_CANONICAL_AUTHORITY;
  status: Phase08IndexerHealthStatus;
  checks: string[];
  blockers: string[];
  warnings: string[];
  metrics: Phase08IndexerHealthMetrics;
  telemetry: Phase18TelemetryReport;
  reportHash: string;
}

export function computePhase08IndexerHealthReportHash(
  report: Phase08IndexerHealthReport | Omit<Phase08IndexerHealthReport, "reportHash">,
): string {
  const unsigned = { ...report } as Partial<Phase08IndexerHealthReport>;
  delete unsigned.reportHash;
  return stableHash(unsigned);
}

export function evaluatePhase08IndexerHealth(input: Phase08IndexerHealthInput): Phase08IndexerHealthReport {
  assertNonNegativeInteger(input.expectedChainId, "expectedChainId");
  const maxCursorLagBlocks = input.maxCursorLagBlocks ?? DEFAULT_MAX_CURSOR_LAG_BLOCKS;
  assertNonNegativeInteger(maxCursorLagBlocks, "maxCursorLagBlocks");
  if (input.currentHeadBlock !== undefined) {
    assertNonNegativeInteger(input.currentHeadBlock, "currentHeadBlock");
  }

  const checks: string[] = [];
  const blockers: string[] = [];
  const warnings: string[] = [];
  const cursorLagBlocks = calculateCursorLag(input.cursor, input.currentHeadBlock);
  const metrics: Phase08IndexerHealthMetrics = {
    recordCount: input.records.length,
    activeRecordCount: input.records.filter((record) => record.status === "ACTIVE").length,
    removedOrPausedRecordCount: input.records.filter((record) => REMOVED_OR_PAUSED_STATUSES.has(record.status)).length,
    latestRecordBlock: latestRecordBlock(input.records),
    lastProcessedBlock: input.cursor?.lastProcessedBlock,
    lastFinalizedBlock: input.cursor?.lastFinalizedBlock,
    cursorLagBlocks,
    lastRepairSafeBlock: input.lastRepair?.safeBlockNumber,
  };

  if (!input.cursor) {
    blockers.push("missing_cursor");
  } else {
    checks.push("cursor_present");
    if (input.cursor.chainId !== input.expectedChainId) {
      blockers.push("cursor_chain_id_mismatch");
    } else {
      checks.push("cursor_chain_id_matches");
    }
  }

  if (cursorLagBlocks !== undefined) {
    if (cursorLagBlocks > maxCursorLagBlocks) {
      warnings.push("cursor_lag_exceeded");
    } else {
      checks.push("cursor_lag_within_threshold");
    }
  }

  if (input.reorgCheck?.repairRequired) {
    blockers.push("reorg_repair_required");
    warnings.push(`reorg_detector_${input.reorgCheck.reason}`);
  } else {
    checks.push("no_reorg_repair_required");
  }

  if (!input.readiness.productionRpcConfigured) blockers.push("production_rpc_not_configured");
  else checks.push("production_rpc_configured");
  if (!input.readiness.productionDatabaseConfigured) blockers.push("production_database_not_configured");
  else checks.push("production_database_configured");
  if (!input.readiness.deployedServiceConfigured) blockers.push("deployed_service_not_configured");
  else checks.push("deployed_service_configured");
  if (!input.readiness.alertingConfigured) blockers.push("alerting_not_configured");
  else checks.push("alerting_configured");

  const status = chooseStatus(blockers, warnings);
  const severity = severityForStatus(status);
  const telemetry: Phase18TelemetryReport = {
    schema_version: "phase18_20260521",
    classification: "PHASE08_INDEXER_HEALTH",
    severity,
    message: `Phase 08 indexer health ${status}`,
    context: {
      authority: NON_CANONICAL_AUTHORITY,
      status,
      blockers,
      warnings,
      record_count: metrics.recordCount,
      active_record_count: metrics.activeRecordCount,
      removed_or_paused_record_count: metrics.removedOrPausedRecordCount,
      cursor_lag_blocks: metrics.cursorLagBlocks,
      last_processed_block: metrics.lastProcessedBlock,
      expected_chain_id: input.expectedChainId,
    },
  };

  return finalizePhase08IndexerHealthReport({
    schemaVersion: "phase08.indexer.health.v1",
    authority: NON_CANONICAL_AUTHORITY,
    status,
    checks,
    blockers,
    warnings,
    metrics,
    telemetry,
  });
}

function finalizePhase08IndexerHealthReport(
  report: Omit<Phase08IndexerHealthReport, "reportHash">,
): Phase08IndexerHealthReport {
  return {
    ...report,
    reportHash: computePhase08IndexerHealthReportHash(report),
  };
}

function calculateCursorLag(cursor: EventCursor | undefined, currentHeadBlock: number | undefined): number | undefined {
  if (!cursor || currentHeadBlock === undefined) return undefined;
  return Math.max(0, currentHeadBlock - cursor.lastProcessedBlock);
}

function latestRecordBlock(records: readonly PersistedPhase08CanonRecord[]): number | undefined {
  if (records.length === 0) return undefined;
  return Math.max(...records.map((record) => record.sourceBlockNumber));
}

function chooseStatus(blockers: readonly string[], warnings: readonly string[]): Phase08IndexerHealthStatus {
  if (blockers.includes("reorg_repair_required") || blockers.includes("cursor_chain_id_mismatch")) {
    return "repair_required";
  }
  if (blockers.length > 0) return "blocked";
  if (warnings.length > 0) return "degraded";
  return "healthy";
}

function severityForStatus(status: Phase08IndexerHealthStatus): Phase18TelemetrySeverity {
  if (status === "repair_required") return "critical";
  if (status === "blocked") return "error";
  if (status === "degraded") return "warning";
  return "info";
}

function assertNonNegativeInteger(value: number, fieldName: string): void {
  if (!Number.isInteger(value) || value < 0) {
    throw new Error(`Phase 08 indexer health ${fieldName} must be a non-negative integer`);
  }
}

function stableHash(value: unknown): string {
  return `sha256:${createHash("sha256").update(stableJson(value)).digest("hex")}`;
}

function stableJson(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(stableJson).join(",")}]`;
  if (value && typeof value === "object") {
    return `{${Object.entries(value as Record<string, unknown>)
      .filter(([, entry]) => entry !== undefined)
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([key, entry]) => `${JSON.stringify(key)}:${stableJson(entry)}`)
      .join(",")}}`;
  }
  return JSON.stringify(value);
}
