import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import type {
  Phase15TransportSimulationCaseReport,
  Phase15TransportSimulationReport,
} from "./phase15_transport_simulation_harness_20260606";

const SHA256_PATTERN = /^sha256:[a-f0-9]{64}$/;

export interface Phase15TransportReplayArchiveItem {
  caseId: string;
  archiveKey: string;
  sourceCommandLogHash: string;
  sourceTransportTranscriptHash: string;
  sourceReplayEvidenceHash: string;
  replayEnforcementGate: "validator_review" | "quarantine" | "blocked" | "no_settlement";
  acceptedCommandCount: number;
  droppedPacketCount: number;
  verifiedCommandSignatureCount: number;
  requiresDeployedRelayStorage: true;
  requiresValidatorReplayService: true;
  canonicalAuthority: false;
  settlementAuthority: false;
  archiveItemHash: string;
}

export interface Phase15TransportReplayStorageHandoff {
  schemaVersion: "phase15.transport_replay_storage_handoff.v1";
  authority: "non_canonical_transport_replay_storage_handoff";
  canonicalAuthority: false;
  settlementAuthority: false;
  status: "ready_for_local_archive" | "blocked" | "failed";
  sourceReportPath?: string;
  sourceReportHash?: string;
  caseCount: number;
  archiveItemCount: number;
  validatorReviewItemCount: number;
  quarantineItemCount: number;
  blockedItemCount: number;
  archiveItems: Phase15TransportReplayArchiveItem[];
  checks: string[];
  blockers: string[];
  warnings: string[];
  reportHash: string;
  handoffHash?: string;
}

export function parsePhase15TransportReplayStorageHandoffReport(text: string): Phase15TransportSimulationReport {
  const parsed = JSON.parse(text) as Phase15TransportSimulationReport;
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("source_report_json_not_object");
  }
  return parsed;
}

export function computePhase15TransportReplayStorageHandoffReportHash(
  handoff: Phase15TransportReplayStorageHandoff | Omit<Phase15TransportReplayStorageHandoff, "reportHash">,
): string {
  const unsigned = { ...handoff } as Partial<Phase15TransportReplayStorageHandoff>;
  delete unsigned.reportHash;
  return stableHash(unsigned);
}

export function buildPhase15TransportReplayStorageHandoff(
  report: Phase15TransportSimulationReport,
  sourceReportPath?: string,
): Phase15TransportReplayStorageHandoff {
  const blockers: string[] = [];
  const checks: string[] = [];
  const warnings = [
    "transport_replay_storage_handoff_is_local_only",
    "deployed_relay_storage_required_for_production",
    "validator_replay_service_required_for_production",
    "settlement_execution_remains_external",
  ];

  if (report.schemaVersion !== "phase15.transport_simulation_report.v1") blockers.push("source_report_schema_invalid");
  else checks.push("source_report_schema_valid");
  if (report.authority !== "non_canonical_transport_simulation_harness") blockers.push("source_report_authority_invalid");
  else checks.push("source_report_authority_non_canonical");
  if (report.status !== "passed") blockers.push("source_report_not_passed");
  else checks.push("source_report_passed");
  if (report.canonicalAuthority !== false) blockers.push("source_report_claims_canonical_authority");
  else checks.push("source_report_non_canonical");
  if (report.settlementAuthority !== false) blockers.push("source_report_claims_settlement_authority");
  else checks.push("source_report_non_settlement");

  const caseReports = Array.isArray(report.caseReports) ? report.caseReports : [];
  if (caseReports.length === 0) blockers.push("source_report_case_reports_missing");

  const archiveItems = caseReports.map((caseReport) => buildArchiveItem(caseReport, blockers));
  if (archiveItems.length === 0) blockers.push("transport_replay_archive_items_missing");
  else checks.push("transport_replay_archive_items_built");
  if (archiveItems.every((item) => SHA256_PATTERN.test(item.sourceCommandLogHash) && SHA256_PATTERN.test(item.sourceReplayEvidenceHash))) {
    checks.push("transport_replay_hashes_bound");
  }
  if (archiveItems.some((item) => item.replayEnforcementGate === "validator_review")) {
    checks.push("validator_review_items_present");
  }
  if (archiveItems.some((item) => item.replayEnforcementGate === "quarantine")) checks.push("quarantine_items_present");
  if (archiveItems.every((item) => item.canonicalAuthority === false && item.settlementAuthority === false)) {
    checks.push("transport_replay_storage_handoff_non_canonical");
  }

  const uniqueBlockers = Array.from(new Set(blockers));
  const base: Omit<Phase15TransportReplayStorageHandoff, "reportHash" | "handoffHash"> = {
    schemaVersion: "phase15.transport_replay_storage_handoff.v1",
    authority: "non_canonical_transport_replay_storage_handoff",
    canonicalAuthority: false,
    settlementAuthority: false,
    status: uniqueBlockers.length === 0 ? "ready_for_local_archive" : "blocked",
    sourceReportPath,
    sourceReportHash: stableHash(report),
    caseCount: caseReports.length,
    archiveItemCount: archiveItems.length,
    validatorReviewItemCount: archiveItems.filter((item) => item.replayEnforcementGate === "validator_review").length,
    quarantineItemCount: archiveItems.filter((item) => item.replayEnforcementGate === "quarantine").length,
    blockedItemCount: archiveItems.filter((item) => item.replayEnforcementGate === "blocked").length,
    archiveItems,
    checks: Array.from(new Set(checks)),
    blockers: uniqueBlockers,
    warnings,
  };
  return finalizeReport({ ...base, handoffHash: stableHash(base) });
}

export async function runPhase15TransportReplayStorageHandoffCli(
  argv = process.argv.slice(2),
  io: {
    readText?: (path: string) => Promise<string>;
    writeText?: (path: string, text: string) => Promise<void>;
    stdout?: (text: string) => void;
    stderr?: (text: string) => void;
  } = {},
): Promise<Phase15TransportReplayStorageHandoff> {
  const input = parseArgs(argv);
  const readText = io.readText ?? ((path) => readFile(path, "utf8"));
  const writeText = io.writeText ?? ((path, text) => writeFile(path, text, "utf8"));
  const stdout = io.stdout ?? ((text) => process.stdout.write(text));
  const stderr = io.stderr ?? ((text) => process.stderr.write(text));
  try {
    if (!input.reportPath) throw new Error("report_path_required");
    const report = parsePhase15TransportReplayStorageHandoffReport(await readText(input.reportPath));
    const handoff = buildPhase15TransportReplayStorageHandoff(report, input.reportPath);
    const rendered = JSON.stringify(handoff, null, input.pretty ? 2 : 0);
    if (input.outPath) await writeText(input.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    if (handoff.status !== "ready_for_local_archive") {
      stderr(`Phase 15 transport replay storage handoff ${handoff.status}: ${handoff.blockers.join(", ")}\n`);
    }
    return handoff;
  } catch (error) {
    const handoff = finalizeReport({
      schemaVersion: "phase15.transport_replay_storage_handoff.v1",
      authority: "non_canonical_transport_replay_storage_handoff",
      canonicalAuthority: false,
      settlementAuthority: false,
      status: "failed",
      sourceReportPath: input.reportPath,
      caseCount: 0,
      archiveItemCount: 0,
      validatorReviewItemCount: 0,
      quarantineItemCount: 0,
      blockedItemCount: 0,
      archiveItems: [],
      checks: [],
      blockers: [`transport_replay_storage_handoff_failed:${messageFromError(error)}`],
      warnings: ["transport_replay_storage_handoff_is_local_only"],
    });
    const rendered = JSON.stringify(handoff, null, input.pretty ? 2 : 0);
    if (input.outPath) await writeText(input.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    stderr(`Phase 15 transport replay storage handoff failed: ${messageFromError(error)}\n`);
    return handoff;
  }
}

function buildArchiveItem(
  report: Phase15TransportSimulationCaseReport,
  blockers: string[],
): Phase15TransportReplayArchiveItem {
  if (!report.caseId?.trim()) blockers.push("archive_item_case_id_missing");
  if (!SHA256_PATTERN.test(report.commandLogHash)) blockers.push(`${report.caseId}:command_log_hash_invalid`);
  if (!SHA256_PATTERN.test(report.transportTranscriptHash)) blockers.push(`${report.caseId}:transport_transcript_hash_invalid`);
  if (!SHA256_PATTERN.test(report.replayEvidenceHash)) blockers.push(`${report.caseId}:replay_evidence_hash_invalid`);
  if (report.status !== "passed") blockers.push(`${report.caseId}:case_report_not_passed`);

  const base = {
    caseId: report.caseId,
    sourceCommandLogHash: report.commandLogHash,
    sourceTransportTranscriptHash: report.transportTranscriptHash,
    sourceReplayEvidenceHash: report.replayEvidenceHash,
    replayEnforcementGate: report.replayEnforcementGate,
    acceptedCommandCount: report.acceptedCommandCount,
    droppedPacketCount: report.droppedPacketCount,
    verifiedCommandSignatureCount: report.verifiedCommandSignatureCount,
    requiresDeployedRelayStorage: true as const,
    requiresValidatorReplayService: true as const,
    canonicalAuthority: false as const,
    settlementAuthority: false as const,
  };
  const archiveKey = `phase15/transport-replay/${report.caseId}/${report.transportTranscriptHash.slice("sha256:".length, "sha256:".length + 16)}`;
  return {
    ...base,
    archiveKey,
    archiveItemHash: stableHash({ ...base, archiveKey }),
  };
}

function parseArgs(argv: string[]): { reportPath?: string; outPath?: string; pretty: boolean } {
  const parsed: { reportPath?: string; outPath?: string; pretty: boolean } = { pretty: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    const value = argv[i + 1];
    if (arg === "--report") {
      parsed.reportPath = value;
      i += 1;
    } else if (arg === "--out") {
      parsed.outPath = value;
      i += 1;
    } else if (arg === "--pretty") {
      parsed.pretty = true;
    } else if (arg === "--help" || arg === "-h") {
      throw new Error("usage: npm run network:transport-replay-handoff -- --report report.json [--out handoff.json] [--pretty]");
    } else {
      throw new Error(`unknown_arg:${arg}`);
    }
  }
  return parsed;
}

function finalizeReport(
  handoff: Omit<Phase15TransportReplayStorageHandoff, "reportHash">,
): Phase15TransportReplayStorageHandoff {
  return {
    ...handoff,
    reportHash: computePhase15TransportReplayStorageHandoffReportHash(handoff),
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
        .filter(([, item]) => item !== undefined)
        .sort(([left], [right]) => left.localeCompare(right))
        .map(([key, item]) => [key, canonicalize(item)]),
    );
  }
  return value;
}

function messageFromError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  runPhase15TransportReplayStorageHandoffCli().then((handoff) => {
    process.exitCode = handoff.status === "ready_for_local_archive" ? 0 : 2;
  });
}
