import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import {
  PHASE08_VERIFIED_CANON_SYNC_PATH,
  type Phase08VerifiedCanonSyncHttpRequest,
  type Phase08VerifiedCanonSyncHttpResponse,
} from "../../indexer/api/phase08_verified_canon_sync_endpoint_20260524";
import {
  PHASE21_ECONOMY_BALANCE_PATH,
  PHASE21_SETTLEMENT_SYNC_PATH,
  type Phase21SettlementSyncResponseBody,
  type Phase21EconomyBalanceResponseBody,
} from "../../indexer/api/phase21_settlement_sync_endpoint_20260531";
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
  hostedDeployProofHeader?: string;
  hostedDeployProofEndpoint?: string;
  hostedDeployProofStatus?: "not_configured" | "configured_matched" | "configured_missing" | "configured_mismatch";
  hostedDeployProofValueConfigured?: boolean;
  hostedDeployProofMatched?: boolean;
  hostedDeployProofCheckedEndpoint?: string;
  hostedProfileMetadataConfigured?: boolean;
  hostedProfileMetadataParseError?: string;
  hostedDeployProofRequired?: boolean;
  hostedProfile?: string;
  hostedAuthHeaderName?: string;
  hostedAuthScheme?: string;
  hostedAuthTokenEnvConfigured?: boolean;
  hostedAuthTokenConfigured?: boolean;
  checks: string[];
  blockers: string[];
  warnings: string[];
  health: Phase21IndexerHealthProbeReport;
  settlementValidatorHealth?: Phase21SettlementValidatorHealthProbeReport;
  phase08CanonSyncLatency?: Phase08IndexerQueryLatencyReport;
  phase21SettlementSyncLatency?: Phase08IndexerQueryLatencyReport;
  phase21EconomyBalanceLatency?: Phase08IndexerQueryLatencyReport;
  phase21TitleGetLatency?: Phase08IndexerQueryLatencyReport;
  phase21TitlesByOwnerLatency?: Phase08IndexerQueryLatencyReport;
  phase13GovernanceSyncLatency?: Phase08IndexerQueryLatencyReport;
  phase13GovernanceProposalLatency?: Phase08IndexerQueryLatencyReport;
  phase13GovernanceVotesLatency?: Phase08IndexerQueryLatencyReport;
  expectedSettlementData?: Phase21ExpectedSettlementDataProbeReport;
  expectedEconomyData?: Phase21ExpectedEconomyDataProbeReport;
  expectedTitleData?: Phase21ExpectedTitleDataProbeReport;
  expectedGovernanceData?: Phase21ExpectedGovernanceDataProbeReport;
  alertRouting: Phase08IndexerAlertRoutingResult;
  routedAlertCount: number;
  reportHash: string;
}

export function computePhase21IndexerMonitorReportHash(
  report: Phase21IndexerMonitorReport | Omit<Phase21IndexerMonitorReport, "reportHash">,
): string {
  const unsigned = { ...report } as Partial<Phase21IndexerMonitorReport>;
  delete unsigned.reportHash;
  return stableHash(unsigned);
}

export interface Phase21IndexerHealthProbeReport {
  endpoint: typeof PHASE08_INDEXER_HEALTH_PATH;
  statusCode: number;
  headers: Record<string, string>;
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
  evidenceFound: boolean;
  voteFound: boolean;
  checks: string[];
  blockers: string[];
  warnings: string[];
}

export interface Phase21ExpectedSettlementDataProbeReport {
  settlementId: string;
  found: boolean;
  checks: string[];
  blockers: string[];
  warnings: string[];
}

export interface Phase21ExpectedEconomyDataProbeReport {
  account: string;
  assetId: string;
  expectedBalance: string;
  found: boolean;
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
  headers?: Record<string, string>;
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
  hosted: boolean;
  warnAfterMs: number;
  failAfterMs: number;
  alertRouteId: string;
  alertMinimumSeverity: Phase18TelemetrySeverity;
  expectedTitleId?: string;
  expectedTitleOwner?: string;
  expectedSettlementId?: string;
  expectedEconomyAccount?: string;
  expectedEconomyAssetId?: string;
  expectedEconomyBalance?: string;
  expectedGovernanceProposalId?: string;
  expectedGovernanceVoter?: string;
  outputPath?: string;
  hostedProfile?: string;
  hostedAuthHeaderName?: string;
  hostedAuthScheme?: string;
  hostedAuthTokenEnv?: string;
  hostedDeployProofHeader?: string;
  hostedDeployProofValue?: string;
  hostedDeployProofEndpoint?: string;
  hostedProfileMetadata?: string;
  hostedProfileExplicitlySet?: boolean;
  hostedProfileRequestedFromCli?: string;
  pretty: boolean;
}

const DEFAULT_CHAIN_ID = 84532;
const DEFAULT_WARN_AFTER_MS = 500;
const DEFAULT_FAIL_AFTER_MS = 2_000;
const DEFAULT_ALERT_ROUTE_ID = "indexer-ops";
const DEFAULT_HOSTED_PROFILE = "indexer-hosted-cli";
const USAGE = [
  "Usage: npm run indexer:monitor -- [--base-url <url>] [--settlement-validator-base-url <url>] [--chain-id <id>] [--warn-after-ms <ms>] [--fail-after-ms <ms>] [--alert-route-id <id>] [--alert-min-severity <severity>] [--expect-settlement-id <bytes32>] [--expect-economy-account <address> --expect-economy-asset-id <bytes32> --expect-economy-balance <uint>] [--expect-title-id <bytes32> --expect-title-owner <address>] [--expect-governance-proposal-id <bytes32> [--expect-governance-voter <address>]] [--hosted] [--hosted-profile <string>] [--hosted-profile-metadata <json-or-path>] [--hosted-auth-header <name>] [--hosted-auth-scheme <scheme>] [--hosted-auth-token-env <name>] [--hosted-deploy-proof-header <name>] [--hosted-deploy-proof-value <value>] [--hosted-deploy-proof-endpoint <path-or-url>] [--out <report.json>] [--pretty]",
  "",
  "Environment fallback:",
  "  INDEXER_BASE_URL",
  "  SETTLEMENT_VALIDATOR_BASE_URL",
  "  INDEXER_HOSTED_PROFILE",
  "  INDEXER_HOSTED_AUTH_HEADER_NAME",
  "  INDEXER_HOSTED_AUTH_SCHEME",
  "  INDEXER_HOSTED_AUTH_TOKEN_ENV",
  "  INDEXER_HOSTED_DEPLOY_PROOF_HEADER",
  "  INDEXER_HOSTED_DEPLOY_PROOF_VALUE",
  "  INDEXER_HOSTED_DEPLOY_PROOF_ENDPOINT",
  "  INDEXER_HOSTED_PROFILE_METADATA",
].join("\n");
const SEVERITIES = new Set<Phase18TelemetrySeverity>(["info", "warning", "error", "critical", "fatal"]);

export async function runPhase21IndexerMonitorCli(
  args: readonly string[],
  io: Phase21IndexerMonitorIo = nodeIo,
): Promise<Phase21IndexerMonitorReport> {
  const parsed = parseArgs(args, io.env);
  const baseUrl = parsed.baseUrl ?? io.env.INDEXER_BASE_URL;
  const settlementValidatorBaseUrl = parsed.settlementValidatorBaseUrl ?? io.env.SETTLEMENT_VALIDATOR_BASE_URL;
  const hostedMetadata = await resolveHostedProfileMetadata(
    parsed.hostedProfileMetadata ?? io.env.INDEXER_HOSTED_PROFILE_METADATA,
  );
  const hostedProfile =
    hostedMetadata.profileId ??
    parsed.hostedProfile ??
    io.env.INDEXER_HOSTED_PROFILE ??
    (parsed.hosted ? DEFAULT_HOSTED_PROFILE : undefined);
  const hostedAuthHeaderName =
    parsed.hostedAuthHeaderName ??
    hostedMetadata.hostedAuthHeaderName ??
    io.env.INDEXER_HOSTED_AUTH_HEADER_NAME ??
    (parsed.hosted ? "Authorization" : undefined);
  const hostedAuthScheme =
    parsed.hostedAuthScheme ??
    hostedMetadata.hostedAuthScheme ??
    io.env.INDEXER_HOSTED_AUTH_SCHEME ??
    (parsed.hosted ? "Bearer" : undefined);
  const hostedAuthTokenEnv =
    parsed.hostedAuthTokenEnv ??
    hostedMetadata.hostedAuthTokenEnv ??
    io.env.INDEXER_HOSTED_AUTH_TOKEN_ENV;
  const hostedAuthToken = hostedAuthTokenEnv ? io.env[hostedAuthTokenEnv] : undefined;
  const hostedDeployProofHeader =
    parsed.hostedDeployProofHeader ??
    hostedMetadata.hostedDeployProofHeader ??
    io.env.INDEXER_HOSTED_DEPLOY_PROOF_HEADER;
  const hostedDeployProofValue =
    parsed.hostedDeployProofValue ??
    hostedMetadata.hostedDeployProofValue ??
    io.env.INDEXER_HOSTED_DEPLOY_PROOF_VALUE;
  const hostedDeployProofEndpoint =
    trimOrUndefined(
      parsed.hostedDeployProofEndpoint ??
      hostedMetadata.hostedDeployProofEndpoint ??
      io.env.INDEXER_HOSTED_DEPLOY_PROOF_ENDPOINT ??
      PHASE08_INDEXER_HEALTH_PATH,
    ) || PHASE08_INDEXER_HEALTH_PATH;
  const hostedDeployProofRequired = hostedMetadata.requireHostedDeployProof;
  const report = await buildPhase21IndexerMonitorReport(
    {
      baseUrl,
      settlementValidatorBaseUrl,
      chainId: parsed.chainId,
      hosted: parsed.hosted,
      warnAfterMs: parsed.warnAfterMs,
      failAfterMs: parsed.failAfterMs,
      alertRouteId: parsed.alertRouteId,
      alertMinimumSeverity: parsed.alertMinimumSeverity,
      expectedTitleId: parsed.expectedTitleId,
      expectedTitleOwner: parsed.expectedTitleOwner,
      expectedSettlementId: parsed.expectedSettlementId,
      expectedEconomyAccount: parsed.expectedEconomyAccount,
      expectedEconomyAssetId: parsed.expectedEconomyAssetId,
      expectedEconomyBalance: parsed.expectedEconomyBalance,
      expectedGovernanceProposalId: parsed.expectedGovernanceProposalId,
      expectedGovernanceVoter: parsed.expectedGovernanceVoter,
      hostedProfile,
      hostedAuthHeaderName,
      hostedAuthScheme,
      hostedAuthTokenEnv,
      hostedAuthToken,
      hostedDeployProofHeader,
      hostedDeployProofValue,
      hostedDeployProofEndpoint,
      hostedDeployProofRequired,
      hostedProfileMetadataConfigured: hostedMetadata.metadataConfigured,
      hostedProfileMetadataParseError: hostedMetadata.parseError,
      hostedProfileMetadataProfileId: hostedMetadata.profileId,
      hostedProfileExplicitlySet: parsed.hostedProfileExplicitlySet ?? false,
      hostedProfileRequestedFromCli: parsed.hostedProfile,
      hostedAuthTokenEnvConfigured: hostedAuthTokenEnv !== undefined,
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
    hosted?: boolean;
    warnAfterMs: number;
    failAfterMs: number;
    alertRouteId: string;
    alertMinimumSeverity: Phase18TelemetrySeverity;
    expectedTitleId?: string;
    expectedTitleOwner?: string;
    expectedSettlementId?: string;
    expectedEconomyAccount?: string;
    expectedEconomyAssetId?: string;
    expectedEconomyBalance?: string;
    expectedGovernanceProposalId?: string;
    expectedGovernanceVoter?: string;
    hostedProfile?: string;
    hostedAuthHeaderName?: string;
    hostedAuthScheme?: string;
    hostedAuthTokenEnv?: string;
    hostedAuthToken?: string;
    hostedAuthTokenEnvConfigured?: boolean;
    hostedDeployProofHeader?: string;
    hostedDeployProofValue?: string;
    hostedDeployProofEndpoint?: string;
    hostedDeployProofValueConfigured?: boolean;
    hostedProfileMetadataConfigured?: boolean;
    hostedProfileMetadataParseError?: string;
    hostedProfileMetadataProfileId?: string;
    hostedProfileExplicitlySet?: boolean;
    hostedProfileRequestedFromCli?: string;
    hostedDeployProofRequired?: boolean;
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
    return finalizePhase21IndexerMonitorReport({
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
    });
  }

  checks.push("indexer_base_url_configured");
  const baseUrl = normalizeBaseUrl(input.baseUrl);
  const settlementValidatorBaseUrl = input.settlementValidatorBaseUrl
    ? normalizeBaseUrl(input.settlementValidatorBaseUrl)
    : undefined;
  const hostedMode = input.hosted ?? false;
  const hostedDeployProofHeader = trimOrUndefined(input.hostedDeployProofHeader);
  const hostedDeployProofValue = trimOrUndefined(input.hostedDeployProofValue);
  const hostedDeployProofEndpoint = trimOrUndefined(input.hostedDeployProofEndpoint) ?? PHASE08_INDEXER_HEALTH_PATH;
  const hostedDeployProofHeaderConfigured = hostedMode && hostedDeployProofHeader !== undefined;
  const hostedDeployProofValueConfigured = hostedDeployProofValue !== undefined;
  const hostedDeployProofConfigured = hostedMode && hostedDeployProofHeaderConfigured && hostedDeployProofValueConfigured;
  const hostedAuthTokenEnvConfigured = input.hostedAuthTokenEnvConfigured ?? input.hostedAuthTokenEnv !== undefined;
  const hostedDeployProofRequired = input.hostedDeployProofRequired ?? false;
  const hostedAuthHeaders = buildHostedAuthHeaders({
    hostedMode,
    headerName: hostedMode ? input.hostedAuthHeaderName : undefined,
    authScheme: hostedMode ? input.hostedAuthScheme : undefined,
    token: hostedMode ? input.hostedAuthToken : undefined,
  });

  if (hostedMode) {
    checks.push("phase21_hosted_indexer_monitor_mode");
    if (input.hostedProfileMetadataParseError) {
      blockers.push("phase21_hosted_indexer_monitor_hosted_profile_metadata_parse_error");
    }
    if (
      input.hostedProfileMetadataConfigured &&
      input.hostedProfileMetadataProfileId &&
      input.hostedProfileExplicitlySet &&
      input.hostedProfileRequestedFromCli &&
      input.hostedProfileMetadataProfileId !== input.hostedProfileRequestedFromCli
    ) {
      blockers.push("phase21_hosted_indexer_monitor_hosted_profile_metadata_mismatch");
    }
    if (!input.hostedProfile) blockers.push("phase21_hosted_indexer_monitor_hosted_profile_missing");
    else checks.push("phase21_hosted_indexer_monitor_hosted_profile_configured");

    if (!input.hostedAuthHeaderName) blockers.push("phase21_hosted_indexer_monitor_auth_header_name_missing");
    else checks.push("phase21_hosted_indexer_monitor_auth_header_name_configured");
    if (!input.hostedAuthScheme) blockers.push("phase21_hosted_indexer_monitor_auth_scheme_missing");
    else checks.push("phase21_hosted_indexer_monitor_auth_scheme_configured");
    if (!hostedAuthTokenEnvConfigured) blockers.push("phase21_hosted_indexer_monitor_auth_token_env_missing");
    else checks.push("phase21_hosted_indexer_monitor_auth_token_env_configured");
    if (!input.hostedAuthToken) blockers.push("phase21_hosted_indexer_monitor_auth_token_missing");
    else checks.push("phase21_hosted_indexer_monitor_auth_token_configured");
    if (hostedDeployProofRequired && !hostedDeployProofConfigured) {
      blockers.push("phase21_hosted_indexer_monitor_hosted_deploy_proof_header_value_or_none_required");
    } else if (hostedDeployProofHeaderConfigured !== hostedDeployProofValueConfigured) {
      blockers.push("phase21_hosted_indexer_monitor_hosted_deploy_proof_header_value_or_none_required");
    } else if (hostedDeployProofConfigured) {
      checks.push("phase21_hosted_indexer_monitor_hosted_deploy_proof_configured");
    } else {
      checks.push("phase21_hosted_indexer_monitor_hosted_deploy_proof_not_configured");
    }
  } else {
    checks.push("phase21_hosted_indexer_monitor_not_requested");
  }

  if (hostedMode) {
    validateHostedEndpointPosture("indexer", baseUrl, checks, blockers);
    if (settlementValidatorBaseUrl) {
      validateHostedEndpointPosture("settlement-validator", settlementValidatorBaseUrl, checks, blockers);
    }
  }

  const health = await probeHealth(baseUrl, io, hostedAuthHeaders);
  checks.push(...health.checks);
  blockers.push(...health.blockers);
  warnings.push(...health.warnings);
  if (health.telemetry) telemetryReports.push(health.telemetry);
  const hostedDeployProofBlockedByConfig = hostedMode
    && (input.hostedProfileMetadataParseError !== undefined || (hostedDeployProofRequired && !hostedDeployProofConfigured));
  const hostedDeployProof = evaluateHostedDeployProof({
    endpoint: "health",
    expectedHeader: hostedDeployProofHeader,
    expectedValue: hostedDeployProofValue,
    headers: health.headers,
    hostedMode,
    blocked: hostedDeployProofBlockedByConfig,
  });
  const hostedDeployProofFromEndpoint = await evaluateHostedDeployProofFromEndpoint({
    baseUrl,
    endpoint: hostedMode ? hostedDeployProofEndpoint : undefined,
    expectedHeader: hostedDeployProofHeader,
    expectedValue: hostedDeployProofValue,
    hostedMode,
    blocked: hostedDeployProofBlockedByConfig,
    io,
    requestHeaders: hostedAuthHeaders,
  });
  const resolvedHostedDeployProof = selectBestHostedDeployProofResult({
    requested: hostedDeployProof,
    endpointChecked: hostedDeployProofFromEndpoint,
  });
  checks.push(...resolvedHostedDeployProof.checks);
  blockers.push(...resolvedHostedDeployProof.blockers);
  warnings.push(...resolvedHostedDeployProof.warnings);

  const settlementValidatorHealth = settlementValidatorBaseUrl
    ? await probeSettlementValidatorHealth(settlementValidatorBaseUrl, io, hostedAuthHeaders)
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
    requestHeaders: hostedAuthHeaders,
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

  const phase21SettlementSyncProbe = await probeQueryLatencyWithBody({
    baseUrl,
    io,
    requestHeaders: hostedAuthHeaders,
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
  telemetryReports.push(phase21SettlementSyncProbe.report.telemetry);

  const titleIdForProbe = input.expectedTitleId ?? "0x0000000000000000000000000000000000000000000000000000000000000000";
  const ownerForProbe = input.expectedTitleOwner ?? "0x0000000000000000000000000000000000000000";
  const phase21TitleGetProbe = await probeQueryLatencyWithBody({
    baseUrl,
    io,
    requestHeaders: hostedAuthHeaders,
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
    requestHeaders: hostedAuthHeaders,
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

  const settlementIdForProbe =
    input.expectedSettlementId ?? "0x0000000000000000000000000000000000000000000000000000000000000000";

  const hasExpectedSettlementProbe = Boolean(input.expectedSettlementId);
  const hasExpectedTitleProbe = Boolean(input.expectedTitleId && input.expectedTitleOwner);
  const hasExpectedEconomyProbe = Boolean(
    input.expectedEconomyAccount && input.expectedEconomyAssetId && input.expectedEconomyBalance !== undefined,
  );
  const hasExpectedGovernanceProbe = Boolean(input.expectedGovernanceProposalId);
  const defaultEconomyAccount = "0x0000000000000000000000000000000000000001";
  const defaultEconomyAssetId = `0x${"0".repeat(64)}`;

  if (
    hostedMode &&
    !hasExpectedSettlementProbe &&
    !hasExpectedTitleProbe &&
    !hasExpectedEconomyProbe &&
    !hasExpectedGovernanceProbe
  ) {
    blockers.push("phase21_hosted_indexer_monitor_expected_probe_required");
    checks.push("phase21_hosted_indexer_monitor_expected_probe_not_configured");
  } else if (hostedMode) {
    checks.push("phase21_hosted_indexer_monitor_expected_probe_configured");
  }

  const expectedSettlementData = hasExpectedSettlementProbe
    ? evaluateExpectedSettlementData({
        settlementId: settlementIdForProbe,
        settlementSyncBody: phase21SettlementSyncProbe.body,
        hostedMode,
      })
    : undefined;
  if (expectedSettlementData) {
    checks.push(...expectedSettlementData.checks);
    blockers.push(...expectedSettlementData.blockers);
    warnings.push(...expectedSettlementData.warnings);
  } else {
    checks.push("phase21_settlement_expected_data_optional_not_configured");
  }

  const phase21EconomyBalanceProbe = await probeQueryLatencyWithBody({
    baseUrl,
    io,
    requestHeaders: hostedAuthHeaders,
    request: {
      method: "POST",
      path: PHASE21_ECONOMY_BALANCE_PATH,
      body: {
        chainId: input.chainId,
        account: input.expectedEconomyAccount ?? defaultEconomyAccount,
        assetId: input.expectedEconomyAssetId ?? defaultEconomyAssetId,
      },
    },
    warnAfterMs: input.warnAfterMs,
    failAfterMs: input.failAfterMs,
  });
  telemetryReports.push(phase21EconomyBalanceProbe.report.telemetry);

  const proposalIdForProbe =
    input.expectedGovernanceProposalId ?? "0x0000000000000000000000000000000000000000000000000000000000000000";
  const phase13GovernanceSyncProbe = await probeQueryLatency({
    baseUrl,
    io,
    requestHeaders: hostedAuthHeaders,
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
    requestHeaders: hostedAuthHeaders,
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
    requestHeaders: hostedAuthHeaders,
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
    hasExpectedTitleProbe
      ? evaluateExpectedTitleData({
          titleId: input.expectedTitleId!,
          owner: input.expectedTitleOwner!,
          titleGetBody: phase21TitleGetProbe.body,
          titlesByOwnerBody: phase21TitlesByOwnerProbe.body,
          hostedMode,
        })
      : undefined;
  if (expectedTitleData) {
    checks.push(...expectedTitleData.checks);
    blockers.push(...expectedTitleData.blockers);
    warnings.push(...expectedTitleData.warnings);
  } else {
    checks.push("phase21_title_expected_data_optional_not_configured");
  }

  const expectedGovernanceData = hasExpectedGovernanceProbe
    ? evaluateExpectedGovernanceData({
        proposalId: proposalIdForProbe,
        voter: input.expectedGovernanceVoter,
        proposalBody: phase13GovernanceProposalProbe.body,
        votesBody: phase13GovernanceVotesProbe.body,
        hostedMode,
      })
    : undefined;
  if (expectedGovernanceData) {
    checks.push(...expectedGovernanceData.checks);
    blockers.push(...expectedGovernanceData.blockers);
    warnings.push(...expectedGovernanceData.warnings);
  } else {
    checks.push("phase13_governance_expected_data_optional_not_configured");
  }

  const expectedEconomyData = hasExpectedEconomyProbe
    ? evaluateExpectedEconomyData({
        account: input.expectedEconomyAccount!,
        assetId: input.expectedEconomyAssetId!,
        expectedBalance: input.expectedEconomyBalance!,
        economyBalanceBody: phase21EconomyBalanceProbe.body,
        hostedMode,
      })
    : undefined;
  if (expectedEconomyData) {
    checks.push(...expectedEconomyData.checks);
    blockers.push(...expectedEconomyData.blockers);
    warnings.push(...expectedEconomyData.warnings);
  } else {
    checks.push("phase21_economy_expected_data_optional_not_configured");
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
  collectLatencyStatus("phase21_settlement_sync", phase21SettlementSyncProbe.report, checks, blockers, warnings);
  collectLatencyStatus("phase21_title_get", phase21TitleGetProbe.report, checks, blockers, warnings);
  collectLatencyStatus("phase21_titles_by_owner", phase21TitlesByOwnerProbe.report, checks, blockers, warnings);
  collectLatencyStatus("phase21_economy_balance", phase21EconomyBalanceProbe.report, checks, blockers, warnings);
  collectLatencyStatus("phase13_governance_sync", phase13GovernanceSyncProbe, checks, blockers, warnings);
  collectLatencyStatus("phase13_governance_proposal", phase13GovernanceProposalProbe.report, checks, blockers, warnings);
  collectLatencyStatus("phase13_governance_votes", phase13GovernanceVotesProbe.report, checks, blockers, warnings);

  return finalizePhase21IndexerMonitorReport({
    schemaVersion: "phase21.indexer_monitor.v1",
    authority: "non_canonical_indexer_monitor",
    canonicalAuthority: false,
    status: chooseStatus(blockers, warnings, [
      phase08CanonSyncLatency.status,
      phase21SettlementSyncProbe.report.status,
      phase21TitleGetProbe.report.status,
      phase21TitlesByOwnerProbe.report.status,
      phase21EconomyBalanceProbe.report.status,
      phase13GovernanceSyncProbe.status,
      phase13GovernanceProposalProbe.report.status,
      phase13GovernanceVotesProbe.report.status,
    ]),
    targetBaseUrlRedacted: redactUrl(baseUrl),
    settlementValidatorBaseUrlRedacted: settlementValidatorBaseUrl ? redactUrl(settlementValidatorBaseUrl) : undefined,
    hostedProfile: input.hosted ? input.hostedProfile : undefined,
    hostedAuthHeaderName: input.hosted ? input.hostedAuthHeaderName : undefined,
    hostedAuthScheme: input.hosted ? input.hostedAuthScheme : undefined,
    hostedAuthTokenEnvConfigured: input.hosted ? Boolean(input.hostedAuthTokenEnv) : undefined,
    hostedAuthTokenConfigured: input.hosted ? Boolean(input.hostedAuthToken) : undefined,
    hostedProfileMetadataConfigured: input.hosted ? input.hostedProfileMetadataConfigured : undefined,
    hostedProfileMetadataParseError: input.hosted ? input.hostedProfileMetadataParseError : undefined,
    hostedDeployProofRequired: input.hosted ? input.hostedDeployProofRequired : undefined,
    hostedDeployProofEndpoint: hostedMode ? hostedDeployProofEndpoint : undefined,
    hostedDeployProofHeader: input.hosted ? hostedDeployProofHeader : undefined,
    hostedDeployProofStatus: resolvedHostedDeployProof.status,
    hostedDeployProofValueConfigured: input.hosted ? Boolean(hostedDeployProofHeader) && hostedDeployProofValueConfigured : undefined,
    hostedDeployProofMatched: resolvedHostedDeployProof.matched,
    hostedDeployProofCheckedEndpoint: hostedMode ? resolvedHostedDeployProof.checkedEndpoint : undefined,
    checks,
    blockers,
    warnings,
    health,
    settlementValidatorHealth,
    phase08CanonSyncLatency,
    phase21SettlementSyncLatency: phase21SettlementSyncProbe.report,
    phase21EconomyBalanceLatency: phase21EconomyBalanceProbe.report,
    phase21TitleGetLatency: phase21TitleGetProbe.report,
    phase21TitlesByOwnerLatency: phase21TitlesByOwnerProbe.report,
    phase13GovernanceSyncLatency: phase13GovernanceSyncProbe,
    phase13GovernanceProposalLatency: phase13GovernanceProposalProbe.report,
    phase13GovernanceVotesLatency: phase13GovernanceVotesProbe.report,
    expectedSettlementData,
    expectedEconomyData,
    expectedTitleData,
    expectedGovernanceData,
    alertRouting,
    routedAlertCount: alertRouting.routedAlerts.length,
  });
}

function finalizePhase21IndexerMonitorReport(
  report: Omit<Phase21IndexerMonitorReport, "reportHash">,
): Phase21IndexerMonitorReport {
  return {
    ...report,
    reportHash: computePhase21IndexerMonitorReportHash(report),
  };
}

async function probeHealth(
  baseUrl: string,
  io: Pick<Phase21IndexerMonitorIo, "requestJson">,
  headers?: Record<string, string>,
): Promise<Phase21IndexerHealthProbeReport> {
  const response = await io.requestJson({
    method: "GET",
    url: joinUrl(baseUrl, PHASE08_INDEXER_HEALTH_PATH),
    headers,
  });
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
    headers: response.headers,
    readyForTraffic: body?.readyForTraffic ?? false,
    healthStatus: body?.status,
    telemetryAccepted,
    checks,
    blockers,
    warnings,
    telemetry,
  };
}

function evaluateHostedDeployProof(input: {
  endpoint: string;
  expectedHeader?: string;
  expectedValue?: string;
  headers?: Record<string, string>;
  hostedMode: boolean;
  blocked: boolean;
}): {
  matched: boolean;
  checks: string[];
  blockers: string[];
  warnings: string[];
  status: "not_configured" | "configured_matched" | "configured_missing" | "configured_mismatch";
  checkedEndpoint: string;
} {
  const checks: string[] = [];
  const blockers: string[] = [];
  const warnings: string[] = [];
  const expectedHeader = trimOrUndefined(input.expectedHeader);
  const expectedValue = trimOrUndefined(input.expectedValue);

  if (!input.hostedMode) {
    checks.push("phase21_hosted_indexer_monitor_hosted_deploy_proof_not_requested");
    return {
      matched: false,
      checks,
      blockers,
      warnings,
      status: "not_configured",
      checkedEndpoint: input.endpoint,
    };
  }
  if (!expectedHeader || !expectedValue) {
    checks.push("phase21_hosted_indexer_monitor_hosted_deploy_proof_not_configured");
    return {
      matched: false,
      checks,
      blockers,
      warnings,
      status: "not_configured",
      checkedEndpoint: input.endpoint,
    };
  }
  if (input.blocked) {
    blockers.push("phase21_hosted_indexer_monitor_hosted_deploy_proof_blocked_by_hosted_config");
    checks.push("phase21_hosted_indexer_monitor_hosted_deploy_proof_not_evaluated");
    return {
      matched: false,
      checks,
      blockers,
      warnings,
      status: "configured_missing",
      checkedEndpoint: input.endpoint,
    };
  }

  const headerEntry = Object.entries(input.headers ?? {}).find(([headerName]) =>
    headerName.toLowerCase() === expectedHeader.toLowerCase(),
  );
  if (!headerEntry) {
    blockers.push("phase21_hosted_indexer_monitor_hosted_deploy_proof_header_missing");
    checks.push("phase21_hosted_indexer_monitor_hosted_deploy_proof_configured");
    return {
      matched: false,
      checks,
      blockers,
      warnings,
      status: "configured_missing",
      checkedEndpoint: input.endpoint,
    };
  }
  const actualValue = headerEntry[1];
  if (actualValue === expectedValue) {
    checks.push("phase21_hosted_indexer_monitor_hosted_deploy_proof_configured");
    checks.push("phase21_hosted_indexer_monitor_hosted_deploy_proof_matched");
    return {
      matched: true,
      checks,
      blockers,
      warnings,
      status: "configured_matched",
      checkedEndpoint: input.endpoint,
    };
  }

  blockers.push("phase21_hosted_indexer_monitor_hosted_deploy_proof_mismatch");
  checks.push("phase21_hosted_indexer_monitor_hosted_deploy_proof_configured");
  warnings.push("phase21_hosted_indexer_monitor_hosted_deploy_proof_value_mismatch");
  return {
    matched: false,
    checks,
    blockers,
    warnings,
    status: "configured_mismatch",
    checkedEndpoint: input.endpoint,
  };
}

async function evaluateHostedDeployProofFromEndpoint(input: {
  baseUrl: string;
  endpoint?: string;
  expectedHeader?: string;
  expectedValue?: string;
  hostedMode: boolean;
  blocked: boolean;
  io: Pick<Phase21IndexerMonitorIo, "requestJson">;
  requestHeaders?: Record<string, string>;
}): Promise<{
  matched: boolean;
  checks: string[];
  blockers: string[];
  warnings: string[];
  status: "not_configured" | "configured_matched" | "configured_missing" | "configured_mismatch";
  checkedEndpoint: string;
}> {
  if (!input.hostedMode) {
    return {
      matched: false,
      checks: ["phase21_hosted_indexer_monitor_hosted_deploy_proof_not_requested"],
      blockers: [],
      warnings: [],
      status: "not_configured",
      checkedEndpoint: "not_applicable",
    };
  }

  const requestedEndpoint = trimOrUndefined(input.endpoint) ?? PHASE08_INDEXER_HEALTH_PATH;
  if (process.env.MONITOR_PROOF_TRACE === "1") {
    console.log("MONITOR_PROOF_TRACE evaluateEndpoint", JSON.stringify({ requestedEndpoint, hostedMode: input.hostedMode }));
  }
  if (requestedEndpoint === PHASE08_INDEXER_HEALTH_PATH) {
    return {
      matched: false,
      checks: [],
      blockers: [],
      warnings: [],
      status: "not_configured",
      checkedEndpoint: "not_applicable",
    };
  }

  const checks: string[] = [];
  const blockers: string[] = [];
  const warnings: string[] = [];
  if (isAbsoluteUrl(requestedEndpoint)) {
    validateHostedDeployProofEndpointPosture(requestedEndpoint, checks, blockers, warnings);
    if (blockers.length > 0) {
      return {
        matched: false,
        checks,
        blockers,
        warnings,
        status: "configured_missing",
        checkedEndpoint: requestedEndpoint,
      };
    }
  }

  let responseHeaders: Record<string, string> = {};
  try {
    const requestUrl = isAbsoluteUrl(requestedEndpoint) ? requestedEndpoint : joinUrl(input.baseUrl, requestedEndpoint);
    const response = await input.io.requestJson({
      method: "GET",
      url: requestUrl,
      headers: input.requestHeaders,
    });
    if (process.env.MONITOR_PROOF_TRACE === "1") {
      console.log(
        "MONITOR_PROOF_TRACE endpointResponseHeadersRaw",
        JSON.stringify({
          requestedEndpoint,
          headersType: typeof response.headers,
          headerKeys: Object.keys(response.headers ?? {}),
        }),
      );
    }
    responseHeaders = normalizeHeaders(response.headers);
  } catch (error) {
    return {
      matched: false,
      checks: checks.length ? checks : ["phase21_hosted_indexer_monitor_hosted_deploy_proof_endpoint_request_error"],
      blockers: ["phase21_hosted_indexer_monitor_hosted_deploy_proof_endpoint_request_failed"],
      warnings: [...warnings, "phase21_hosted_indexer_monitor_hosted_deploy_proof_endpoint_unreachable"],
      status: "configured_missing",
      checkedEndpoint: requestedEndpoint,
    };
  }
  if (process.env.MONITOR_PROOF_TRACE === "1") {
    console.log(
      "MONITOR_PROOF_TRACE endpointHeaders",
      JSON.stringify({ requestedEndpoint, headers: responseHeaders, blocked: input.blocked }),
    );
  }
  return evaluateHostedDeployProof({
    endpoint: requestedEndpoint,
    expectedHeader: input.expectedHeader,
    expectedValue: input.expectedValue,
    headers: responseHeaders,
    hostedMode: input.hostedMode,
    blocked: input.blocked,
  });
}

function validateHostedDeployProofEndpointPosture(
  endpoint: string,
  checks: string[],
  blockers: string[],
  warnings: string[],
): void {
  const parsed = new URL(endpoint);
  const key = "phase21_hosted_deploy_proof_endpoint";
  if (
    parsed.protocol !== "https:" ||
    isPrivateOrLocalHostname(parsed.hostname) ||
    parsed.hostname.startsWith("localhost") ||
    parsed.hostname === "::1" ||
    parsed.hostname.startsWith("127.")
  ) {
    if (parsed.protocol !== "https:") blockers.push(`${key}_must_be_https`);
    if (
      isPrivateOrLocalHostname(parsed.hostname) ||
      parsed.hostname.startsWith("localhost") ||
      parsed.hostname === "::1" ||
      parsed.hostname.startsWith("127.")
    ) {
      blockers.push(`${key}_must_be_public_not_local_or_private`);
    }
    return;
  }
  checks.push(`${key}_posture_ok`);
}

function normalizeHeaders(value: unknown): Record<string, string> {
  if (value === null || value === undefined) return {};
  if (value instanceof Headers) {
    const normalized: Record<string, string> = {};
    value.forEach((headerValue, headerName) => {
      normalized[headerName.toLowerCase()] = headerValue;
    });
    return normalized;
  }

  if (value instanceof Map) {
    const normalized: Record<string, string> = {};
    for (const [rawName, rawValue] of value.entries()) {
      if (typeof rawName === "string" && rawValue !== undefined) {
        normalized[rawName.toLowerCase()] = String(rawValue);
      }
    }
    return normalized;
  }

  if (Array.isArray(value)) {
    const normalized: Record<string, string> = {};
    for (const entry of value) {
      if (Array.isArray(entry) && entry.length >= 2 && typeof entry[0] === "string") {
        normalized[entry[0].toLowerCase()] = String(entry[1]);
      }
    }
    return normalized;
  }

  if (typeof value === "object") {
    const normalized: Record<string, string> = {};
    for (const [rawName, rawValue] of Object.entries(value)) {
      if (typeof rawName === "string" && rawValue !== undefined) {
        normalized[rawName.toLowerCase()] = String(rawValue);
      }
    }
    return normalized;
  }

  return {};
}

function selectBestHostedDeployProofResult(inputs: {
  requested: {
    matched: boolean;
    checks: string[];
    blockers: string[];
    warnings: string[];
    status: "not_configured" | "configured_matched" | "configured_missing" | "configured_mismatch";
    checkedEndpoint: string;
  };
  endpointChecked: {
    matched: boolean;
    checks: string[];
    blockers: string[];
    warnings: string[];
    status: "not_configured" | "configured_matched" | "configured_missing" | "configured_mismatch";
    checkedEndpoint: string;
  };
}): {
  matched: boolean;
  checks: string[];
  blockers: string[];
  warnings: string[];
  status: "not_configured" | "configured_matched" | "configured_missing" | "configured_mismatch";
  checkedEndpoint: string;
} {
  if (inputs.endpointChecked.checkedEndpoint === "not_applicable") return inputs.requested;
  if (inputs.endpointChecked.checkedEndpoint === PHASE08_INDEXER_HEALTH_PATH) return inputs.requested;
  if (process.env.MONITOR_PROOF_TRACE === "1") {
    console.log(
      "MONITOR_PROOF_TRACE selectBest",
      JSON.stringify({
        requested: inputs.requested.checkedEndpoint,
        endpointChecked: inputs.endpointChecked.checkedEndpoint,
        requestedStatus: inputs.requested.status,
        endpointStatus: inputs.endpointChecked.status,
      }),
    );
  }
  return inputs.endpointChecked;
}

function validateHostedEndpointPosture(
  component: "indexer" | "settlement-validator",
  url: string,
  checks: string[],
  blockers: string[],
): void {
  const parsed = new URL(url);
  const key = `phase21_hosted_${component.replace(/[^a-z0-9]+/g, "_")}_base_url`;
  if (
    parsed.protocol !== "https:" ||
    isPrivateOrLocalHostname(parsed.hostname) ||
    parsed.hostname.startsWith("localhost") ||
    parsed.hostname === "::1" ||
    parsed.hostname.startsWith("127.")
  ) {
    if (parsed.protocol !== "https:") blockers.push(`${key}_must_be_https`);
    if (
      isPrivateOrLocalHostname(parsed.hostname) ||
      parsed.hostname.startsWith("localhost") ||
      parsed.hostname === "::1" ||
      parsed.hostname.startsWith("127.")
    ) {
      blockers.push(`${key}_must_be_public_not_local_or_private`);
    }
    return;
  }
  checks.push(`${key}_posture_ok`);
}

function isPrivateOrLocalHostname(hostname: string): boolean {
  const normalized = hostname.toLowerCase();
  if (normalized === "localhost" || normalized.endsWith(".local")) return true;
  if (/^(10|172\.(1[6-9]|2\d|3[0-1])|192\.168|169\.254)\./.test(normalized)) return true;
  if (/^(fc|fd|fe80:)/.test(normalized)) return true;
  return false;
}

function isAbsoluteUrl(value: string): boolean {
  const normalized = value.toLowerCase();
  return normalized.startsWith("http://") || normalized.startsWith("https://");
}

async function resolveHostedProfileMetadata(
  rawMetadataValue: string | undefined,
): Promise<{
  profileId?: string;
  hostedAuthHeaderName?: string;
  hostedAuthScheme?: string;
  hostedAuthTokenEnv?: string;
  hostedDeployProofHeader?: string;
  hostedDeployProofValue?: string;
  hostedDeployProofEndpoint?: string;
  requireHostedDeployProof: boolean;
  metadataConfigured: boolean;
  parseError?: string;
}> {
  const value = trimOrUndefined(rawMetadataValue);
  if (!value) {
    return {
      metadataConfigured: false,
      requireHostedDeployProof: false,
    };
  }

  const payloadText = await loadHostedProfileMetadataText(value);
  if (!payloadText.ok) {
    return {
      metadataConfigured: false,
      parseError: payloadText.error,
      requireHostedDeployProof: false,
    };
  }

  try {
    const raw = JSON.parse(payloadText.value) as Record<string, unknown>;
    if (raw === null || typeof raw !== "object" || Array.isArray(raw)) {
      return {
        metadataConfigured: false,
        parseError: "Hosted profile metadata must be an object",
        requireHostedDeployProof: false,
      };
    }
    const requireHostedDeployProofResult = parseOptionalBooleanLike(
      raw.requireHostedDeployProof,
      "requireHostedDeployProof",
    );
    if (requireHostedDeployProofResult.parseError) {
      return {
        metadataConfigured: false,
        parseError: requireHostedDeployProofResult.parseError,
        requireHostedDeployProof: false,
      };
    }
    const requireHostedDeployProof = requireHostedDeployProofResult.value ?? false;

    return {
      metadataConfigured: true,
      requireHostedDeployProof,
      profileId: trimOrUndefined(typeof raw.profileId === "string" ? raw.profileId : undefined),
      hostedAuthHeaderName: trimOrUndefined(typeof raw.hostedAuthHeaderName === "string" ? raw.hostedAuthHeaderName : undefined),
      hostedAuthScheme: trimOrUndefined(typeof raw.hostedAuthScheme === "string" ? raw.hostedAuthScheme : undefined),
      hostedAuthTokenEnv: trimOrUndefined(typeof raw.hostedAuthTokenEnv === "string" ? raw.hostedAuthTokenEnv : undefined),
      hostedDeployProofHeader: trimOrUndefined(
        typeof raw.hostedDeployProofHeader === "string" ? raw.hostedDeployProofHeader : undefined,
      ),
      hostedDeployProofValue: trimOrUndefined(typeof raw.hostedDeployProofValue === "string" ? raw.hostedDeployProofValue : undefined),
      hostedDeployProofEndpoint: trimOrUndefined(typeof raw.hostedDeployProofEndpoint === "string" ? raw.hostedDeployProofEndpoint : undefined),
    };
  } catch (error) {
    const parseError = error instanceof Error ? error.message : "Invalid hosted profile metadata";
    return {
      metadataConfigured: false,
      parseError: normalizeHostedProfileMetadataParseError(parseError),
      requireHostedDeployProof: false,
    };
  }
}

function normalizeHostedProfileMetadataParseError(message: string): string {
  const normalized = message.trim();
  if (normalized.startsWith("Unexpected token")) return normalized;
  return `Unexpected token in hosted profile metadata: ${normalized}`;
}

async function loadHostedProfileMetadataText(value: string): Promise<{ ok: true; value: string } | { ok: false; error: string }> {
  if (value.trimStart().startsWith("{")) {
    return { ok: true, value };
  }
  try {
    const text = await readFile(value, "utf8");
    return { ok: true, value: text };
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof Error
          ? error.message
          : "Hosted profile metadata source is not readable JSON text",
    };
  }
}

function parseOptionalBooleanLike(
  value: unknown,
  key: string,
): { value?: boolean; parseError?: string } {
  if (value === undefined) return {};
  if (typeof value === "boolean") return { value };
  if (typeof value === "string") {
    if (value.toLowerCase() === "true") return { value: true };
    if (value.toLowerCase() === "false") return { value: false };
  }
  return {
    parseError: `Hosted profile metadata field "${key}" must be boolean`,
  };
}

function trimOrUndefined(value: string | undefined): string | undefined {
  if (value === undefined) return undefined;
  const trimmed = value.trim();
  return trimmed.length === 0 ? undefined : trimmed;
}

async function probeSettlementValidatorHealth(
  baseUrl: string,
  io: Pick<Phase21IndexerMonitorIo, "requestJson">,
  headers?: Record<string, string>,
): Promise<Phase21SettlementValidatorHealthProbeReport> {
  const response = await io.requestJson({
    method: "GET",
    url: joinUrl(baseUrl, PHASE21_SETTLEMENT_VALIDATOR_HEALTH_PATH),
    headers,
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
  requestHeaders?: Record<string, string>;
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
        headers: input.requestHeaders,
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
  requestHeaders?: Record<string, string>;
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
        headers: input.requestHeaders,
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
  hostedMode: boolean;
}): Phase21ExpectedTitleDataProbeReport {
  const titleId = input.titleId.toLowerCase();
  const owner = input.owner.toLowerCase();
  const checks: string[] = [];
  const blockers: string[] = [];
  const warnings = [
    input.hostedMode
      ? "phase21_expected_title_mirror_is_hosted_deployment_not_canonical"
      : "phase21_expected_title_mirror_is_monitor_probe_not_canonical",
    input.hostedMode
      ? "phase21_expected_title_owner_mirror_is_hosted_deployment_not_canonical"
      : "phase21_expected_title_owner_mirror_is_monitor_probe_not_canonical",
  ];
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

function evaluateExpectedSettlementData(input: {
  settlementId: string;
  settlementSyncBody: unknown;
  hostedMode: boolean;
}): Phase21ExpectedSettlementDataProbeReport {
  const settlementId = input.settlementId.toLowerCase();
  const checks: string[] = [];
  const blockers: string[] = [];
  const warnings = [
    input.hostedMode
      ? "phase21_expected_settlement_mirror_is_hosted_deployment_not_canonical"
      : "phase21_expected_settlement_mirror_is_monitor_probe_not_canonical",
  ];
  const settlementResponse = isPhase21SettlementSyncResponseBody(input.settlementSyncBody) ? input.settlementSyncBody : undefined;
  const diff = settlementResponse?.diff;
  const changedSettlements = diff?.changedSettlements ?? [];
  const found = changedSettlements.some(
    (entry) =>
      typeof entry === "object" &&
      entry !== null &&
      "settlementId" in entry &&
      String(entry.settlementId).toLowerCase() === settlementId,
  );
  if (!settlementResponse) blockers.push("phase21_expected_settlement_response_invalid");
  else if (found) checks.push("phase21_expected_settlement_mirror_visible");
  else blockers.push("phase21_expected_settlement_mirror_missing");
  return { settlementId, found, checks, blockers, warnings };
}

function evaluateExpectedEconomyData(input: {
  account: string;
  assetId: string;
  expectedBalance: string;
  economyBalanceBody: unknown;
  hostedMode: boolean;
}): Phase21ExpectedEconomyDataProbeReport {
  const account = input.account.toLowerCase();
  const assetId = input.assetId.toLowerCase();
  const expectedBalance = input.expectedBalance;
  const checks: string[] = [];
  const blockers: string[] = [];
  const warnings = [
    input.hostedMode
      ? "phase21_expected_economy_balance_mirror_is_hosted_deployment_not_canonical"
      : "phase21_expected_economy_balance_mirror_is_monitor_probe_not_canonical",
  ];
  const economyBalanceResponse = isPhase21EconomyBalanceResponseBody(input.economyBalanceBody)
    ? input.economyBalanceBody
    : undefined;
  const balance = economyBalanceResponse?.balance;
  const found =
    economyBalanceResponse?.found === true &&
    balance !== undefined &&
    balance.account.toLowerCase() === account &&
    balance.assetId.toLowerCase() === assetId &&
    balance.balance === expectedBalance;
  if (!economyBalanceResponse) blockers.push("phase21_expected_economy_balance_response_invalid");
  else if (found) checks.push("phase21_expected_economy_balance_mirror_visible");
  else blockers.push("phase21_expected_economy_balance_mirror_missing");
  return { account, assetId, expectedBalance, found, checks, blockers, warnings };
}

function evaluateExpectedGovernanceData(input: {
  proposalId: string;
  voter?: string;
  proposalBody: unknown;
  votesBody: unknown;
  hostedMode: boolean;
}): Phase21ExpectedGovernanceDataProbeReport {
  const proposalId = input.proposalId.toLowerCase();
  const voter = input.voter?.toLowerCase();
  const checks: string[] = [];
  const blockers: string[] = [];
  const warnings = [
    input.hostedMode
      ? "phase13_expected_governance_mirror_is_hosted_deployment_not_activation_or_canon"
      : "phase13_expected_governance_mirror_is_monitor_probe_not_activation_or_canon",
  ];
  const proposalResponse = isGovernanceProposalResponseBody(input.proposalBody) ? input.proposalBody : undefined;
  const votesResponse = isGovernanceVotesResponseBody(input.votesBody) ? input.votesBody : undefined;
  const proposalFound =
    proposalResponse?.found === true && proposalResponse.proposal?.proposalId.toLowerCase() === proposalId;
  const evidenceFound =
    proposalResponse?.proposal !== undefined && hasExpectedGovernanceEvidenceFields(proposalResponse.proposal);
  const voteFound =
    !voter ||
    (votesResponse?.votes.some((vote) => vote.voter.toLowerCase() === voter && vote.canonicalAuthority === false) ?? false);

  if (!proposalResponse) blockers.push("phase13_expected_governance_proposal_response_invalid");
  else if (proposalFound) checks.push("phase13_expected_governance_proposal_mirror_visible");
  else blockers.push("phase13_expected_governance_proposal_mirror_missing");

  if (proposalFound && evidenceFound) checks.push("phase13_expected_governance_evidence_mirror_visible");
  else if (proposalFound) blockers.push("phase13_expected_governance_evidence_mirror_missing");

  if (!votesResponse) blockers.push("phase13_expected_governance_votes_response_invalid");
  else if (voteFound) checks.push(voter ? "phase13_expected_governance_vote_mirror_visible" : "phase13_governance_votes_probe_valid");
  else blockers.push("phase13_expected_governance_vote_mirror_missing");

  return { proposalId, voter, proposalFound, evidenceFound, voteFound, checks, blockers, warnings };
}

function hasExpectedGovernanceEvidenceFields(
  proposal: Phase13GovernanceProposalResponseBody["proposal"],
): boolean {
  if (!proposal) return false;
  const requiredHashValues = [
    proposal.appealContentPackageHash,
    proposal.appealEvidenceHash,
    proposal.lastReviewContentPackageHash,
    proposal.lastReviewAttestationHash,
    proposal.consensusTallyHash,
    proposal.consensusEligibleVoterRootHash,
    proposal.consensusVoteWeightRootHash,
    proposal.consensusDelegationRootHash,
    proposal.activationReadinessContentPackageHash,
    proposal.activationSchemaSupportHash,
    proposal.activationIndexerClientSyncHash,
  ];
  const requiredWeightValues = [
    proposal.consensusEligibleWeight,
    proposal.consensusParticipationWeight,
    proposal.consensusYesWeight,
    proposal.consensusNoWeight,
    proposal.consensusAbstainWeight,
  ];
  return (
    requiredHashValues.every(isBytes32Hex) &&
    requiredWeightValues.every(isUintString) &&
    Number.isInteger(proposal.reviewAttestationCount) &&
    Number.isInteger(proposal.reviewAttestationKindCount) &&
    typeof proposal.lastReviewAttester === "string" &&
    /^0x[0-9a-f]{40}$/i.test(proposal.lastReviewAttester) &&
    Number.isInteger(proposal.lastReviewKind)
  );
}

function isBytes32Hex(value: unknown): value is string {
  return typeof value === "string" && /^0x[0-9a-f]{64}$/i.test(value);
}

function isUintString(value: unknown): value is string {
  return typeof value === "string" && /^\d+$/.test(value);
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
    headers: {},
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
    warning === "phase21_expected_title_owner_mirror_is_monitor_probe_not_canonical" ||
    warning === "phase21_expected_title_mirror_is_hosted_deployment_not_canonical" ||
    warning === "phase21_expected_title_owner_mirror_is_hosted_deployment_not_canonical" ||
    warning === "phase21_expected_settlement_mirror_is_monitor_probe_not_canonical" ||
    warning === "phase21_expected_settlement_mirror_is_hosted_deployment_not_canonical" ||
    warning === "phase21_expected_economy_balance_mirror_is_monitor_probe_not_canonical" ||
    warning === "phase21_expected_economy_balance_mirror_is_hosted_deployment_not_canonical" ||
    warning === "phase13_expected_governance_mirror_is_monitor_probe_not_activation_or_canon" ||
    warning === "phase13_expected_governance_mirror_is_hosted_deployment_not_activation_or_canon" ||
    warning === "settlement_validator_is_prebroadcast_not_chain_authority" ||
    warning === "settlement_validator:settlement_validator_http_service_is_prebroadcast_not_chain_authority" ||
    warning.startsWith("alert:telemetry_report_below_route_threshold:")
  );
}

function parseArgs(args: readonly string[], env: Record<string, string | undefined>): ParsedArgs {
  const parsed: ParsedArgs = {
    baseUrl: env.INDEXER_BASE_URL,
    chainId: DEFAULT_CHAIN_ID,
    hosted: false,
    warnAfterMs: DEFAULT_WARN_AFTER_MS,
    failAfterMs: DEFAULT_FAIL_AFTER_MS,
    alertRouteId: DEFAULT_ALERT_ROUTE_ID,
    alertMinimumSeverity: "warning",
    pretty: false,
  };

  for (let index = 0; index < args.length; index++) {
    const arg = args[index];
    const value = args[index + 1];
    if (arg === "--help" || arg === "-h") throw new CliUsageError(USAGE);
    if (arg === "--hosted") {
      parsed.hosted = true;
      continue;
    }
    if (arg === "--hosted-profile") {
      parsed.hostedProfile = value;
      parsed.hostedProfileExplicitlySet = true;
      index++;
      continue;
    }
    if (arg === "--hosted-auth-header") {
      parsed.hostedAuthHeaderName = value;
      index++;
      continue;
    }
    if (arg === "--hosted-auth-scheme") {
      parsed.hostedAuthScheme = value;
      index++;
      continue;
    }
    if (arg === "--hosted-auth-token-env") {
      parsed.hostedAuthTokenEnv = value;
      index++;
      continue;
    }
    if (arg === "--hosted-deploy-proof-header") {
      parsed.hostedDeployProofHeader = value;
      index++;
      continue;
    }
    if (arg === "--hosted-deploy-proof-value") {
      parsed.hostedDeployProofValue = value;
      index++;
      continue;
    }
    if (arg === "--hosted-deploy-proof-endpoint") {
      parsed.hostedDeployProofEndpoint = value;
      index++;
      continue;
    }
    if (arg === "--hosted-profile-metadata") {
      parsed.hostedProfileMetadata = value;
      index++;
      continue;
    }
    if (arg === "--pretty") {
      parsed.pretty = true;
      continue;
    }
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
    else if (arg === "--expect-settlement-id") parsed.expectedSettlementId = parseBytes32(value, "expect-settlement-id");
    else if (arg === "--expect-economy-account") parsed.expectedEconomyAccount = parseAddress(value, "expect-economy-account");
    else if (arg === "--expect-economy-asset-id") parsed.expectedEconomyAssetId = parseBytes32(value, "expect-economy-asset-id");
    else if (arg === "--expect-economy-balance") parsed.expectedEconomyBalance = parseUnsignedIntegerString(value, "expect-economy-balance");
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
  validateExpectedProbeArgs(parsed);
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

function parseUnsignedIntegerString(value: string, name: string): string {
  if (!/^(0|[1-9][0-9]*)$/.test(value)) throw new CliUsageError(`${name} must be an unsigned integer`);
  return value;
}

function validateExpectedProbeArgs(parsed: ParsedArgs): void {
  const economyValues = [
    parsed.expectedEconomyAccount,
    parsed.expectedEconomyAssetId,
    parsed.expectedEconomyBalance,
  ].filter((value) => value !== undefined);
  if (economyValues.length > 0 && economyValues.length !== 3) {
    throw new CliUsageError(
      "Expected economy balance probe requires --expect-economy-account, --expect-economy-asset-id, and --expect-economy-balance",
    );
  }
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

function isPhase21SettlementSyncResponseBody(value: unknown): value is Phase21SettlementSyncResponseBody {
  if (!value || typeof value !== "object") return false;
  const body = value as Partial<Phase21SettlementSyncResponseBody>;
  return (
    body.authority === "non_canonical_settlement_indexer_api" &&
    body.endpoint === PHASE21_SETTLEMENT_SYNC_PATH &&
    typeof body.diff === "object" &&
    body.diff !== null &&
    Array.isArray(body.diff.changedSettlements) &&
    Array.isArray(body.diff.changedBalances)
  );
}

function isPhase21EconomyBalanceResponseBody(value: unknown): value is Phase21EconomyBalanceResponseBody {
  if (!value || typeof value !== "object") return false;
  const body = value as Partial<Phase21EconomyBalanceResponseBody>;
  return (
    body.authority === "non_canonical_settlement_indexer_api" &&
    body.endpoint === PHASE21_ECONOMY_BALANCE_PATH &&
    typeof body.found === "boolean" &&
    body.canonicalAuthority === false &&
    Array.isArray(body.warnings) &&
    (body.found === false || (body.balance !== undefined && isPhase21EconomyBalance(body.balance)))
  );
}

function isPhase21EconomyBalance(value: unknown): value is {
  account: string;
  assetId: string;
  balance: string;
} {
  if (!value || typeof value !== "object") return false;
  const balance = value as Partial<{ account: string; assetId: string; balance: string }>;
  return (
    /^0x[0-9a-f]{40}$/.test(typeof balance.account === "string" ? balance.account : "") &&
    /^0x[0-9a-f]{64}$/.test(typeof balance.assetId === "string" ? balance.assetId : "") &&
    typeof balance.balance === "string"
  );
}

function buildHostedAuthHeaders(input: {
  hostedMode: boolean;
  headerName?: string;
  authScheme?: string;
  token?: string;
}): Record<string, string> | undefined {
  if (!input.hostedMode || !input.headerName || !input.token) return undefined;
  const trimmedHeader = input.headerName.trim();
  const trimmedToken = input.token.trim();
  if (!trimmedHeader || !trimmedToken) return undefined;
  if (!input.authScheme) {
    return { [trimmedHeader]: trimmedToken };
  }
  const trimmedScheme = input.authScheme.trim();
  const headerValue = trimmedScheme ? `${trimmedScheme} ${trimmedToken}` : trimmedToken;
  return { [trimmedHeader]: headerValue };
}

function normalizeBaseUrl(value: string): string {
  const url = new URL(value);
  url.pathname = url.pathname.replace(/\/+$/, "");
  url.search = "";
  url.hash = "";
  return url.toString().replace(/\/$/, "");
}

function joinUrl(baseUrl: string, path: string): string {
  const parsed = new URL(baseUrl);
  parsed.hash = "";
  parsed.search = "";
  const basePath = parsed.pathname.replace(/\/+$/, "");
  const normalizedBasePath = basePath.match(/(^|\/)health$/i) ? "" : basePath;
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  parsed.pathname = normalizedBasePath ? `${normalizedBasePath}${normalizedPath}` : normalizedPath;
  return parsed.toString();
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
    const requestHeaders = request.headers ? { ...request.headers } : {};
    if (request.body !== undefined) {
      requestHeaders["content-type"] = "application/json";
    }
    const response = await fetch(request.url, {
      method: request.method,
      headers: Object.keys(requestHeaders).length > 0 ? requestHeaders : undefined,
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
