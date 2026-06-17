import { execFile } from "node:child_process";
import { readFile, writeFile } from "node:fs/promises";
import { promisify } from "node:util";
import { pathToFileURL } from "node:url";

export interface Phase21IndexerComposeSmokeReport {
  schemaVersion: "phase21.indexer_compose_smoke.v1";
  authority: "non_canonical_indexer_compose_smoke";
  canonicalAuthority: false;
  status: "passed" | "failed";
  composePath: string;
  indexerService: string;
  healthUrlRedacted?: string;
  apiBaseUrlRedacted?: string;
  hostedProfile?: string;
  hostedAuthHeaderName?: string;
  hostedAuthScheme?: string;
  hostedAuthTokenEnvConfigured?: boolean;
  hostedAuthTokenConfigured?: boolean;
  keepRunning: boolean;
  attempts: number;
  checks: readonly string[];
  blockers: readonly string[];
  warnings: readonly string[];
  commandLabels: readonly string[];
}

export interface Phase21IndexerComposeSmokeIo {
  readText(path: string): Promise<string>;
  writeText(path: string, text: string): Promise<void>;
  run(command: string, args: readonly string[]): Promise<CommandResult>;
  requestJson(request: HttpRequest): Promise<HttpResponse>;
  stdout(text: string): void;
  stderr(text: string): void;
  env?: Record<string, string | undefined>;
}

interface HttpRequest {
  method: string;
  url: string;
  body?: unknown;
  headers?: Record<string, string>;
}

interface HttpResponse {
  statusCode: number;
  body: unknown;
}

interface CommandResult {
  exitCode: number;
  stdout: string;
  stderr: string;
}

interface ParsedArgs {
  composePath: string;
  outPath?: string;
  indexerService: string;
  healthUrl?: string;
  apiBaseUrl?: string;
  expectedSettlementId?: string;
  expectedEconomyAccount?: string;
  expectedEconomyAssetId?: string;
  expectedEconomyBalance?: string;
  expectedTitleId?: string;
  expectedTitleOwner?: string;
  expectedGovernanceProposalId?: string;
  expectedGovernanceVoter?: string;
  pollAttempts: number;
  pollDelayMs: number;
  keepRunning: boolean;
  pretty: boolean;
  hosted: boolean;
  skipCompose: boolean;
  hostedProfile?: string;
  hostedAuthHeaderName?: string;
  hostedAuthScheme?: string;
  hostedAuthTokenEnv?: string;
  hostedAuthToken?: string;
}

const execFileAsync = promisify(execFile);
const DEFAULT_INDEXER_SERVICE = "frontierbattle-indexer";
const DEFAULT_HOSTED_PROFILE = "indexer-hosted-cli";
const INDEXER_HEALTH_PATH = "/phase08/indexer/health";
const API_ROUTE_PROBES = [
  {
    label: "phase08_verified_canon_sync_api_reachable",
    path: "/phase08/verified-canon/sync",
    body: {
      clientVersion: "phase21-compose-smoke",
      schemaVersion: "phase08.sync.v1",
      localCanonVersion: "phase08-empty",
      chainId: 84532,
    },
    authority: "non_canonical_indexer_api",
    endpoint: "/phase08/verified-canon/sync",
  },
  {
    label: "phase21_settlement_sync_api_reachable",
    path: "/phase21/settlement/sync",
    body: { chainId: 84532, fromVersion: "phase21-settlement-empty" },
    authority: "non_canonical_settlement_indexer_api",
    endpoint: "/phase21/settlement/sync",
  },
  {
    label: "phase21_economy_balance_api_reachable",
    path: "/phase21/economy/balance",
    body: { chainId: 84532, account: "0x0000000000000000000000000000000000000001", assetId: `0x${"0".repeat(64)}` },
    authority: "non_canonical_settlement_indexer_api",
    endpoint: "/phase21/economy/balance",
  },
  {
    label: "phase21_title_get_api_reachable",
    path: "/phase21/title/get",
    body: { chainId: 84532, titleId: `0x${"0".repeat(64)}` },
    authority: "non_canonical_title_indexer_api",
    endpoint: "/phase21/title/get",
  },
  {
    label: "phase21_titles_by_owner_api_reachable",
    path: "/phase21/title/by-owner",
    body: { chainId: 84532, owner: "0x0000000000000000000000000000000000000001" },
    authority: "non_canonical_title_indexer_api",
    endpoint: "/phase21/title/by-owner",
  },
  {
    label: "phase13_governance_sync_api_reachable",
    path: "/phase13/governance/sync",
    body: { chainId: 84532, fromVersion: "phase13-governance-empty" },
    authority: "non_canonical_governance_indexer_api",
    endpoint: "/phase13/governance/sync",
  },
  {
    label: "phase13_governance_proposal_api_reachable",
    path: "/phase13/governance/proposal",
    body: { chainId: 84532, proposalId: `0x${"0".repeat(64)}` },
    authority: "non_canonical_governance_indexer_api",
    endpoint: "/phase13/governance/proposal",
  },
  {
    label: "phase13_governance_votes_api_reachable",
    path: "/phase13/governance/votes",
    body: { chainId: 84532, proposalId: `0x${"0".repeat(64)}` },
    authority: "non_canonical_governance_indexer_api",
    endpoint: "/phase13/governance/votes",
  },
] as const;
const USAGE = [
	"Usage: npm run indexer:compose-smoke -- --compose <compose.yml> [--health-url <url>] [--api-base-url <url>] [--expect-settlement-id <bytes32>] [--expect-economy-account <address> --expect-economy-asset-id <bytes32> --expect-economy-balance <uint>] [--expect-title-id <bytes32> --expect-title-owner <address>] [--expect-governance-proposal-id <bytes32> [--expect-governance-voter <address>]] [--indexer-service <name>] [--poll-attempts <count>] [--poll-delay-ms <ms>] [--keep-running] [--skip-compose|--hosted] [--out <report.json>] [--pretty]",
  "  --hosted-profile <string> [--hosted-auth-header <name> --hosted-auth-scheme <scheme> --hosted-auth-token-env <name>]",
  "",
  "Runs a local Docker Compose startup rehearsal and tears it down unless --keep-running is set.",
	"For hosted/deployed indexer rehearsals use --skip-compose/--hosted with --health-url and/or --api-base-url.",
  "Hosted profile/auth fallbacks:",
  "  INDEXER_HOSTED_PROFILE",
  "  INDEXER_HOSTED_AUTH_HEADER_NAME",
  "  INDEXER_HOSTED_AUTH_SCHEME",
  "  INDEXER_HOSTED_AUTH_TOKEN_ENV",
].join("\n");

export async function runPhase21IndexerComposeSmokeCli(
  args: readonly string[],
  io: Phase21IndexerComposeSmokeIo = nodeIo,
): Promise<Phase21IndexerComposeSmokeReport> {
  const parsed = parseArgs(args);
  const env = { ...process.env, ...(io.env ?? {}) };
  const hostedProfile = parsed.hostedProfile ?? env.INDEXER_HOSTED_PROFILE ?? (parsed.hosted ? DEFAULT_HOSTED_PROFILE : undefined);
  const hostedAuthHeaderName =
    parsed.hostedAuthHeaderName ??
    env.INDEXER_HOSTED_AUTH_HEADER_NAME ??
    (parsed.hosted ? "Authorization" : undefined);
  const hostedAuthScheme =
    parsed.hostedAuthScheme ?? env.INDEXER_HOSTED_AUTH_SCHEME ?? (parsed.hosted ? "Bearer" : undefined);
  const hostedAuthTokenEnv = parsed.hostedAuthTokenEnv ?? env.INDEXER_HOSTED_AUTH_TOKEN_ENV;
  const hostedAuthToken = hostedAuthTokenEnv ? env[hostedAuthTokenEnv] : undefined;
  const hostedAuthTokenEnvConfigured = hostedAuthTokenEnv !== undefined;
  const hostedAuthHeaders = buildHostedAuthHeaders({
    hostedMode: parsed.hosted,
    headerName: hostedAuthHeaderName,
    authScheme: hostedAuthScheme,
    token: hostedAuthToken,
  });
  const preflightBlockers = parsed.skipCompose ? [] : validateComposeText(await io.readText(parsed.composePath), parsed.indexerService);
  const commandLabels: string[] = [];
  const checks: string[] = [];
  const blockers: string[] = [...preflightBlockers];
  const warnings: string[] = [];
  let attempts = 0;
  let stackStarted = false;

  try {
    if (parsed.hosted) {
      checks.push("compose_smoke_hosted_indexer_probe_mode");
      checks.push("compose_smoke_not_requested_hosted_indexer_probe");
      if (hostedProfile) checks.push("compose_smoke_hosted_profile_configured");
      else blockers.push("compose_smoke_hosted_profile_missing");
      if (hostedAuthHeaderName) checks.push("compose_smoke_hosted_auth_header_name_configured");
      else blockers.push("compose_smoke_hosted_auth_header_name_missing");
      if (hostedAuthScheme) checks.push("compose_smoke_hosted_auth_scheme_configured");
      else blockers.push("compose_smoke_hosted_auth_scheme_missing");
      if (hostedAuthTokenEnvConfigured) checks.push("compose_smoke_hosted_auth_token_env_configured");
      else blockers.push("compose_smoke_hosted_auth_token_env_missing");
      if (hostedAuthToken) checks.push("compose_smoke_hosted_auth_token_configured");
      else blockers.push("compose_smoke_hosted_auth_token_missing");
    } else {
      checks.push("compose_smoke_not_requested_hosted_indexer_probe");
    }

    if (blockers.length === 0) {
      if (parsed.skipCompose) {
        checks.push("compose_smoke_not_requested_local_stack_health_log_readiness");
        warnings.push("indexer_api_is_rebuildable_not_hosted_deployment_evidence");
      } else {
        await runRequired(io, commandLabels, "compose_config_validated", "docker", [
          "compose",
          "-f",
          parsed.composePath,
          "config",
          "--quiet",
        ]);
        checks.push("compose_config_validated");

        await runRequired(io, commandLabels, "compose_stack_started", "docker", [
          "compose",
          "-f",
          parsed.composePath,
          "up",
          "--build",
          "-d",
        ]);
        stackStarted = true;
        checks.push("compose_stack_started");
      }

      if (!parsed.skipCompose) {
        const state = await pollIndexerHealthy(io, commandLabels, parsed);
        attempts = state.attempts;
        if (state.ready) checks.push("indexer_container_running_or_healthy");
        else blockers.push("indexer_container_not_running_or_healthy");

        const logs = await pollIndexerStartupLogs(io, commandLabels, parsed);
        attempts = Math.max(attempts, logs.attempts);
        if (logs.found) {
          checks.push("compose_indexer_logs_read");
          checks.push("indexer_startup_smoke_passed_in_container_logs");
        } else {
          blockers.push("indexer_startup_smoke_log_marker_missing");
        }
      } else {
        checks.push("indexer_container_running_or_healthy_not_requested_in_hosted_mode");
        checks.push("indexer_startup_smoke_passed_in_container_logs_not_requested_in_hosted_mode");
      }

      if (parsed.healthUrl) {
        const health = await pollIndexerHealthEndpoint(io, parsed, hostedAuthHeaders);
        attempts = Math.max(attempts, health.attempts);
        if (health.reachable) {
          checks.push("indexer_health_endpoint_reachable");
          checks.push("indexer_health_endpoint_non_canonical_body_valid");
          if (health.readyForTraffic) checks.push("indexer_health_endpoint_ready_for_traffic");
          else warnings.push("indexer_health_endpoint_not_ready_for_traffic_local_rehearsal");
        } else {
          blockers.push("indexer_health_endpoint_not_reachable");
        }
      } else {
        checks.push("indexer_health_endpoint_probe_not_requested");
      }

      if (parsed.apiBaseUrl) {
        const api = await pollIndexerApiRoutes(io, parsed, hostedAuthHeaders);
        attempts = Math.max(attempts, api.attempts);
        checks.push(...api.checks);
        blockers.push(...api.blockers);
        if (api.warnings.length > 0) warnings.push(...api.warnings);
      } else {
        checks.push("indexer_api_route_probe_not_requested");
      }
    }
  } catch (error) {
    blockers.push(error instanceof Error ? error.message : String(error));
  } finally {
    if (stackStarted && !parsed.keepRunning && !parsed.skipCompose) {
      const down = await io.run("docker", ["compose", "-f", parsed.composePath, "down", "-v"]);
      commandLabels.push("compose_stack_torn_down");
      if (down.exitCode === 0) checks.push("compose_stack_torn_down");
      else blockers.push(`compose_stack_teardown_failed:${redactSecrets(down.stderr || down.stdout)}`);
    }
  }

  const uniqueBlockers = [...new Set(blockers)].sort();
  const report: Phase21IndexerComposeSmokeReport = {
    schemaVersion: "phase21.indexer_compose_smoke.v1",
    authority: "non_canonical_indexer_compose_smoke",
    canonicalAuthority: false,
    status: uniqueBlockers.length === 0 ? "passed" : "failed",
    composePath: parsed.composePath,
    indexerService: parsed.indexerService,
    healthUrlRedacted: parsed.healthUrl ? redactUrl(parsed.healthUrl) : undefined,
    apiBaseUrlRedacted: parsed.apiBaseUrl ? redactUrl(parsed.apiBaseUrl) : undefined,
    hostedProfile,
    hostedAuthHeaderName,
    hostedAuthScheme,
    hostedAuthTokenEnvConfigured: hostedAuthTokenEnv !== undefined,
    hostedAuthTokenConfigured: Boolean(hostedAuthToken),
    keepRunning: parsed.keepRunning,
    attempts,
    checks,
    blockers: uniqueBlockers,
    warnings: [
      parsed.skipCompose ? "compose_smoke_is_hosted_endpoint_probe_not_local_rehearsal_evidence" : "compose_smoke_is_local_rehearsal_not_hosted_deployment_evidence",
      "indexer_api_is_rebuildable_not_canonical",
      ...warnings,
    ],
    commandLabels,
  };
  const json = `${JSON.stringify(report, null, parsed.pretty ? 2 : 0)}\n`;
  if (parsed.outPath) await io.writeText(parsed.outPath, json);
  else io.stdout(json);
  if (report.status === "failed") io.stderr(`Phase 21 indexer compose smoke failed: ${report.blockers.join(", ")}\n`);
  return report;
}

async function pollIndexerApiRoutes(
  io: Phase21IndexerComposeSmokeIo,
  parsed: ParsedArgs,
  headers?: Readonly<Record<string, string>>,
): Promise<{ attempts: number; checks: string[]; blockers: string[]; warnings: string[] }> {
  if (!parsed.apiBaseUrl) return { attempts: 0, checks: [], blockers: ["indexer_api_base_url_missing"], warnings: [] };
  for (let attempt = 1; attempt <= parsed.pollAttempts; attempt++) {
    if (attempt > 1 && parsed.pollDelayMs > 0) await sleep(parsed.pollDelayMs);
    const checks: string[] = [];
    const blockers: string[] = [];
    const warnings: string[] = [];
    for (const probe of API_ROUTE_PROBES) {
      try {
        const response = await io.requestJson({
          method: "POST",
          url: joinUrl(parsed.apiBaseUrl, probe.path),
          body: apiProbeBody(probe, parsed),
          headers: headers,
        });
        const body = response.body as Record<string, unknown>;
        if (response.statusCode === 200 && body.authority === probe.authority && body.endpoint === probe.endpoint) {
          checks.push(probe.label);
          const expectation = validateProbeExpectation(probe.label, body, parsed);
          checks.push(...expectation.checks);
          blockers.push(...expectation.blockers);
          warnings.push(...expectation.warnings);
        } else {
          blockers.push(`${probe.label}_invalid_response`);
        }
      } catch {
        blockers.push(`${probe.label}_request_failed`);
      }
    }
    if (blockers.length === 0) return { attempts: attempt, checks, blockers, warnings };
    if (attempt === parsed.pollAttempts) return { attempts: attempt, checks, blockers, warnings };
  }
  return { attempts: parsed.pollAttempts, checks: [], blockers: ["indexer_api_route_probe_failed"], warnings: [] };
}

function apiProbeBody(probe: (typeof API_ROUTE_PROBES)[number], parsed: ParsedArgs): unknown {
  if (
    probe.label === "phase21_economy_balance_api_reachable" &&
    parsed.expectedEconomyAccount &&
    parsed.expectedEconomyAssetId
  ) {
    return {
      chainId: 84532,
      account: parsed.expectedEconomyAccount,
      assetId: parsed.expectedEconomyAssetId,
    };
  }
  if (probe.label === "phase21_title_get_api_reachable" && parsed.expectedTitleId) {
    return { chainId: 84532, titleId: parsed.expectedTitleId };
  }
  if (probe.label === "phase21_titles_by_owner_api_reachable" && parsed.expectedTitleOwner) {
    return { chainId: 84532, owner: parsed.expectedTitleOwner };
  }
  if (
    (probe.label === "phase13_governance_proposal_api_reachable" ||
      probe.label === "phase13_governance_votes_api_reachable") &&
    parsed.expectedGovernanceProposalId
  ) {
    return { chainId: 84532, proposalId: parsed.expectedGovernanceProposalId };
  }
  return probe.body;
}

function validateProbeExpectation(
  label: string,
  body: Record<string, unknown>,
  parsed: ParsedArgs,
): { checks: string[]; blockers: string[]; warnings: string[] } {
  if (label === "phase21_settlement_sync_api_reachable" && parsed.expectedSettlementId) {
    return validateExpectedSettlement(body, parsed.expectedSettlementId, parsed.skipCompose);
  }
  if (
    label === "phase21_economy_balance_api_reachable" &&
    parsed.expectedEconomyAccount &&
    parsed.expectedEconomyAssetId &&
    parsed.expectedEconomyBalance
  ) {
    return validateExpectedEconomyBalance(body, parsed, parsed.skipCompose);
  }
  if (label === "phase21_title_get_api_reachable" && parsed.expectedTitleId && parsed.expectedTitleOwner) {
    return validateExpectedTitleGet(body, parsed, parsed.skipCompose);
  }
  if (label === "phase21_titles_by_owner_api_reachable" && parsed.expectedTitleId && parsed.expectedTitleOwner) {
    return validateExpectedTitleByOwner(body, parsed, parsed.skipCompose);
  }
  if (label === "phase13_governance_proposal_api_reachable" && parsed.expectedGovernanceProposalId) {
    return validateExpectedGovernanceProposal(body, parsed.expectedGovernanceProposalId, parsed.skipCompose);
  }
  if (label === "phase13_governance_votes_api_reachable" && parsed.expectedGovernanceProposalId) {
    return validateExpectedGovernanceVotes(body, parsed, parsed.skipCompose);
  }
  return { checks: [], blockers: [], warnings: [] };
}

function validateExpectedSettlement(
  body: Record<string, unknown>,
  expectedSettlementId: string,
  hostedMode: boolean,
): { checks: string[]; blockers: string[]; warnings: string[] } {
  const diff = isRecord(body.diff) ? body.diff : undefined;
  const changedSettlements = Array.isArray(diff?.changedSettlements) ? diff.changedSettlements : [];
  const found = changedSettlements.some(
    (entry) => isRecord(entry) && lowerString(entry.settlementId) === expectedSettlementId.toLowerCase(),
  );
  return found
    ? {
        checks: ["phase21_expected_settlement_mirror_visible"],
        blockers: [],
        warnings: [
          hostedMode
            ? "phase21_expected_settlement_mirror_is_hosted_deployment_not_canonical"
            : "phase21_expected_settlement_mirror_is_local_rehearsal_not_canonical",
        ],
      }
    : { checks: [], blockers: ["phase21_expected_settlement_mirror_missing"], warnings: [] };
}

function validateExpectedEconomyBalance(
  body: Record<string, unknown>,
  parsed: ParsedArgs,
  hostedMode: boolean,
): { checks: string[]; blockers: string[]; warnings: string[] } {
  const balance = isRecord(body.balance) ? body.balance : undefined;
  const found =
    body.found === true &&
    balance !== undefined &&
    lowerString(balance.account) === parsed.expectedEconomyAccount?.toLowerCase() &&
    lowerString(balance.assetId) === parsed.expectedEconomyAssetId?.toLowerCase() &&
    String(balance.balance ?? "") === parsed.expectedEconomyBalance;
  return found
    ? {
        checks: ["phase21_expected_economy_balance_mirror_visible"],
        blockers: [],
        warnings: [
          hostedMode
            ? "phase21_expected_economy_balance_mirror_is_hosted_deployment_not_canonical"
            : "phase21_expected_economy_balance_mirror_is_local_rehearsal_not_canonical",
        ],
      }
    : { checks: [], blockers: ["phase21_expected_economy_balance_mirror_missing"], warnings: [] };
}

function validateExpectedTitleGet(
  body: Record<string, unknown>,
  parsed: ParsedArgs,
  hostedMode: boolean,
): { checks: string[]; blockers: string[]; warnings: string[] } {
  const title = isRecord(body.title) ? body.title : undefined;
  const found =
    body.found === true &&
    title !== undefined &&
    lowerString(title.titleId) === parsed.expectedTitleId?.toLowerCase() &&
    lowerString(title.owner) === parsed.expectedTitleOwner?.toLowerCase();
  return found
    ? {
        checks: ["phase21_expected_title_mirror_visible"],
        blockers: [],
        warnings: [
          hostedMode
            ? "phase21_expected_title_mirror_is_hosted_deployment_not_canonical"
            : "phase21_expected_title_mirror_is_local_rehearsal_not_canonical",
        ],
      }
    : { checks: [], blockers: ["phase21_expected_title_mirror_missing"], warnings: [] };
}

function validateExpectedTitleByOwner(
  body: Record<string, unknown>,
  parsed: ParsedArgs,
  hostedMode: boolean,
): { checks: string[]; blockers: string[]; warnings: string[] } {
  const titles = Array.isArray(body.titles) ? body.titles : [];
  const found = titles.some(
    (entry) =>
      isRecord(entry) &&
      lowerString(entry.titleId) === parsed.expectedTitleId?.toLowerCase() &&
      lowerString(entry.owner) === parsed.expectedTitleOwner?.toLowerCase(),
  );
  return found
    ? {
        checks: ["phase21_expected_title_owner_mirror_visible"],
        blockers: [],
        warnings: [
          hostedMode
            ? "phase21_expected_title_owner_mirror_is_hosted_deployment_not_canonical"
            : "phase21_expected_title_owner_mirror_is_local_rehearsal_not_canonical",
        ],
      }
    : { checks: [], blockers: ["phase21_expected_title_owner_mirror_missing"], warnings: [] };
}

function validateExpectedGovernanceProposal(
  body: Record<string, unknown>,
  expectedProposalId: string,
  hostedMode: boolean,
): { checks: string[]; blockers: string[]; warnings: string[] } {
  const proposal = isRecord(body.proposal) ? body.proposal : undefined;
  const found =
    body.found === true &&
    body.canonicalAuthority === false &&
    body.activationAuthority === false &&
    proposal !== undefined &&
    lowerString(proposal.proposalId) === expectedProposalId.toLowerCase();
  return found
    ? {
        checks: ["phase13_expected_governance_proposal_mirror_visible"],
        blockers: [],
        warnings: [
          hostedMode
            ? "phase13_expected_governance_mirror_is_hosted_deployment_not_activation_or_canon"
            : "phase13_expected_governance_mirror_is_local_rehearsal_not_activation_or_canon",
        ],
      }
    : { checks: [], blockers: ["phase13_expected_governance_proposal_mirror_missing"], warnings: [] };
}

function validateExpectedGovernanceVotes(
  body: Record<string, unknown>,
  parsed: ParsedArgs,
  hostedMode: boolean,
): { checks: string[]; blockers: string[]; warnings: string[] } {
  const votes = Array.isArray(body.votes) ? body.votes : [];
  const proposalMatches = lowerString(body.proposalId) === parsed.expectedGovernanceProposalId?.toLowerCase();
  const voteFound =
    !parsed.expectedGovernanceVoter ||
    votes.some((entry) => isRecord(entry) && lowerString(entry.voter) === parsed.expectedGovernanceVoter?.toLowerCase());
  const found = body.canonicalAuthority === false && body.activationAuthority === false && proposalMatches && voteFound;
  return found
    ? {
        checks: [
          parsed.expectedGovernanceVoter
            ? "phase13_expected_governance_vote_mirror_visible"
            : "phase13_governance_votes_probe_valid",
        ],
        blockers: [],
        warnings: [
          hostedMode
            ? "phase13_expected_governance_mirror_is_hosted_deployment_not_activation_or_canon"
            : "phase13_expected_governance_mirror_is_local_rehearsal_not_activation_or_canon",
        ],
      }
    : { checks: [], blockers: ["phase13_expected_governance_vote_mirror_missing"], warnings: [] };
}

async function pollIndexerHealthEndpoint(
  io: Phase21IndexerComposeSmokeIo,
  parsed: ParsedArgs,
  headers?: Readonly<Record<string, string>>,
): Promise<{ attempts: number; reachable: boolean; readyForTraffic: boolean }> {
  if (!parsed.healthUrl) return { attempts: 0, reachable: false, readyForTraffic: false };
  for (let attempt = 1; attempt <= parsed.pollAttempts; attempt++) {
    if (attempt > 1 && parsed.pollDelayMs > 0) await sleep(parsed.pollDelayMs);
      try {
      const response = await io.requestJson({ method: "GET", url: parsed.healthUrl, headers });
      const body = response.body as { authority?: unknown; endpoint?: unknown; readyForTraffic?: unknown };
      if (
        body.authority === "non_canonical_indexer_health_endpoint" &&
        body.endpoint === INDEXER_HEALTH_PATH &&
        typeof body.readyForTraffic === "boolean"
      ) {
        return { attempts: attempt, reachable: true, readyForTraffic: body.readyForTraffic };
      }
    } catch {
      // Keep polling until the container has bound the HTTP port.
    }
  }
  return { attempts: parsed.pollAttempts, reachable: false, readyForTraffic: false };
}

async function pollIndexerStartupLogs(
  io: Phase21IndexerComposeSmokeIo,
  commandLabels: string[],
  parsed: ParsedArgs,
): Promise<{ attempts: number; found: boolean }> {
  for (let attempt = 1; attempt <= parsed.pollAttempts; attempt++) {
    if (attempt > 1 && parsed.pollDelayMs > 0) await sleep(parsed.pollDelayMs);
    const logs = await runRequired(io, commandLabels, "compose_indexer_logs_read", "docker", [
      "compose",
      "-f",
      parsed.composePath,
      "logs",
      "--no-color",
      "--tail",
      "160",
      parsed.indexerService,
    ]);
    const redactedLogs = redactSecrets(`${logs.stdout}\n${logs.stderr}`);
    if (redactedLogs.includes('"status":"started"') && redactedLogs.includes("startup_smoke_passed")) {
      return { attempts: attempt, found: true };
    }
  }
  return { attempts: parsed.pollAttempts, found: false };
}

async function pollIndexerHealthy(
  io: Phase21IndexerComposeSmokeIo,
  commandLabels: string[],
  parsed: ParsedArgs,
): Promise<{ attempts: number; ready: boolean }> {
  for (let attempt = 1; attempt <= parsed.pollAttempts; attempt++) {
    if (attempt > 1 && parsed.pollDelayMs > 0) await sleep(parsed.pollDelayMs);
    const result = await io.run("docker", [
      "compose",
      "-f",
      parsed.composePath,
      "ps",
      "--format",
      "json",
      parsed.indexerService,
    ]);
    commandLabels.push("compose_indexer_ps");
    const text = redactSecrets(`${result.stdout}\n${result.stderr}`);
    if (result.exitCode === 0 && containerStateIsReady(text)) return { attempts: attempt, ready: true };
  }
  return { attempts: parsed.pollAttempts, ready: false };
}

function containerStateIsReady(text: string): boolean {
  if (!text.trim()) return false;
  const lower = text.toLowerCase();
  if (lower.includes("unhealthy") || lower.includes('"state":"exited"')) return false;
  return lower.includes('"state":"running"') || lower.includes('"health":"healthy"') || lower.includes("(healthy)");
}

async function runRequired(
  io: Phase21IndexerComposeSmokeIo,
  labels: string[],
  label: string,
  command: string,
  args: readonly string[],
): Promise<CommandResult> {
  const result = await io.run(command, args);
  labels.push(label);
  if (result.exitCode !== 0) {
    throw new Error(`${label}_failed:${redactSecrets(result.stderr || result.stdout)}`);
  }
  return result;
}

function validateComposeText(text: string, indexerService: string): string[] {
  const blockers: string[] = [];
  if (!text.includes("services:")) blockers.push("compose_services_missing");
  if (!text.includes(`${indexerService}:`)) blockers.push("compose_indexer_service_missing");
  if (!text.includes("env_file:")) blockers.push("compose_indexer_env_file_missing");
  return blockers;
}

function parseArgs(args: readonly string[]): ParsedArgs {
  const parsed: Partial<ParsedArgs> = {
    indexerService: DEFAULT_INDEXER_SERVICE,
    hosted: false,
    skipCompose: false,
    pollAttempts: 12,
    pollDelayMs: 2500,
    keepRunning: false,
    pretty: false,
  };
  for (let index = 0; index < args.length; index++) {
    const arg = args[index];
    if (arg === "--help" || arg === "-h") throw new CliUsageError(USAGE);
    if (arg === "--pretty") {
      parsed.pretty = true;
      continue;
    }
    if (arg === "--keep-running") {
      parsed.keepRunning = true;
      continue;
    }
    if (arg === "--skip-compose") {
      parsed.skipCompose = true;
      continue;
    }
    if (arg === "--hosted") {
      parsed.skipCompose = true;
      parsed.hosted = true;
      continue;
    }
    const value = args[index + 1];
    if (!value || value.startsWith("--")) throw new CliUsageError(`Missing value for ${arg}\n\n${USAGE}`);
    if (arg === "--compose") parsed.composePath = value;
    else if (arg === "--out") parsed.outPath = value;
    else if (arg === "--indexer-service") parsed.indexerService = value;
    else if (arg === "--health-url") parsed.healthUrl = value;
    else if (arg === "--api-base-url") parsed.apiBaseUrl = value;
    else if (arg === "--hosted-profile") parsed.hostedProfile = value;
    else if (arg === "--hosted-auth-header") parsed.hostedAuthHeaderName = value;
    else if (arg === "--hosted-auth-scheme") parsed.hostedAuthScheme = value;
    else if (arg === "--hosted-auth-token-env") parsed.hostedAuthTokenEnv = value;
    else if (arg === "--expect-settlement-id") parsed.expectedSettlementId = parseBytes32(value, arg);
    else if (arg === "--expect-economy-account") parsed.expectedEconomyAccount = parseAddress(value, arg);
    else if (arg === "--expect-economy-asset-id") parsed.expectedEconomyAssetId = parseBytes32(value, arg);
    else if (arg === "--expect-economy-balance") parsed.expectedEconomyBalance = parseUnsignedIntegerString(value, arg);
    else if (arg === "--expect-title-id") parsed.expectedTitleId = parseBytes32(value, arg);
    else if (arg === "--expect-title-owner") parsed.expectedTitleOwner = parseAddress(value, arg);
    else if (arg === "--expect-governance-proposal-id") parsed.expectedGovernanceProposalId = parseBytes32(value, arg);
    else if (arg === "--expect-governance-voter") parsed.expectedGovernanceVoter = parseAddress(value, arg);
    else if (arg === "--poll-attempts") parsed.pollAttempts = parsePositiveInteger(value, arg);
    else if (arg === "--poll-delay-ms") parsed.pollDelayMs = parseNonNegativeInteger(value, arg);
    else throw new CliUsageError(`Unknown argument: ${arg}\n\n${USAGE}`);
    index++;
  }
  if (!parsed.skipCompose && !parsed.composePath) throw new CliUsageError(USAGE);
  if (parsed.skipCompose && !parsed.apiBaseUrl && !parsed.healthUrl) {
    throw new CliUsageError("Hosted compose smoke requires --health-url and/or --api-base-url");
  }
  validateExpectedProbeArgs(parsed);
  if (parsed.skipCompose) {
    parsed.composePath = "<skip-compose-hosted-indexer>";
  }
  return parsed as ParsedArgs;
}

function validateExpectedProbeArgs(parsed: Partial<ParsedArgs>): void {
  const economyValues = [
    parsed.expectedEconomyAccount,
    parsed.expectedEconomyAssetId,
    parsed.expectedEconomyBalance,
  ].filter((value) => value !== undefined);
  const titleValues = [parsed.expectedTitleId, parsed.expectedTitleOwner].filter((value) => value !== undefined);
  const governanceValues = [parsed.expectedGovernanceProposalId, parsed.expectedGovernanceVoter].filter(
    (value) => value !== undefined,
  );
  if (
    (parsed.expectedSettlementId || economyValues.length > 0 || titleValues.length > 0 || governanceValues.length > 0) &&
    !parsed.apiBaseUrl
  ) {
    throw new CliUsageError("Expected settlement/economy/title/governance probes require --api-base-url");
  }
  if (economyValues.length > 0 && economyValues.length !== 3) {
    throw new CliUsageError(
      "Expected economy balance probe requires --expect-economy-account, --expect-economy-asset-id, and --expect-economy-balance",
    );
  }
  if (titleValues.length > 0 && titleValues.length !== 2) {
    throw new CliUsageError("Expected title probe requires --expect-title-id and --expect-title-owner");
  }
  if (parsed.expectedGovernanceVoter && !parsed.expectedGovernanceProposalId) {
    throw new CliUsageError("Expected governance voter probe requires --expect-governance-proposal-id");
  }
}

function parsePositiveInteger(value: string, label: string): number {
  const parsed = Number.parseInt(value, 10);
  if (!Number.isSafeInteger(parsed) || parsed <= 0 || String(parsed) !== value) {
    throw new CliUsageError(`${label} must be a positive integer`);
  }
  return parsed;
}

function parseNonNegativeInteger(value: string, label: string): number {
  const parsed = Number.parseInt(value, 10);
  if (!Number.isSafeInteger(parsed) || parsed < 0 || String(parsed) !== value) {
    throw new CliUsageError(`${label} must be a non-negative integer`);
  }
  return parsed;
}

function parseAddress(value: string, label: string): string {
  const normalized = value.toLowerCase();
  if (!/^0x[0-9a-f]{40}$/.test(normalized)) throw new CliUsageError(`${label} must be a 0x address`);
  return normalized;
}

function parseBytes32(value: string, label: string): string {
  const normalized = value.toLowerCase();
  if (!/^0x[0-9a-f]{64}$/.test(normalized)) throw new CliUsageError(`${label} must be a bytes32 hex value`);
  return normalized;
}

function parseUnsignedIntegerString(value: string, label: string): string {
  if (!/^(0|[1-9][0-9]*)$/.test(value)) throw new CliUsageError(`${label} must be an unsigned integer`);
  return value;
}

function lowerString(value: unknown): string {
  return typeof value === "string" ? value.toLowerCase() : "";
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function redactSecrets(value: string): string {
  return value
    .replace(/(postgres(?:ql)?:\/\/)[^@\s]+@/gi, "$1<redacted>@")
    .replace(/(https?:\/\/)[^:@/\s]+:[^@/\s]+@/gi, "$1<redacted>@")
    .replace(/([?&](?:apikey|api_key|key|token|password)=)[^&\s]+/gi, "$1<redacted>");
}

function redactUrl(value: string): string {
  try {
    const url = new URL(value);
    const auth = url.username || url.password ? "<redacted>@" : "";
    const query =
      url.searchParams.size > 0
        ? `?${[...url.searchParams.keys()].map((key) => `${key}=<redacted>`).join("&")}`
        : "";
    return `${url.protocol}//${auth}${url.host}${url.pathname}${query}`;
  } catch {
    return "<redacted-url>";
  }
}

function buildHostedAuthHeaders(input: {
  hostedMode: boolean;
  headerName: string | undefined;
  authScheme: string | undefined;
  token: string | undefined;
}): Readonly<Record<string, string>> | undefined {
  if (!input.hostedMode || !input.headerName || !input.token) {
    return undefined;
  }
  const normalizedScheme = input.authScheme?.trim();
  const normalizedToken = input.token.trim();
  const headerValue = normalizedScheme ? `${normalizedScheme} ${normalizedToken}` : normalizedToken;
  return { [input.headerName]: headerValue };
}

function joinUrl(baseUrl: string, path: string): string {
  const trimmed = baseUrl.replace(/\/+$/, "");
  return `${trimmed}${path.startsWith("/") ? path : `/${path}`}`;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

class CliUsageError extends Error {}

const nodeIo: Phase21IndexerComposeSmokeIo = {
  readText: (path) => readFile(path, "utf8"),
  writeText: (path, text) => writeFile(path, text, "utf8"),
  env: process.env,
  run: async (command, args) => {
    try {
      const { stdout, stderr } = await execFileAsync(command, [...args], { encoding: "utf8" });
      return { exitCode: 0, stdout, stderr };
    } catch (error) {
      const failure = error as { code?: number; stdout?: string; stderr?: string; message?: string };
      return {
        exitCode: typeof failure.code === "number" ? failure.code : 1,
        stdout: failure.stdout ?? "",
        stderr: failure.stderr ?? failure.message ?? String(error),
      };
    }
  },
  requestJson: async (request) => {
    const headers = { ...(request.headers ?? {}) };
    if (request.body !== undefined) {
      headers["content-type"] = "application/json";
    }
    const response = await fetch(request.url, {
      method: request.method,
      headers: Object.keys(headers).length > 0 ? headers : undefined,
      body: request.body === undefined ? undefined : JSON.stringify(request.body),
    });
    const text = await response.text();
    return {
      statusCode: response.status,
      body: text ? (JSON.parse(text) as unknown) : {},
    };
  },
  stdout: (text) => process.stdout.write(text),
  stderr: (text) => process.stderr.write(text),
};

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  runPhase21IndexerComposeSmokeCli(process.argv.slice(2)).then(
    (report) => {
      process.exitCode = report.status === "passed" ? 0 : 2;
    },
    (error) => {
      process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
      process.exitCode = error instanceof CliUsageError ? 2 : 1;
    },
  );
}
