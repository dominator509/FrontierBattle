import {
  validateTelemetryPayload,
  type Phase18TelemetryReport,
  type Phase18TelemetrySeverity,
} from "../../telemetry/backend/phase18_telemetry_ingest_api_20260521";

const NON_CANONICAL_AUTHORITY = "non_canonical_indexer_alert_router";
const PHASE08_INDEXER_TELEMETRY_CLASSIFICATIONS = new Set([
  "PHASE08_INDEXER_HEALTH",
  "PHASE08_INDEXER_QUERY_LATENCY",
]);

const SEVERITY_RANK: Record<Phase18TelemetrySeverity, number> = {
  info: 0,
  warning: 1,
  error: 2,
  critical: 3,
  fatal: 4,
};

export type Phase08IndexerAlertRoutingStatus = "ready" | "blocked";

export interface Phase08IndexerAlertRoute {
  routeId: string;
  minimumSeverity: Phase18TelemetrySeverity;
  enabled: boolean;
}

export interface Phase08IndexerAlertRoutingInput {
  alertingConfigured: boolean;
  routes: readonly Phase08IndexerAlertRoute[];
  telemetryReports: readonly Phase18TelemetryReport[];
}

export interface Phase08IndexerAlertContextSummary {
  status?: string;
  blockerCount: number;
  warningCount: number;
  queryPath?: string;
  statusCode?: number;
  latencyMs?: number;
}

export interface Phase08IndexerRoutedAlert {
  authority: typeof NON_CANONICAL_AUTHORITY;
  routeId: string;
  classification: string;
  severity: Phase18TelemetrySeverity;
  message: string;
  fingerprint: string;
  contextSummary: Phase08IndexerAlertContextSummary;
  settlementAuthority: false;
}

export interface Phase08IndexerAlertRoutingResult {
  schemaVersion: "phase08.indexer.alert_routing.v1";
  authority: typeof NON_CANONICAL_AUTHORITY;
  status: Phase08IndexerAlertRoutingStatus;
  checks: string[];
  blockers: string[];
  warnings: string[];
  routedAlerts: Phase08IndexerRoutedAlert[];
  droppedReportCount: number;
}

export function routePhase08IndexerAlerts(
  input: Phase08IndexerAlertRoutingInput,
): Phase08IndexerAlertRoutingResult {
  const checks: string[] = [];
  const blockers: string[] = [];
  const warnings: string[] = [];
  const enabledRoutes = input.routes.filter((route) => route.enabled);
  const validReports: Phase18TelemetryReport[] = [];
  let droppedReportCount = 0;

  if (!input.alertingConfigured) blockers.push("alerting_not_configured");
  else checks.push("alerting_configured");

  if (enabledRoutes.length === 0) blockers.push("alert_route_not_configured");
  else checks.push("alert_route_configured");

  for (const report of input.telemetryReports) {
    const validationErrors = validateTelemetryPayload(report);
    if (validationErrors.length > 0) {
      warnings.push(`telemetry_report_rejected_by_privacy_gate:${report.classification || "unknown"}`);
      droppedReportCount += 1;
      continue;
    }

    if (!PHASE08_INDEXER_TELEMETRY_CLASSIFICATIONS.has(report.classification)) {
      warnings.push(`unsupported_telemetry_classification:${report.classification}`);
      droppedReportCount += 1;
      continue;
    }

    validReports.push(report);
  }

  if (validReports.length > 0) checks.push("phase08_indexer_telemetry_validated");

  const routedAlerts =
    blockers.length > 0
      ? []
      : validReports.flatMap((report) => routeReport(report, enabledRoutes, warnings));

  return {
    schemaVersion: "phase08.indexer.alert_routing.v1",
    authority: NON_CANONICAL_AUTHORITY,
    status: blockers.length === 0 ? "ready" : "blocked",
    checks,
    blockers,
    warnings,
    routedAlerts,
    droppedReportCount,
  };
}

export function isPhase08IndexerAlertRouterCanonicalAuthority(): false {
  return false;
}

function routeReport(
  report: Phase18TelemetryReport,
  routes: readonly Phase08IndexerAlertRoute[],
  warnings: string[],
): Phase08IndexerRoutedAlert[] {
  const matchingRoutes = routes.filter(
    (route) => SEVERITY_RANK[report.severity] >= SEVERITY_RANK[route.minimumSeverity],
  );
  if (matchingRoutes.length === 0) {
    warnings.push(`telemetry_report_below_route_threshold:${report.classification}`);
  }

  return matchingRoutes.map((route) => ({
    authority: NON_CANONICAL_AUTHORITY,
    routeId: route.routeId,
    classification: report.classification,
    severity: report.severity,
    message: report.message,
    fingerprint: fingerprintReport(report),
    contextSummary: summarizeContext(report.context),
    settlementAuthority: false,
  }));
}

function fingerprintReport(report: Phase18TelemetryReport): string {
  const status = stringContext(report.context.status) ?? "unknown";
  const firstBlocker = stringArrayContext(report.context.blockers)[0] ?? "none";
  const firstWarning = stringArrayContext(report.context.warnings)[0] ?? "none";
  return [report.classification, report.severity, status, firstBlocker, firstWarning].join(":");
}

function summarizeContext(context: Record<string, unknown>): Phase08IndexerAlertContextSummary {
  return {
    status: stringContext(context.status),
    blockerCount: stringArrayContext(context.blockers).length,
    warningCount: stringArrayContext(context.warnings).length,
    queryPath: stringContext(context.query_path),
    statusCode: numberContext(context.status_code),
    latencyMs: numberContext(context.latency_ms),
  };
}

function stringContext(value: unknown): string | undefined {
  return typeof value === "string" && value.length > 0 ? value : undefined;
}

function numberContext(value: unknown): number | undefined {
  return typeof value === "number" && Number.isFinite(value) ? value : undefined;
}

function stringArrayContext(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string");
}
