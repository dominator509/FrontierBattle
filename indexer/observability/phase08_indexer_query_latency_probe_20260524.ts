import { createHash } from "node:crypto";
import type { Phase18TelemetryReport, Phase18TelemetrySeverity } from "../../telemetry/backend/phase18_telemetry_ingest_api_20260521";
import type {
  Phase08VerifiedCanonSyncHttpRequest,
  Phase08VerifiedCanonSyncHttpResponse,
} from "../api/phase08_verified_canon_sync_endpoint_20260524";

const NON_CANONICAL_AUTHORITY = "non_canonical_indexer_query_latency_probe";

export type Phase08IndexerQueryLatencyStatus = "passed" | "degraded" | "failed";

export interface Phase08IndexerQueryLatencyEndpoint {
  handle(
    request: Phase08VerifiedCanonSyncHttpRequest,
  ): Phase08VerifiedCanonSyncHttpResponse | Promise<Phase08VerifiedCanonSyncHttpResponse>;
}

export interface Phase08IndexerQueryLatencyProbeOptions {
  endpoint: Phase08IndexerQueryLatencyEndpoint;
  request: Phase08VerifiedCanonSyncHttpRequest;
  warnAfterMs: number;
  failAfterMs: number;
  now?: () => number;
}

export interface Phase08IndexerQueryLatencyReport {
  schemaVersion: "phase08.indexer.query_latency.v1";
  authority: typeof NON_CANONICAL_AUTHORITY;
  status: Phase08IndexerQueryLatencyStatus;
  queryPath: string;
  latencyMs: number;
  statusCode: number;
  warnAfterMs: number;
  failAfterMs: number;
  checks: string[];
  warnings: string[];
  blockers: string[];
  telemetry: Phase18TelemetryReport;
  reportHash: string;
}

export function computePhase08IndexerQueryLatencyReportHash(
  report: Phase08IndexerQueryLatencyReport | Omit<Phase08IndexerQueryLatencyReport, "reportHash">,
): string {
  const unsigned = { ...report } as Partial<Phase08IndexerQueryLatencyReport>;
  delete unsigned.reportHash;
  return stableHash(unsigned);
}

export class Phase08IndexerQueryLatencyProbe {
  private readonly now: () => number;

  constructor(private readonly options: Phase08IndexerQueryLatencyProbeOptions) {
    assertNonNegativeInteger(options.warnAfterMs, "warnAfterMs");
    assertNonNegativeInteger(options.failAfterMs, "failAfterMs");
    if (options.failAfterMs < options.warnAfterMs) {
      throw new Error("Phase 08 query latency failAfterMs must be >= warnAfterMs");
    }
    if (!options.endpoint || typeof options.endpoint.handle !== "function") {
      throw new Error("Phase 08 query latency probe requires an endpoint handle function");
    }
    this.now = options.now ?? Date.now;
  }

  async run(): Promise<Phase08IndexerQueryLatencyReport> {
    const startedAt = this.now();
    const response = await this.options.endpoint.handle(this.options.request);
    const latencyMs = Math.max(0, this.now() - startedAt);
    const checks: string[] = ["indexer_query_endpoint_responded"];
    const warnings: string[] = [];
    const blockers: string[] = [];

    if (response.statusCode >= 200 && response.statusCode < 400) {
      checks.push("indexer_query_status_ok");
    } else {
      blockers.push("indexer_query_status_not_ok");
    }

    if (latencyMs > this.options.failAfterMs) {
      blockers.push("indexer_query_latency_fail_threshold_exceeded");
    } else if (latencyMs > this.options.warnAfterMs) {
      warnings.push("indexer_query_latency_warn_threshold_exceeded");
    } else {
      checks.push("indexer_query_latency_within_budget");
    }

    const status = chooseStatus(blockers, warnings);
    const telemetry = buildTelemetry(status, {
      queryPath: this.options.request.path,
      latencyMs,
      statusCode: response.statusCode,
      warnAfterMs: this.options.warnAfterMs,
      failAfterMs: this.options.failAfterMs,
      warnings,
      blockers,
    });

    return finalizePhase08IndexerQueryLatencyReport({
      schemaVersion: "phase08.indexer.query_latency.v1",
      authority: NON_CANONICAL_AUTHORITY,
      status,
      queryPath: this.options.request.path,
      latencyMs,
      statusCode: response.statusCode,
      warnAfterMs: this.options.warnAfterMs,
      failAfterMs: this.options.failAfterMs,
      checks,
      warnings,
      blockers,
      telemetry,
    });
  }

  isCanonicalAuthority(): false {
    return false;
  }
}

function finalizePhase08IndexerQueryLatencyReport(
  report: Omit<Phase08IndexerQueryLatencyReport, "reportHash">,
): Phase08IndexerQueryLatencyReport {
  return {
    ...report,
    reportHash: computePhase08IndexerQueryLatencyReportHash(report),
  };
}

function chooseStatus(blockers: readonly string[], warnings: readonly string[]): Phase08IndexerQueryLatencyStatus {
  if (blockers.length > 0) return "failed";
  if (warnings.length > 0) return "degraded";
  return "passed";
}

function buildTelemetry(
  status: Phase08IndexerQueryLatencyStatus,
  context: {
    queryPath: string;
    latencyMs: number;
    statusCode: number;
    warnAfterMs: number;
    failAfterMs: number;
    warnings: readonly string[];
    blockers: readonly string[];
  },
): Phase18TelemetryReport {
  return {
    schema_version: "phase18_20260521",
    classification: "PHASE08_INDEXER_QUERY_LATENCY",
    severity: severityForStatus(status),
    message: `Phase 08 indexer query latency ${status}`,
    context: {
      authority: NON_CANONICAL_AUTHORITY,
      status,
      query_path: context.queryPath,
      latency_ms: context.latencyMs,
      status_code: context.statusCode,
      warn_after_ms: context.warnAfterMs,
      fail_after_ms: context.failAfterMs,
      warnings: context.warnings,
      blockers: context.blockers,
    },
  };
}

function severityForStatus(status: Phase08IndexerQueryLatencyStatus): Phase18TelemetrySeverity {
  if (status === "failed") return "error";
  if (status === "degraded") return "warning";
  return "info";
}

function assertNonNegativeInteger(value: number, fieldName: string): void {
  if (!Number.isInteger(value) || value < 0) {
    throw new Error(`Phase 08 query latency ${fieldName} must be a non-negative integer`);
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
