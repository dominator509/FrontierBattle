import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import type {
  Phase16HostAbuseReputationCaseReport,
  Phase16HostAbuseReputationMatrixReport,
} from "./phase16_host_abuse_reputation_matrix_20260608";

export interface Phase16HostDiscoveryHandoffEntry {
  hostId: string;
  discoverable: boolean;
  highRiskEligible: boolean;
  hostState: Phase16HostAbuseReputationCaseReport["hostState"];
  reputationScore: number;
  supportedSessionTiers: ("standard" | "high_review_required")[];
  relayAdvertisement: {
    advertisementId: string;
    hostId: string;
    discoveryScope: "local_rehearsal_only";
    requiredExternalEndpoint: "deployed_relay_or_p2p_endpoint_required";
    requiresLiveReputationNetwork: true;
    requiresModerationReview: boolean;
    requiresValidatorNetwork: true;
    canonicalAuthority: false;
    settlementAuthority: false;
  };
  reasonCodes: string[];
  sourceCaseHash: string;
  entryHash: string;
}

export interface Phase16HostDiscoveryHandoffReport {
  schemaVersion: "phase16.host_discovery_handoff.v1";
  authority: "non_canonical_host_discovery_handoff";
  reportHash: string;
  canonicalAuthority: false;
  settlementAuthority: false;
  productionDiscoveryAuthority: false;
  productionModerationAuthority: false;
  status: "ready_for_local_discovery_rehearsal" | "blocked" | "failed";
  sourceReportPath?: string;
  sourceReportHash?: string;
  matrixId?: string;
  hostCount: number;
  discoverableHostCount: number;
  highRiskEligibleHostCount: number;
  blockedHostCount: number;
  discoveryEntries: Phase16HostDiscoveryHandoffEntry[];
  blockedHostIds: string[];
  blockers: string[];
  warnings: string[];
  checks: string[];
  handoffHash?: string;
}

export function computePhase16HostDiscoveryHandoffReportHash(report: Phase16HostDiscoveryHandoffReport): string {
  const { reportHash: _ignored, ...payload } = report;
  return stableHash(payload);
}

export function parsePhase16HostAbuseReputationReport(text: string): Phase16HostAbuseReputationMatrixReport {
  const parsed = JSON.parse(text) as Phase16HostAbuseReputationMatrixReport;
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("phase16_host_abuse_reputation_report_json_not_object");
  }
  return parsed;
}

export function buildPhase16HostDiscoveryHandoff(
  report: Phase16HostAbuseReputationMatrixReport,
  sourceReportPath?: string,
): Phase16HostDiscoveryHandoffReport {
  const blockers: string[] = [];
  const warnings = [
    "host_discovery_handoff_is_local_rehearsal_not_deployed_discovery",
    "deployed_relay_matchmaking_required_for_production",
    "live_host_reputation_network_required_for_production",
    "production_moderation_required_for_public_discovery",
    "validator_network_required_for_high_risk_sessions",
  ];
  const checks: string[] = [];

  if (report.schemaVersion !== "phase16.host_abuse_reputation_matrix_report.v1") blockers.push("source_report_schema_invalid");
  else checks.push("source_host_abuse_report_schema_valid");
  if (report.authority !== "non_canonical_host_abuse_reputation_rehearsal") blockers.push("source_report_authority_invalid");
  else checks.push("source_host_abuse_report_non_canonical_rehearsal");
  if (report.status !== "passed") blockers.push("source_report_not_passed");
  else checks.push("source_host_abuse_report_passed");
  if (report.canonicalAuthority !== false) blockers.push("source_report_claims_canonical_authority");
  else checks.push("source_report_non_canonical");
  if (report.settlementAuthority !== false) blockers.push("source_report_claims_settlement_authority");
  else checks.push("source_report_non_settlement");
  if (report.productionModerationAuthority !== false) blockers.push("source_report_claims_production_moderation_authority");
  else checks.push("source_report_not_production_moderation");

  const cases = Array.isArray(report.cases) ? report.cases : [];
  const discoveryEntries = cases
    .filter((entry) => entry.discoverable)
    .map((entry) => buildDiscoveryEntry(entry))
    .sort((left, right) => left.hostId.localeCompare(right.hostId));
  const blockedHostIds = cases.filter((entry) => !entry.discoverable).map((entry) => entry.hostId).sort();

  if (discoveryEntries.length === 0) blockers.push("discoverable_hosts_missing");
  else checks.push("discoverable_hosts_packaged");
  if (discoveryEntries.some((entry) => entry.highRiskEligible)) checks.push("high_risk_hosts_require_review");
  if (blockedHostIds.length > 0) checks.push("unsafe_hosts_removed_from_discovery");
  checks.push("host_discovery_handoff_non_canonical");

  const base: Omit<Phase16HostDiscoveryHandoffReport, "handoffHash" | "reportHash"> = {
    schemaVersion: "phase16.host_discovery_handoff.v1",
    authority: "non_canonical_host_discovery_handoff",
    canonicalAuthority: false,
    settlementAuthority: false,
    productionDiscoveryAuthority: false,
    productionModerationAuthority: false,
    status: blockers.length === 0 ? "ready_for_local_discovery_rehearsal" : "blocked",
    sourceReportPath,
    sourceReportHash: stableHash(report),
    matrixId: report.matrixId,
    hostCount: cases.length,
    discoverableHostCount: discoveryEntries.length,
    highRiskEligibleHostCount: discoveryEntries.filter((entry) => entry.highRiskEligible).length,
    blockedHostCount: blockedHostIds.length,
    discoveryEntries,
    blockedHostIds,
    blockers: Array.from(new Set(blockers)).sort(),
    warnings,
    checks: Array.from(new Set(checks)).sort(),
  };

  return finalizePhase16HostDiscoveryHandoffReport({
    ...base,
    reportHash: "",
    handoffHash: stableHash(base),
  });
}

export async function runPhase16HostDiscoveryHandoffCli(
  argv = process.argv.slice(2),
  io: {
    readText?: (path: string) => Promise<string>;
    writeText?: (path: string, text: string) => Promise<void>;
    stdout?: (text: string) => void;
    stderr?: (text: string) => void;
  } = {},
): Promise<Phase16HostDiscoveryHandoffReport> {
  const input = parseArgs(argv);
  const readText = io.readText ?? ((path) => readFile(path, "utf8"));
  const writeText = io.writeText ?? ((path, text) => writeFile(path, text, "utf8"));
  const stdout = io.stdout ?? ((text) => process.stdout.write(text));
  const stderr = io.stderr ?? ((text) => process.stderr.write(text));

  try {
    const report = parsePhase16HostAbuseReputationReport(await readText(input.reportPath));
    const handoff = buildPhase16HostDiscoveryHandoff(report, input.reportPath);
    const rendered = JSON.stringify(handoff, null, input.pretty ? 2 : 0);
    if (input.outPath) await writeText(input.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    if (handoff.status !== "ready_for_local_discovery_rehearsal") {
      stderr(`Phase 16 host discovery handoff blocked: ${handoff.blockers.join(", ")}\n`);
    }
    return handoff;
  } catch (error) {
    const handoff = finalizePhase16HostDiscoveryHandoffReport({
      schemaVersion: "phase16.host_discovery_handoff.v1",
      authority: "non_canonical_host_discovery_handoff",
      reportHash: "",
      canonicalAuthority: false,
      settlementAuthority: false,
      productionDiscoveryAuthority: false,
      productionModerationAuthority: false,
      status: "failed",
      sourceReportPath: input.reportPath,
      hostCount: 0,
      discoverableHostCount: 0,
      highRiskEligibleHostCount: 0,
      blockedHostCount: 0,
      discoveryEntries: [],
      blockedHostIds: [],
      blockers: [`phase16_host_discovery_handoff_failed:${messageFromError(error)}`],
      warnings: ["host_discovery_handoff_is_local_rehearsal_not_deployed_discovery"],
      checks: [],
    });
    const rendered = JSON.stringify(handoff, null, input.pretty ? 2 : 0);
    if (input.outPath) await writeText(input.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    stderr(`Phase 16 host discovery handoff failed: ${messageFromError(error)}\n`);
    return handoff;
  }
}

function finalizePhase16HostDiscoveryHandoffReport(
  report: Phase16HostDiscoveryHandoffReport,
): Phase16HostDiscoveryHandoffReport {
  return {
    ...report,
    reportHash: computePhase16HostDiscoveryHandoffReportHash(report),
  };
}

function buildDiscoveryEntry(entry: Phase16HostAbuseReputationCaseReport): Phase16HostDiscoveryHandoffEntry {
  const supportedSessionTiers: ("standard" | "high_review_required")[] = entry.highRiskEligible
    ? ["standard", "high_review_required"]
    : ["standard"];
  const relayAdvertisement = {
    advertisementId: stableHash({
      hostId: entry.hostId,
      caseHash: entry.caseHash,
      scope: "local_rehearsal_only",
    }),
    hostId: entry.hostId,
    discoveryScope: "local_rehearsal_only" as const,
    requiredExternalEndpoint: "deployed_relay_or_p2p_endpoint_required" as const,
    requiresLiveReputationNetwork: true as const,
    requiresModerationReview: entry.reasonCodes.length > 0 || entry.highRiskEligible,
    requiresValidatorNetwork: true as const,
    canonicalAuthority: false as const,
    settlementAuthority: false as const,
  };
  const entryWithoutHash = {
    hostId: entry.hostId,
    discoverable: entry.discoverable,
    highRiskEligible: entry.highRiskEligible,
    hostState: entry.hostState,
    reputationScore: entry.reputationScore,
    supportedSessionTiers,
    relayAdvertisement,
    reasonCodes: [...entry.reasonCodes].sort(),
    sourceCaseHash: entry.caseHash,
  };
  return {
    ...entryWithoutHash,
    entryHash: stableHash(entryWithoutHash),
  };
}

function parseArgs(argv: string[]): { reportPath: string; outPath?: string; pretty: boolean } {
  const input: { reportPath?: string; outPath?: string; pretty: boolean } = { pretty: false };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--report") input.reportPath = requireValue(argv, ++index, arg);
    else if (arg === "--out") input.outPath = requireValue(argv, ++index, arg);
    else if (arg === "--pretty") input.pretty = true;
    else if (arg === "--help" || arg === "-h") {
      throw new Error(
        "usage: npm run hosting:discovery-handoff -- --report host-abuse-report.json [--out handoff.json] [--pretty]",
      );
    } else {
      throw new Error(`unknown_arg:${arg}`);
    }
  }
  if (!input.reportPath) throw new Error("missing_required_arg:--report");
  return { reportPath: input.reportPath, outPath: input.outPath, pretty: input.pretty };
}

function stableHash(value: unknown): string {
  return `sha256:${createHash("sha256").update(JSON.stringify(stableJson(value))).digest("hex")}`;
}

function stableJson(value: unknown): unknown {
  if (Array.isArray(value)) return value.map((item) => stableJson(item));
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>)
        .sort(([left], [right]) => left.localeCompare(right))
        .map(([key, entry]) => [key, stableJson(entry)]),
    );
  }
  return value;
}

function requireValue(argv: string[], index: number, flag: string): string {
  const value = argv[index];
  if (!value || value.startsWith("--")) throw new Error(`missing_value:${flag}`);
  return value;
}

function messageFromError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  runPhase16HostDiscoveryHandoffCli().then((report) => {
    process.exitCode = report.status === "ready_for_local_discovery_rehearsal" ? 0 : 2;
  });
}
