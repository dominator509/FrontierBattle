import { createHash } from "node:crypto";
import {
  PHASE08_VERIFIED_CANON_SYNC_PATH,
} from "../api/phase08_verified_canon_sync_endpoint_20260524";
import {
  PHASE08_INDEXER_HEALTH_PATH,
  type Phase08IndexerHealthHttpResponse,
  type Phase08IndexerHealthResponseBody,
} from "../observability/phase08_indexer_health_endpoint_20260524";
import type { Phase08IndexerAlertRoutingResult } from "../observability/phase08_indexer_alert_router_20260524";
import type { Phase08IndexerQueryLatencyReport } from "../observability/phase08_indexer_query_latency_probe_20260524";
import type { Phase08PostgresDatabaseDryRunResult } from "../persistence/phase08_postgres_database_dry_run_20260524";
import type { Phase08IndexerServiceRuntimeReport } from "../runtime/phase08_indexer_service_runtime_20260524";
import type {
  Phase08IndexerDeploymentEvidenceReport,
  Phase08IndexerOperationsReadinessReport,
} from "./phase08_indexer_operations_readiness_20260524";

const NON_CANONICAL_AUTHORITY = "non_canonical_indexer_live_wiring_gate";

export type Phase08IndexerLiveWiringStatus = "ready_for_live_rehearsal" | "blocked";

export interface Phase08IndexerRpcLiveProbeEvidence {
  chainIdMatched: boolean;
  getLogsSucceeded: boolean;
  removedLogsRejected: boolean;
  blockAnchorsVerified: boolean;
  confirmationDepthApplied: boolean;
  deployedAddressesUsed: boolean;
  noRpcSecretMaterialInReport: boolean;
}

export interface Phase08IndexerServiceWiringEvidence {
  syncRouteMounted: boolean;
  healthRouteMounted: boolean;
  serviceHostConfigured: boolean;
  databaseEndpointExternal: boolean;
  rpcEndpointExternal: boolean;
  monitoringEndpointConfigured: boolean;
}

export interface Phase08IndexerLiveWiringInput {
  serviceRuntime: Phase08IndexerServiceRuntimeReport;
  databaseDryRun: Phase08PostgresDatabaseDryRunResult;
  healthResponse: Phase08IndexerHealthHttpResponse;
  queryLatency: Phase08IndexerQueryLatencyReport;
  alertRouting: Phase08IndexerAlertRoutingResult;
  operationsReadiness: Phase08IndexerOperationsReadinessReport;
  deploymentEvidence: Phase08IndexerDeploymentEvidenceReport;
  rpcProbe: Phase08IndexerRpcLiveProbeEvidence;
  serviceWiring: Phase08IndexerServiceWiringEvidence;
}

export interface Phase08IndexerLiveWiringReport {
  schemaVersion: "phase08.indexer.live_wiring.v1";
  authority: typeof NON_CANONICAL_AUTHORITY;
  reportHash: string;
  status: Phase08IndexerLiveWiringStatus;
  checks: string[];
  blockers: string[];
  warnings: string[];
  canonicalAuthority: false;
}

export function evaluatePhase08IndexerLiveWiring(
  input: Phase08IndexerLiveWiringInput,
): Phase08IndexerLiveWiringReport {
  const checks: string[] = [];
  const blockers: string[] = [];
  const warnings = ["indexer_live_wiring_gate_is_not_deployment_approval"];

  pushStatusCheck(
    input.serviceRuntime.status === "ready_for_dry_run",
    checks,
    blockers,
    "service_runtime_ready_for_dry_run",
  );
  pushStatusCheck(
    input.serviceRuntime.mountedRoutes.includes(PHASE08_VERIFIED_CANON_SYNC_PATH),
    checks,
    blockers,
    "service_runtime_sync_route_mounted",
  );
  pushStatusCheck(
    input.serviceRuntime.mountedRoutes.includes(PHASE08_INDEXER_HEALTH_PATH),
    checks,
    blockers,
    "service_runtime_health_route_mounted",
  );
  pushStatusCheck(input.databaseDryRun.status === "passed", checks, blockers, "database_dry_run_passed");
  pushStatusCheck(isHealthyTrafficResponse(input.healthResponse), checks, blockers, "health_endpoint_ready_for_traffic");
  pushStatusCheck(input.queryLatency.status === "passed", checks, blockers, "query_latency_probe_passed");
  pushStatusCheck(input.alertRouting.status === "ready", checks, blockers, "alert_routing_ready");
  pushStatusCheck(input.alertRouting.routedAlerts.length > 0, checks, blockers, "alert_route_delivery_verified");
  pushStatusCheck(
    input.operationsReadiness.status === "ready_for_production_rehearsal",
    checks,
    blockers,
    "operations_readiness_rehearsal_ready",
  );
  pushStatusCheck(
    input.deploymentEvidence.status === "ready_for_deployment_rehearsal",
    checks,
    blockers,
    "deployment_evidence_rehearsal_ready",
  );

  pushEvidenceMap(input.rpcProbe, checks, blockers, {
    chainIdMatched: "rpc_chain_id_matched",
    getLogsSucceeded: "rpc_get_logs_succeeded",
    removedLogsRejected: "rpc_removed_logs_rejected",
    blockAnchorsVerified: "rpc_block_anchors_verified",
    confirmationDepthApplied: "rpc_confirmation_depth_applied",
    deployedAddressesUsed: "rpc_deployed_addresses_used",
    noRpcSecretMaterialInReport: "rpc_report_has_no_secret_material",
  });
  pushEvidenceMap(input.serviceWiring, checks, blockers, {
    syncRouteMounted: "service_sync_route_mounted",
    healthRouteMounted: "service_health_route_mounted",
    serviceHostConfigured: "service_host_configured",
    databaseEndpointExternal: "database_endpoint_externalized",
    rpcEndpointExternal: "rpc_endpoint_externalized",
    monitoringEndpointConfigured: "monitoring_endpoint_configured",
  });

  return finalizeLiveWiringReport({
    schemaVersion: "phase08.indexer.live_wiring.v1",
    authority: NON_CANONICAL_AUTHORITY,
    status: blockers.length === 0 ? "ready_for_live_rehearsal" : "blocked",
    checks,
    blockers,
    warnings,
    canonicalAuthority: false,
  });
}

export function isPhase08IndexerLiveWiringCanonicalAuthority(): false {
  return false;
}

export function computePhase08IndexerLiveWiringReportHash(
  report: Phase08IndexerLiveWiringReport | Omit<Phase08IndexerLiveWiringReport, "reportHash">,
): string {
  const payload = { ...report } as Partial<Phase08IndexerLiveWiringReport>;
  delete payload.reportHash;
  return stableHash(payload);
}

function isHealthyTrafficResponse(response: Phase08IndexerHealthHttpResponse): boolean {
  if (response.statusCode !== 200) return false;
  if (response.headers["x-canonical-authority"] !== "false") return false;
  const body = response.body as Partial<Phase08IndexerHealthResponseBody>;
  return body.authority === "non_canonical_indexer_health_endpoint" && body.readyForTraffic === true;
}

function pushEvidenceMap<T extends object>(
  evidence: T,
  checks: string[],
  blockers: string[],
  codes: Record<keyof T, string>,
): void {
  for (const [key, code] of Object.entries(codes) as Array<[keyof T, string]>) {
    pushStatusCheck(Boolean(evidence[key]), checks, blockers, code);
  }
}

function pushStatusCheck(
  passed: boolean,
  checks: string[],
  blockers: string[],
  code: string,
): void {
  if (passed) checks.push(code);
  else blockers.push(`${code}_missing`);
}

function finalizeLiveWiringReport(
  report: Omit<Phase08IndexerLiveWiringReport, "reportHash">,
): Phase08IndexerLiveWiringReport {
  return {
    ...report,
    reportHash: computePhase08IndexerLiveWiringReportHash(report),
  };
}

function stableHash(value: unknown): string {
  return `sha256:${createHash("sha256").update(JSON.stringify(canonicalize(value))).digest("hex")}`;
}

function canonicalize(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(canonicalize);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>)
        .sort(([left], [right]) => left.localeCompare(right))
        .map(([key, entry]) => [key, canonicalize(entry)]),
    );
  }
  return value;
}
