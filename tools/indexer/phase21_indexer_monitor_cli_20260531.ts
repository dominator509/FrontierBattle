import { writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import {
  PHASE08_VERIFIED_CANON_SYNC_PATH,
  type Phase08VerifiedCanonSyncHttpRequest,
  type Phase08VerifiedCanonSyncHttpResponse,
} from "../../indexer/api/phase08_verified_canon_sync_endpoint_20260524";
import { PHASE21_SETTLEMENT_SYNC_PATH } from "../../indexer/api/phase21_settlement_sync_endpoint_20260531";
import {
  PHASE21_TITLES_BY_OWNER_PATH,
  PHASE21_TITLE_GET_PATH,
  type Phase21TitleGetResponseBody,
  type Phase21TitlesByOwnerResponseBody,
} from "../../indexer/api/phase21_title_sync_endpoint_20260604";
import {
  PHASE13_GOVERNANCE_PROPOSAL_PATH,
  PHASE13_GOVERNANCE_SYNC_PATH,
  PHASE13_GOVERNANCE_VOTES_PATH,
  type Phase13GovernanceProposalResponseBody,
  type Phase13GovernanceVotesResponseBody,
} from "../../indexer/api/phase13_governance_sync_endpoint_20260608";
import {
  PHASE08_INDEXER_HEALTH_PATH,
  type Phase08IndexerHealthResponseBody,
} from "../../indexer/observability/phase08_indexer_health_endpoint_20260524";
import {
  Phase08IndexerQueryLatencyProbe,
  type Phase08IndexerQueryLatencyReport,
} from "../../indexer/observability/phase08_indexer_query_latency_probe_20260524";
import {
  routePhase08IndexerAlerts,
  type Phase08IndexerAlertRoutingResult,
} from "../../indexer/observability/phase08_indexer_alert_router_20260524";
import { acceptTelemetryReport, type Phase18TelemetryReport, type Phase18TelemetrySeverity } from "../../telemetry/backend/phase18_telemetry_ingest_api_20260521";
import {
  PHASE21_SETTLEMENT_VALIDATOR_HEALTH_PATH,
  type Phase21SettlementValidatorHealthBody,
} from "../settlement/phase21_settlement_validator_http_server_20260531";

export interface Phase21IndexerMonitorReport {
  schemaVersion: "phase21.indexer_monitor.v1";
  authority: "non_canonical_indexer_monitor";
  canonicalAuthority: false;
  status: "passed" | "degraded" | "failed" | "blocked";
  targetBaseUrlRedacted: string;
  settlementValidatorBaseUrlRedacted?: string;
  checks: string[];
  blockers: string[];
  warnings: string[];
  health: Phase21IndexerHealthProbeReport;
  settlementValidatorHealth?: Phase21SettlementValidatorHealthProbeReport;
  phase08CanonSyncLatency?: Phase08IndexerQueryLatencyReport;
  phase21SettlementSyncLatency?: Phase08IndexerQueryLatencyReport;
  phase21TitleGetLatency?: Phase08IndexerQueryLatencyReport;
  phase21TitlesByOwnerLatency?: Phase08IndexerQueryLatencyReport;
  phase13GovernanceSyncLatency?: Phase08IndexerQueryLatencyReport;
  phase13GovernanceProposalLatency?: Phase08IndexerQueryLatencyReport;
  phase13GovernanceVotesLatency?: Phase08IndexerQueryLatencyReport;
  expectedTitleData?: Phase21ExpectedTitleDataProbeReport;
  expectedGovernanceData?: Phase21ExpectedGovernanceDataProbeReport;
  alertRouting: Phase08IndexerAlertRoutingResult;
  routedAlertCount: number;
}

export interface Phase21IndexerHealthProbeReport {
  endpoint: typeof PHASE08_INDEXER_HEALTH_PATH;
  statusCode: number;
  readyForTraffic: boolean;
  healthStatus?: string;
  telemetryAccepted: boolean;
  checks: string[];
  blockers: string[];
  warnings: string[];
  telemetry?: Phase18TelemetryReport;
}

export interface Phase21SettlementValidatorHealthProbeReport {
  endpoint: typeof PHASE21_SETTLEMENT_VALIDATOR_HEALTH_PATH;
  statusCode: number;
  readyForTraffic: boolean;
  policyLoaded: boolean;
  checks: string[];
  blockers: string[];
  warnings: string[];
}

export interface Phase21ExpectedTitleDataProbeReport {
  titleId: string;
  owner: string;
  getFound: boolean;
  ownerFound: boolean;
  checks: string[];
  blockers: string[];
  warnings: string[];
}

export interface Phase21ExpectedGovernanceDataProbeReport {
  proposalId: string;
  voter?: string;
  proposalFound: boolean;
  voteFound: boolean;
  checks: string[];
  blockers: string[];
  warnings: string[];
}

export interface Phase21IndexerMonitorIo {
  requestJson(request: Phase21IndexerMonitorHttpRequest): Promise<Phase21IndexerMonitorHttpResponse>;
  writeText(path: string, text: string): Promise<void>;
  stdout(text: string): void;
  stderr(text: string): void;
  env: Record<string, string | undefined>;
  now(): number;
}

export interface Phase21IndexerMonitorHttpRequest {
  method: string;
  url: string;
  body?: unknown;
}

export interface Phase21IndexerMonitorHttpResponse {
  statusCode: number;
  headers: Record<string, string>;
  body: unknown;
}

interface ParsedArgs {
  baseUrl?: string;
  settlementValidatorBaseUrl?: string;
  chainId: number;
  warnAfterMs: number;
  failAfterMs: number;
  alertRouteId: string;
  alertMinimumSeverity: Phase18TelemetrySeverity;
  expectedTitleId?: string;
  expectedTitleOwner?: string;
  expectedGovernanceProposalId?: string;
  expectedGovernanceVoter?: string;
  outputPath?: string;
  pretty: boolean;
}

const DEFAULT_CHAIN_ID = 84532;
const DEFAULT_WARN_AFTER_MS = 500;
const DEFAULT_FAIL_AFTER_MS = 2_000;
const DEFAULT_ALERT_ROUTE_ID = "indexer-ops";
const USAGE = [
  "Usage: npm run indexer:monitor -- [--base-url <url>] [--settlement-validator-base-url <url>] [--chain-id <id>] [--warn-after-ms <ms>] [--fail-after-ms <ms>] [--alert-route-id <id>] [--alert-min-severity <severity>] [--expect-title-id <bytes32> --expect-title-owner <address>] [--expect-governance-proposal-id <bytes32> [--expect-governance-voter <address>]] [--out <report.json>] [--pretty]",
  "",
  "Environment fallback:",
  "  INDEXER_BASE_URL",
  "  SETTLEMENT_VALIDATOR_BASE_URL",
].join("\n");
const SEVERITIES = new Set<Phase18TelemetrySeverity>(["info", "warning", "error", "critical", "fatal"]);

export async function runPhase21IndexerMonitorCli(
  args: readonly string[],
  io: Phase21IndexerMonitorIo = nodeIo,
): Promise<Phase21IndexerMonitorReport> {
  const parsed = parseArgs(args, io.env);
  const baseUrl = parsed.baseUrl ?? io.env.INDEXER_BASE_URL;
  const settlementValidatorBaseUrl = parsed.settlementValidatorBaseUrl ?? io.env.SETTLEMENT_VALIDATOR_BASE_URL;
  const report = await buildPhase21IndexerMonitorReport(
    {
      baseUrl,
      settlementValidatorBaseUrl,
      chainId: parsed.chainId,
      warnAfterMs: parsed.warnAfterMs,
      failAfterMs: parsed.failAfterMs,
      alertRouteId: parsed.alertRouteId,
      alertMinimumSeverity: parsed.alertMinimumSeverity,
      expectedTitleId: parsed.expectedTitleId,
      expectedTitleOwner: parsed.expectedTitleOwner,
      expectedGovernanceProposalId: parsed.expectedGovernanceProposalId,
      expectedGovernanceVoter: parsed.expectedGovernanceVoter,
    },
    io,
  );
  const json = `${JSON.stringify(report, null, parsed.pretty ? 2 : 0)}\n`;
  if (parsed.outputPath) await io.writeText(parsed.outputPath, json);
  else io.stdout(json);
  if (report.status !== "passed") {
    io.stderr(`Phase 21 indexer monitor ${report.status}: ${report.blockers.join(", ")}\n`);
  }
  return report;
}

export async function buildPhase21IndexerMonitorReport(
  input: {
    baseUrl?: string;
    settlementValidatorBaseUrl?: string;
    chainId: number;
    warnAfterMs: number;
    failAfterMs: number;
    alertRouteId: string;
    alertMinimumSeverity: Phase18TelemetrySeverity;
    expectedTitleId?: string;
    expectedTitleOwner?: string;
    expectedGovernanceProposalId?: string;
    expectedGovernanceVoter?: string;
  },
  io: Pick<Phase21IndexerMonitorIo, "requestJson" | "now">,
): Promise<Phase21IndexerMonitorReport> {
  const checks: string[] = [];
  const blockers: string[] = [];
  const warnings: string[] = ["indexer_monitor_is_not_canonical_chain_or_database_authority"];
  const telemetryReports: Phase18TelemetryReport[] = [];

  if (!input.baseUrl) {
    blockers.push("indexer_base_url_not_configured");
    const alertRouting = routePhase08IndexerAlerts({
      alertingConfigured: false,
      routes: [],
      telemetryReports: [],
    });
    return {
      schemaVersion: "phase21.indexer_monitor.v1",
      authority: "non_canonical_indexer_monitor",
      canonicalAuthority: false,
      status: "blocked",
      targetBaseUrlRedacted: "",
      checks,
      blockers,
      warnings,
      health: emptyHealthReport("health_endpoint_not_checked"),
      alertRouting,
      routedAlertCount: 0,
    };
  }

  checks.push("indexer_base_url_configured");
  const baseUrl = normalizeBaseUrl(input.baseUrl);
  const settlementValidatorBaseUrl = input.settlementValidatorBaseUrl
    ? normalizeBaseUrl(input.settlementValidatorBaseUrl)
    : undefined;
  const health = await probeHealth(baseUrl, io);
  checks.push(...health.checks);
  blockers.push(...health.blockers);
  warnings.push(...health.warnings);
  if (health.telemetry) telemetryReports.push(health.telemetry);

  const settlementValidatorHealth = settlementValidatorBaseUrl
    ? await probeSettlementValidatorHealth(settlementValidatorBaseUrl, io)
    : undefined;
  if (settlementValidatorHealth) {
    checks.push("settlement_validator_base_url_configured", ...settlementValidatorHealth.checks);
    blockers.push(...settlementValidatorHealth.blockers);
    warnings.push(...settlementValidatorHealth.warnings);
  } else {
    checks.push("settlement_validator_health_optional_not_configured");
  }

  const phase08CanonSyncLatency = await probeQueryLatency({
    baseUrl,
    io,
    request: {
      method: "POST",
      path: PHASE08_VERIFIED_CANON_SYNC_PATH,
      body: {
        clientVersion: "phase21-indexer-monitor",
        schemaVersion: "phase08.sync.v1",
        localCanonVersion: "phase08-empty",
        chainId: input.chainId,
      },
    },
    warnAfterMs: input.warnAfterMs,
    failAfterMs: input.failAfterMs,
  });
  telemetryReports.push(phase08CanonSyncLatency.telemetry);

  const phase21SettlementSyncLatency = await probeQueryLatency({
    baseUrl,
    io,
    request: {
      method: "POST",
      path: PHASE21_SETTLEMENT_SYNC_PATH,
      body: {
        chainId: input.chainId,
        fromVersion: "phase21-settlement-empty",
      },
    },
    warnAfterMs: input.warnAfterMs,
    failAfterMs: input.failAfterMs,
  });
  telemetryReports.push(phase21SettlementSyncLatency.telemetry);

  const titleIdForProbe = input.expectedTitleId ?? "0x0000000000000000000000000000000000000000000000000000000000000000";
  const ownerForProbe = input.expectedTitleOwner ?? "0x0000000000000000000000000000000000000000";
  const phase21TitleGetProbe = await probeQueryLatencyWithBody({
    baseUrl,
    io,
    request: {
      method: "POST",
      path: PHASE21_TITLE_GET_PATH,
      body: {
        chainId: input.chainId,
        titleId: titleIdForProbe,
      },
    },
    warnAfterMs: input.warnAfterMs,
    failAfterMs: input.failAfterMs,
  });
  telemetryReports.push(phase21TitleGetProbe.report.telemetry);

  const phase21TitlesByOwnerProbe = await probeQueryLatencyWithBody({
    baseUrl,
    io,
    request: {
      method: "POST",
      path: PHASE21_TITLES_BY_OWNER_PATH,
      body: {
        chainId: input.chainId,
        owner: ownerForProbe,
      },
    },
    warnAfterMs: input.warnAfterMs,
    failAfterMs: input.failAfterMs,
  });
  telemetryReports.push(phase21TitlesByOwnerProbe.report.telemetry);

  const proposalIdForProbe =
    input.expectedGovernanceProposalId ?? "0x0000000000000000000000000000000000000000000000000000000000000000";
  const phase13GovernanceSyncProbe = await probeQueryLatency({
    baseUrl,
    io,
    request: {
      method: "POST",
      path: PHASE13_GOVERNANCE_SYNC_PATH,
      body: {
        chainId: input.chainId,
        fromVersion: "phase13-governance-empty",
      },
    },
    warnAfterMs: input.warnAfterMs,
    failAfterMs: input.failAfterMs,
  });
  telemetryReports.push(phase13GovernanceSyncProbe.telemetry);

  const phase13GovernanceProposalProbe = await probeQueryLatencyWithBody({
    baseUrl,
    io,
    request: {
      method: "POST",
      path: PHASE13_GOVERNANCE_PROPOSAL_PATH,
      body: {
        chainId: input.chainId,
        proposalId: proposalIdForProbe,
      },
    },
    warnAfterMs: input.warnAfterMs,
    failAfterMs: input.failAfterMs,
  });
  telemetryReports.push(phase13GovernanceProposalProbe.report.telemetry);

  const phase13GovernanceVotesProbe = await probeQueryLatencyWithBody({
    baseUrl,
    io,
    request: {
      method: "POST",
      path: PHASE13_GOVERNANCE_VOTES_PATH,
      body: {
        chainId: input.chainId,
        proposalId: proposalIdForProbe,
      },
    },
    warnAfterMs: input.warnAfterMs,
    failAfterMs: input.failAfterMs,
  });
  telemetryReports.push(phase13GovernanceVotesProbe.report.telemetry);

  const expectedTitleData =
    input.expectedTitleId && input.expectedTitleOwner
      ? evaluateExpectedTitleData({
          titleId: input.expectedTitleId,
          owner: input.expectedTitleOwner,
          titleGetBody: phase21TitleGetProbe.body,
          titlesByOwnerBody: phase21TitlesByOwnerProbe.body,
        })
      : undefined;
  if (expectedTitleData) {
    checks.push(...expectedTitleData.checks);
    blockers.push(...expectedTitleData.blockers);
    warnings.push(...expectedTitleData.warnings);
  } else {
    checks.push("phase21_title_expected_data_optional_not_configured");
  }

  const expectedGovernanceData = input.expectedGovernanceProposalId
    ? evaluateExpectedGovernanceData({
        proposalId: input.expectedGovernanceProposalId,
        voter: input.expectedGovernanceVoter,
        proposalBody: phase13GovernanceProposalProbe.body,
        votesBody: phase13GovernanceVotesProbe.body,
      })
    : undefined;
  if (expectedGovernanceData) {
    checks.push(...expectedGovernanceData.checks);
    blockers.push(...expectedGovernanceData.blockers);
    warnings.push(...expectedGovernanceData.warnings);
  } else {
    checks.push("phase13_governance_expected_data_optional_not_configured");
  }

  const alertRouting = routePhase08IndexerAlerts({
    alertingConfigured: true,
    routes: [
      {
        routeId: input.alertRouteId,
        minimumSeverity: input.alertMinimumSeverity,
        enabled: true,
      },
    ],
    telemetryReports,
  });

  blockers.push(...alertRouting.blockers.map((blocker) => `alert:${blocker}`));
  warnings.push(...alertRouting.warnings.map((warning) => `alert:${warning}`));
  collectLatencyStatus("phase08_canon_sync", phase08CanonSyncLatency, checks, blockers, warnings);
  collectLatencyStatus("phase21_settlement_sync", phase21SettlementSyncLatency, checks, blockers, warnings);
  collectLatencyStatus("phase21_title_get", phase21TitleGetProbe.report, checks, blockers, warnings);
  collectLatencyStatus("phase21_titles_by_owner", phase21TitlesByOwnerProbe.report, checks, blockers, warnings);
  collectLatencyStatus("phase13_governance_sync", phase13GovernanceSyncProbe, checks, blockers, warnings);
  collectLatencyStatus("phase13_governance_proposal", phase13GovernanceProposalProbe.report, checks, blockers, warnings);
  collectLatencyStatus("phase13_governance_votes", phase13GovernanceVotesProbe.report, checks, blockers, warnings);

  return {
    schemaVersion: "phase21.indexer_monitor.v1",
    authority: "non_canonical_indexer_monitor",
    canonicalAuthority: false,
    status: chooseStatus(blockers, warnings, [
      phase08CanonSyncLatency.status,
      phase21SettlementSyncLatency.status,
      phase21TitleGetProbe.report.status,
      phase21TitlesByOwnerProbe.report.status,
      phase13GovernanceSyncProbe.status,
      phase13GovernanceProposalProbe.report.status,
      phase13GovernanceVotesProbe.report.status,
    ]),
    targetBaseUrlRedacted: redactUrl(baseUrl),
    settlementValidatorBaseUrlRedacted: settlementValidatorBaseUrl ? redactUrl(settlementValidatorBaseUrl) : undefined,
    checks,
    blockers,
    warnings,
    health,
    settlementValidatorHealth,
    phase08CanonSyncLatency,
    phase21SettlementSyncLatency,
    phase21TitleGetLatency: phase21TitleGetProbe.report,
    phase21TitlesByOwnerLatency: phase21TitlesByOwnerProbe.report,
    phase13GovernanceSyncLatency: phase13GovernanceSyncProbe,
    phase13GovernanceProposalLatency: phase13GovernanceProposalProbe.report,
    phase13GovernanceVotesLatency: phase13GovernanceVotesProbe.report,
    expectedTitleData,
    expectedGovernanceData,
    alertRouting,
    routedAlertCount: alertRouting.routedAlerts.length,
  };
}

async function probeHealth(
  baseUrl: string,
  io: Pick<Phase21IndexerMonitorIo, "requestJson">,
): Promise<Phase21IndexerHealthProbeReport> {
  const response = await io.requestJson({ method: "GET", url: joinUrl(baseUrl, PHASE08_INDEXER_HEALTH_PATH) });
  const checks = ["health_endpoint_responded"];
  const blockers: string[] = [];
  const warnings: string[] = [];
  const body = isHealthResponseBody(response.body) ? response.body : undefined;
  const telemetry = body?.report.telemetry;
  const telemetryAccepted = telemetry ? acceptTelemetryReport(telemetry).accepted : false;

  if (!body) blockers.push("health_report_missing");
  else if (body.readyForTraffic) checks.push("health_endpoint_ready_for_traffic");
  else blockers.push(`health_endpoint_not_ready:${body.status}`);

  if (telemetryAccepted) checks.push("health_telemetry_accepted");
  else blockers.push("health_telemetry_rejected_or_missing");

  return {
    endpoint: PHASE08_INDEXER_HEALTH_PATH,
    statusCode: response.statusCode,
    readyForTraffic: body?.readyForTraffic ?? false,
    healthStatus: body?.status,
    telemetryAccepted,
    checks,
    blockers,
    warnings,
    telemetry,
  };
}

async function probeSettlementValidatorHealth(
  baseUrl: string,
  io: Pick<Phase21IndexerMonitorIo, "requestJson">,
): Promise<Phase21SettlementValidatorHealthProbeReport> {
  const response = await io.requestJson({
    method: "GET",
    url: joinUrl(baseUrl, PHASE21_SETTLEMENT_VALIDATOR_HEALTH_PATH),
  });
  const checks = ["settlement_validator_health_endpoint_responded"];
  const blockers: string[] = [];
  const warnings = ["settlement_validator_is_prebroadcast_not_chain_authority"];
  const body = isSettlementValidatorHealthResponseBody(response.body) ? response.body : undefined;

  if (!body) blockers.push("settlement_validator_health_report_missing");
  else {
    if (body.readyForTraffic) checks.push("settlement_validator_ready_for_traffic");
    else blockers.push("settlement_validator_not_ready_for_traffic");
    if (body.policyLoaded) checks.push("settlement_validator_policy_loaded");
    else blockers.push("settlement_validator_policy_not_configured");
    warnings.push(...body.warnings.map((warning) => `settlement_validator:${warning}`));
  }

  return {
    endpoint: PHASE21_SETTLEMENT_VALIDATOR_HEALTH_PATH,
    statusCode: response.statusCode,
    readyForTraffic: body?.readyForTraffic ?? false,
    policyLoaded: body?.policyLoaded ?? false,
    checks,
    blockers,
    warnings,
  };
}

async function probeQueryLatency(input: {
  baseUrl: string;
  io: Pick<Phase21IndexerMonitorIo, "requestJson" | "now">;
  request: Phase08VerifiedCanonSyncHttpRequest;
  warnAfterMs: number;
  failAfterMs: number;
}): Promise<Phase08IndexerQueryLatencyReport> {
  const endpoint = {
    handle: async (request: Phase08VerifiedCanonSyncHttpRequest): Promise<Phase08VerifiedCanonSyncHttpResponse> => {
      const response = await input.io.requestJson({
        method: request.method,
        url: joinUrl(input.baseUrl, request.path),
        body: request.body,
      });
      return {
        statusCode: response.statusCode,
        headers: response.headers,
        body: response.body as Phase08VerifiedCanonSyncHttpResponse["body"],
      };
    },
  };
  return new Phase08IndexerQueryLatencyProbe({
    endpoint,
    request: input.request,
    warnAfterMs: input.warnAfterMs,
    failAfterMs: input.failAfterMs,
    now: input.io.now,
  }).run();
}

async function probeQueryLatencyWithBody(input: {
  baseUrl: string;
  io: Pick<Phase21IndexerMonitorIo, "requestJson" | "now">;
  request: Phase08VerifiedCanonSyncHttpRequest;
  warnAfterMs: number;
  failAfterMs: number;
}): Promise<{ report: Phase08IndexerQueryLatencyReport; body: unknown }> {
  let body: unknown;
  const endpoint = {
    handle: async (request: Phase08VerifiedCanonSyncHttpRequest): Promise<Phase08VerifiedCanonSyncHttpResponse> => {
      const response = await input.io.requestJson({
        method: request.method,
        url: joinUrl(input.baseUrl, request.path),
        body: request.body,
      });
      body = response.body;
      return {
        statusCode: response.statusCode,
        headers: response.headers,
        body: response.body as Phase08VerifiedCanonSyncHttpResponse["body"],
      };
    },
  };
  const report = await new Phase08IndexerQueryLatencyProbe({
    endpoint,
    request: input.request,
    warnAfterMs: input.warnAfterMs,
    failAfterMs: input.failAfterMs,
    now: input.io.now,
  }).run();
  return { report, body };
}

function evaluateExpectedTitleData(input: {
  titleId: string;
  owner: string;
  titleGetBody: unknown;
  titlesByOwnerBody: unknown;
}): Phase21ExpectedTitleDataProbeReport {
  const titleId = input.titleId.toLowerCase();
  const owner = input.owner.toLowerCase();
  const checks: string[] = [];
  const blockers: string[] = [];
  const warnings = ["phase21_expected_title_mirror_is_monitor_probe_not_canonical"];
  const titleGet = isTitleGetResponseBody(input.titleGetBody) ? input.titleGetBody : undefined;
  const titlesByOwner = isTitlesByOwnerResponseBody(input.titlesByOwnerBody) ? input.titlesByOwnerBody : undefined;
  const getFound = titleGet?.found === true && titleGet.title?.titleId.toLowerCase() === titleId;
  const ownerMatches = getFound && titleGet?.title?.owner.toLowerCase() === owner;
  const ownerFound =
    titlesByOwner?.titles.some((title) => title.titleId.toLowerCase() === titleId && title.owner.toLowerCase() === owner) ??
    false;

  if (!titleGet) blockers.push("phase21_expected_title_get_response_invalid");
  else if (getFound && ownerMatches) checks.push("phase21_expected_title_mirror_visible");
  else blockers.push("phase21_expected_title_mirror_missing");

  if (!titlesByOwner) blockers.push("phase21_expected_titles_by_owner_response_invalid");
  else if (ownerFound) checks.push("phase21_expected_title_owner_mirror_visible");
  else blockers.push("phase21_expected_title_owner_mirror_missing");

  return { titleId, owner, getFound: getFound && ownerMatches, ownerFound, checks, blockers, warnings };
}

function evaluateExpectedGovernanceData(input: {
  proposalId: string;
  voter?: string;
  proposalBody: unknown;
  votesBody: unknown;
}): Phase21ExpectedGovernanceDataProbeReport {
  const proposalId = input.proposalId.toLowerCase();
  const voter = input.voter?.toLowerCase();
  const checks: string[] = [];
  const blockers: string[] = [];
  const warnings = ["phase13_expected_governance_mirror_is_monitor_probe_not_activation_or_canon"];
  const proposalResponse = isGovernanceProposalResponseBody(input.proposalBody) ? input.proposalBody : undefined;
  const votesResponse = isGovernanceVotesResponseBody(input.votesBody) ? input.votesBody : undefined;
  const proposalFound =
    proposalResponse?.found === true && proposalResponse.proposal?.proposalId.toLowerCase() === proposalId;
  const voteFound =
    !voter ||
    (votesResponse?.votes.some((vote) => vote.voter.toLowerCase() === voter && vote.canonicalAuthority === false) ?? false);

  if (!proposalResponse) blockers.push("phase13_expected_governance_proposal_response_invalid");
  else if (proposalFound) checks.push("phase13_expected_governance_proposal_mirror_visible");
  else blockers.push("phase13_expected_governance_proposal_mirror_missing");

  if (!votesResponse) blockers.push("phase13_expected_governance_votes_response_invalid");
  else if (voteFound) checks.push(voter ? "phase13_expected_governance_vote_mirror_visible" : "phase13_governance_votes_probe_valid");
  else blockers.push("phase13_expected_governance_vote_mirror_missing");

  return { proposalId, voter, proposalFound, voteFound, checks, blockers, warnings };
}

function collectLatencyStatus(
  prefix: string,
  report: Phase08IndexerQueryLatencyReport,
  checks: string[],
  blockers: string[],
  warnings: string[],
): void {
  if (report.status === "passed") checks.push(`${prefix}_latency_passed`);
  else if (report.status === "degraded") warnings.push(`${prefix}_latency_degraded`);
  else blockers.push(`${prefix}_latency_failed`);
}

function emptyHealthReport(reason: string): Phase21IndexerHealthProbeReport {
  return {
    endpoint: PHASE08_INDEXER_HEALTH_PATH,
    statusCode: 0,
    readyForTraffic: false,
    telemetryAccepted: false,
    checks: [],
    blockers: [reason],
    warnings: [],
  };
}

function chooseStatus(
  blockers: readonly string[],
  warnings: readonly string[],
  latencyStatuses: readonly ("passed" | "degraded" | "failed")[],
): "passed" | "degraded" | "failed" | "blocked" {
  if (blockers.includes("indexer_base_url_not_configured")) return "blocked";
  if (blockers.length > 0 || latencyStatuses.includes("failed")) return "failed";
  const operationalWarnings = warnings.filter((warning) => !isAuthorityBoundaryWarning(warning));
  if (operationalWarnings.length > 0 || latencyStatuses.includes("degraded")) return "degraded";
  return "passed";
}

function isAuthorityBoundaryWarning(warning: string): boolean {
  return (
    warning === "indexer_monitor_is_not_canonical_chain_or_database_authority" ||
    warning === "phase21_expected_title_mirror_is_monitor_probe_not_canonical" ||
    warning === "phase13_expected_governance_mirror_is_monitor_probe_not_activation_or_canon" ||
    warning === "settlement_validator_is_prebroadcast_not_chain_authority" ||
    warning === "settlement_validator:settlement_validator_http_service_is_prebroadcast_not_chain_authority"
  );
}

function parseArgs(args: readonly string[], env: Record<string, string | undefined>): ParsedArgs {
  const parsed: ParsedArgs = {
    baseUrl: env.INDEXER_BASE_URL,
    chainId: DEFAULT_CHAIN_ID,
    warnAfterMs: DEFAULT_WARN_AFTER_MS,
    failAfterMs: DEFAULT_FAIL_AFTER_MS,
    alertRouteId: DEFAULT_ALERT_ROUTE_ID,
    alertMinimumSeverity: "warning",
    pretty: false,
  };

  for (let index = 0; index < args.length; index++) {
    const arg = args[index];
    if (arg === "--help" || arg === "-h") throw new CliUsageError(USAGE);
    if (arg === "--pretty") {
      parsed.pretty = true;
      continue;
    }
    const value = args[index + 1];
    if (!value || value.startsWith("--")) throw new CliUsageError(`Missing value for ${arg}\n\n${USAGE}`);
    if (arg === "--base-url") parsed.baseUrl = value;
    else if (arg === "--settlement-validator-base-url") parsed.settlementValidatorBaseUrl = value;
    else if (arg === "--chain-id") parsed.chainId = parsePositiveInteger(value, "chain-id");
    else if (arg === "--warn-after-ms") parsed.warnAfterMs = parseNonNegativeInteger(value, "warn-after-ms");
    else if (arg === "--fail-after-ms") parsed.failAfterMs = parseNonNegativeInteger(value, "fail-after-ms");
    else if (arg === "--alert-route-id") parsed.alertRouteId = value;
    else if (arg === "--alert-min-severity") parsed.alertMinimumSeverity = parseSeverity(value);
    else if (arg === "--expect-title-id") parsed.expectedTitleId = parseBytes32(value, "expect-title-id");
    else if (arg === "--expect-title-owner") parsed.expectedTitleOwner = parseAddress(value, "expect-title-owner");
    else if (arg === "--expect-governance-proposal-id") {
      parsed.expectedGovernanceProposalId = parseBytes32(value, "expect-governance-proposal-id");
    } else if (arg === "--expect-governance-voter") {
      parsed.expectedGovernanceVoter = parseAddress(value, "expect-governance-voter");
    }
    else if (arg === "--out") parsed.outputPath = value;
    else throw new CliUsageError(`Unknown argument: ${arg}\n\n${USAGE}`);
    index++;
  }

  if (parsed.failAfterMs < parsed.warnAfterMs) {
    throw new CliUsageError("fail-after-ms must be greater than or equal to warn-after-ms");
  }
  if ((parsed.expectedTitleId && !parsed.expectedTitleOwner) || (!parsed.expectedTitleId && parsed.expectedTitleOwner)) {
    throw new CliUsageError("--expect-title-id and --expect-title-owner must be provided together");
  }
  if (parsed.expectedGovernanceVoter && !parsed.expectedGovernanceProposalId) {
    throw new CliUsageError("--expect-governance-voter requires --expect-governance-proposal-id");
  }
  return parsed;
}

function parseSeverity(value: string): Phase18TelemetrySeverity {
  if (!SEVERITIES.has(value as Phase18TelemetrySeverity)) {
    throw new CliUsageError(`Invalid alert severity: ${value}`);
  }
  return value as Phase18TelemetrySeverity;
}

function parsePositiveInteger(value: string, name: string): number {
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed <= 0) throw new CliUsageError(`${name} must be a positive integer`);
  return parsed;
}

function parseNonNegativeInteger(value: string, name: string): number {
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < 0) throw new CliUsageError(`${name} must be a non-negative integer`);
  return parsed;
}

function parseBytes32(value: string, name: string): string {
  const normalized = value.toLowerCase();
  if (!/^0x[0-9a-f]{64}$/.test(normalized)) throw new CliUsageError(`${name} must be a bytes32 hex value`);
  return normalized;
}

function parseAddress(value: string, name: string): string {
  const normalized = value.toLowerCase();
  if (!/^0x[0-9a-f]{40}$/.test(normalized)) throw new CliUsageError(`${name} must be a 0x address`);
  return normalized;
}

function isHealthResponseBody(value: unknown): value is Phase08IndexerHealthResponseBody {
  if (!value || typeof value !== "object") return false;
  const body = value as Partial<Phase08IndexerHealthResponseBody>;
  return (
    body.authority === "non_canonical_indexer_health_endpoint" &&
    body.endpoint === PHASE08_INDEXER_HEALTH_PATH &&
    typeof body.status === "string" &&
    typeof body.readyForTraffic === "boolean" &&
    typeof body.report === "object" &&
    body.report !== null
  );
}

function isSettlementValidatorHealthResponseBody(value: unknown): value is Phase21SettlementValidatorHealthBody {
  if (!value || typeof value !== "object") return false;
  const body = value as Partial<Phase21SettlementValidatorHealthBody>;
  return (
    body.authority === "non_canonical_settlement_validator_http_service" &&
    body.endpoint === PHASE21_SETTLEMENT_VALIDATOR_HEALTH_PATH &&
    typeof body.readyForTraffic === "boolean" &&
    typeof body.policyLoaded === "boolean" &&
    body.canonicalAuthority === false &&
    Array.isArray(body.checks) &&
    Array.isArray(body.blockers) &&
    Array.isArray(body.warnings)
  );
}

function isTitleGetResponseBody(value: unknown): value is Phase21TitleGetResponseBody {
  if (!value || typeof value !== "object") return false;
  const body = value as Partial<Phase21TitleGetResponseBody>;
  return (
    body.authority === "non_canonical_title_indexer_api" &&
    body.endpoint === PHASE21_TITLE_GET_PATH &&
    body.canonicalAuthority === false &&
    typeof body.found === "boolean" &&
    Array.isArray(body.warnings)
  );
}

function isTitlesByOwnerResponseBody(value: unknown): value is Phase21TitlesByOwnerResponseBody {
  if (!value || typeof value !== "object") return false;
  const body = value as Partial<Phase21TitlesByOwnerResponseBody>;
  return (
    body.authority === "non_canonical_title_indexer_api" &&
    body.endpoint === PHASE21_TITLES_BY_OWNER_PATH &&
    body.canonicalAuthority === false &&
    Array.isArray(body.titles) &&
    Array.isArray(body.warnings)
  );
}

function isGovernanceProposalResponseBody(value: unknown): value is Phase13GovernanceProposalResponseBody {
  if (!value || typeof value !== "object") return false;
  const body = value as Partial<Phase13GovernanceProposalResponseBody>;
  return (
    body.authority === "non_canonical_governance_indexer_api" &&
    body.endpoint === PHASE13_GOVERNANCE_PROPOSAL_PATH &&
    body.canonicalAuthority === false &&
    body.activationAuthority === false &&
    typeof body.found === "boolean" &&
    Array.isArray(body.warnings)
  );
}

function isGovernanceVotesResponseBody(value: unknown): value is Phase13GovernanceVotesResponseBody {
  if (!value || typeof value !== "object") return false;
  const body = value as Partial<Phase13GovernanceVotesResponseBody>;
  return (
    body.authority === "non_canonical_governance_indexer_api" &&
    body.endpoint === PHASE13_GOVERNANCE_VOTES_PATH &&
    body.canonicalAuthority === false &&
    body.activationAuthority === false &&
    typeof body.proposalId === "string" &&
    Array.isArray(body.votes) &&
    Array.isArray(body.warnings)
  );
}

function normalizeBaseUrl(value: string): string {
  const url = new URL(value);
  url.pathname = url.pathname.replace(/\/+$/, "");
  url.search = "";
  url.hash = "";
  return url.toString().replace(/\/$/, "");
}

function joinUrl(baseUrl: string, path: string): string {
  return `${baseUrl}${path.startsWith("/") ? path : `/${path}`}`;
}

function redactUrl(value: string): string {
  try {
    const url = new URL(value);
    const auth = url.username || url.password ? "<redacted>@" : "";
    return `${url.protocol}//${auth}${url.host}${url.pathname.replace(/\/$/, "")}`;
  } catch {
    return "<redacted-url>";
  }
}

class CliUsageError extends Error {}

const nodeIo: Phase21IndexerMonitorIo = {
  requestJson: async (request) => {
    const response = await fetch(request.url, {
      method: request.method,
      headers: request.body === undefined ? undefined : { "content-type": "application/json" },
      body: request.body === undefined ? undefined : JSON.stringify(request.body),
    });
    const text = await response.text();
    return {
      statusCode: response.status,
      headers: Object.fromEntries(response.headers.entries()),
      body: text ? (JSON.parse(text) as unknown) : {},
    };
  },
  writeText: (path, text) => writeFile(path, text, "utf8"),
  stdout: (text) => process.stdout.write(text),
  stderr: (text) => process.stderr.write(text),
  env: process.env,
  now: () => Date.now(),
};

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  runPhase21IndexerMonitorCli(process.argv.slice(2)).then(
    (report) => {
      process.exitCode = report.status === "passed" || report.status === "degraded" ? 0 : 2;
    },
    (error) => {
      process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
      process.exitCode = error instanceof CliUsageError ? 2 : 1;
    },
  );
}
