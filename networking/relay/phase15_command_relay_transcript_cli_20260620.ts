import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { Phase15CommandRelay, type Phase15RelayCommand } from "./phase15_command_relay_20260521";
import {
  computePhase15MatchmakingAdmissionReportHash,
  type Phase15MatchmakingAdmissionReport,
} from "../matchmaking/phase15_matchmaking_service_20260521";

export interface Phase15RelayTranscriptAcceptedCommand {
  commandIndex: number;
  sessionId: string;
  participantId: string;
  sequence: number;
  commandType: string;
  commandHash: string;
}

export interface Phase15RelayTranscriptRejectedCommand {
  commandIndex: number;
  sessionId?: string;
  participantId?: string;
  sequence?: number;
  reason: string;
}

export interface Phase15RelayTranscriptReport {
  schemaVersion: "phase15.relay_transcript_report.v1";
  authority: "non_canonical_relay_transcript_rehearsal";
  canonicalAuthority: false;
  settlementAuthority: false;
  productionRelayAuthority: false;
  status: "passed" | "blocked";
  selectedCandidateId?: string;
  admissionReportHash?: string;
  acceptedCommands: readonly Phase15RelayTranscriptAcceptedCommand[];
  rejectedCommands: readonly Phase15RelayTranscriptRejectedCommand[];
  commandLogHash: string;
  checks: readonly string[];
  blockers: readonly string[];
  warnings: readonly string[];
  reportHash: string;
}

export interface Phase15RelayTranscriptCliIo {
  readText(path: string): Promise<string>;
  writeText(path: string, text: string): Promise<void>;
  stdout(text: string): void;
  stderr(text: string): void;
}

interface ParsedArgs {
  admissionPath?: string;
  commandsPath?: string;
  outPath?: string;
  pretty: boolean;
}

const USAGE =
  "Usage: npm run network:relay-transcript -- --admission <matchmaking-report.json> --commands <commands.json> [--out <relay-transcript.json>] [--pretty]";

const EMPTY_COMMAND_LOG_HASH = "sha256:" + "0".repeat(64);
const RELAY_WARNINGS = [
  "relay_transcript_is_local_rehearsal_not_deployed_relay",
  "deployed_relay_required_for_production",
  "validator_replay_service_required_for_production",
  "settlement_execution_remains_external",
];
const RELAY_REJECTION_REASONS = new Set(["out_of_sequence", "bad_previous_hash"]);

export async function runPhase15RelayTranscriptCli(
  args: readonly string[],
  io: Phase15RelayTranscriptCliIo = defaultIo(),
): Promise<Phase15RelayTranscriptReport> {
  const parsed = parseArgs(args);
  const preReadBlockers = validateParsedArgs(parsed);
  if (preReadBlockers.length > 0) {
    const report = finalizePhase15RelayTranscriptReport(buildReport({ blockers: preReadBlockers }));
    await emitReport(report, parsed, io);
    io.stderr(`Phase 15 relay transcript blocked: ${preReadBlockers.join(", ")}\n`);
    return report;
  }

  try {
    const admission = parseAdmissionJson(await io.readText(parsed.admissionPath!));
    const commands = parseCommandsJson(await io.readText(parsed.commandsPath!));
    const report = buildPhase15RelayTranscriptReport(admission, commands);
    await emitReport(report, parsed, io);
    if (report.status !== "passed") {
      io.stderr(`Phase 15 relay transcript blocked: ${report.blockers.join(", ")}\n`);
    }
    return report;
  } catch (error) {
    const report = finalizePhase15RelayTranscriptReport(
      buildReport({ blockers: [`relay_transcript_cli_failed:${messageFromError(error)}`] }),
    );
    await emitReport(report, parsed, io);
    io.stderr(`Phase 15 relay transcript failed: ${messageFromError(error)}\n`);
    return report;
  }
}

export function buildPhase15RelayTranscriptReport(
  admission: Phase15MatchmakingAdmissionReport,
  commands: readonly Phase15RelayCommand[],
): Phase15RelayTranscriptReport {
  const checks: string[] = [];
  const blockers = validateAdmission(admission);
  const relay = new Phase15CommandRelay();
  const acceptedCommands: Phase15RelayTranscriptAcceptedCommand[] = [];
  const rejectedCommands: Phase15RelayTranscriptRejectedCommand[] = [];

  if (commands.length === 0) blockers.push("relay_commands_missing");

  commands.forEach((command, index) => {
    const shapeError = validateCommandShape(command);
    if (shapeError) {
      rejectedCommands.push(buildRejectedCommand(command, index, shapeError));
      return;
    }

    const decision = relay.accept(command);
    if (!decision.accepted) {
      const reason =
        decision.reason && RELAY_REJECTION_REASONS.has(decision.reason) ? decision.reason : "relay_command_rejected";
      rejectedCommands.push(buildRejectedCommand(command, index, reason));
      return;
    }

    acceptedCommands.push({
      commandIndex: index,
      sessionId: command.session_id,
      participantId: command.participant_id,
      sequence: command.sequence,
      commandType: command.command_type,
      commandHash: computePhase15RelayCommandHash(command),
    });
  });

  if (acceptedCommands.length > 0) checks.push("relay_commands_accepted");
  if (rejectedCommands.length > 0) blockers.push("relay_command_rejected");
  if (admission.selectedCandidateId) checks.push("matchmaking_admission_bound");
  if (admission.reportHash && admission.reportHash === computePhase15MatchmakingAdmissionReportHash(admission)) {
    checks.push("matchmaking_admission_hash_verified");
  }

  return finalizePhase15RelayTranscriptReport(
    buildReport({
      status: blockers.length === 0 ? "passed" : "blocked",
      selectedCandidateId: admission.selectedCandidateId,
      admissionReportHash: admission.reportHash,
      acceptedCommands,
      rejectedCommands,
      checks,
      blockers,
      commandLogHash: computePhase15RelayTranscriptCommandLogHash(acceptedCommands),
    }),
  );
}

export function computePhase15RelayTranscriptReportHash(
  report: Phase15RelayTranscriptReport | Omit<Phase15RelayTranscriptReport, "reportHash">,
): string {
  const { reportHash: _reportHash, ...hashable } = report as Phase15RelayTranscriptReport;
  return `sha256:${createHash("sha256").update(canonicalizeJson(hashable)).digest("hex")}`;
}

export function computePhase15RelayTranscriptCommandLogHash(
  commands: readonly Phase15RelayTranscriptAcceptedCommand[],
): string {
  if (commands.length === 0) return EMPTY_COMMAND_LOG_HASH;
  return `sha256:${createHash("sha256").update(canonicalizeJson(commands)).digest("hex")}`;
}

function validateAdmission(admission: Phase15MatchmakingAdmissionReport): string[] {
  const blockers: string[] = [];
  if (admission.schemaVersion !== "phase15.matchmaking_admission_report.v1") {
    blockers.push("matchmaking_admission_schema_invalid");
  }
  if (admission.authority !== "non_canonical_matchmaking_admission_rehearsal") {
    blockers.push("matchmaking_admission_authority_invalid");
  }
  if (admission.status !== "matched") blockers.push("matchmaking_admission_not_matched");
  if (!admission.selectedCandidateId) blockers.push("matchmaking_selected_candidate_missing");
  if (admission.canonicalAuthority !== false) blockers.push("source_report_claims_canonical_authority");
  if (admission.settlementAuthority !== false) blockers.push("source_report_claims_settlement_authority");
  if (admission.productionRelayAuthority !== false) blockers.push("source_report_claims_production_relay_authority");
  if (admission.reportHash !== computePhase15MatchmakingAdmissionReportHash(admission)) {
    blockers.push("matchmaking_admission_hash_mismatch");
  }
  return blockers;
}

function validateCommandShape(command: Phase15RelayCommand): string | undefined {
  if (!isRecord(command)) return "relay_command_not_object";
  if (typeof command.session_id !== "string" || command.session_id.length === 0) return "relay_command_session_missing";
  if (typeof command.participant_id !== "string" || command.participant_id.length === 0) {
    return "relay_command_participant_missing";
  }
  if (!Number.isInteger(command.sequence) || command.sequence < 1) return "relay_command_sequence_invalid";
  if (typeof command.command_type !== "string" || command.command_type.length === 0) return "relay_command_type_missing";
  if (!isRecord(command.payload)) return "relay_command_payload_invalid";
  if (typeof command.previous_hash !== "string") return "relay_command_previous_hash_missing";
  return undefined;
}

function buildRejectedCommand(
  command: Partial<Phase15RelayCommand>,
  commandIndex: number,
  reason: string,
): Phase15RelayTranscriptRejectedCommand {
  return {
    commandIndex,
    sessionId: command.session_id,
    participantId: command.participant_id,
    sequence: command.sequence,
    reason,
  };
}

function computePhase15RelayCommandHash(command: Phase15RelayCommand): string {
  return `sha256:${createHash("sha256").update(canonicalizeJson(command)).digest("hex")}`;
}

function buildReport(
  overrides: Partial<Omit<Phase15RelayTranscriptReport, "schemaVersion" | "authority" | "canonicalAuthority" | "settlementAuthority" | "productionRelayAuthority" | "reportHash">>,
): Omit<Phase15RelayTranscriptReport, "reportHash"> {
  return {
    schemaVersion: "phase15.relay_transcript_report.v1",
    authority: "non_canonical_relay_transcript_rehearsal",
    canonicalAuthority: false,
    settlementAuthority: false,
    productionRelayAuthority: false,
    status: overrides.status ?? "blocked",
    selectedCandidateId: overrides.selectedCandidateId,
    admissionReportHash: overrides.admissionReportHash,
    acceptedCommands: overrides.acceptedCommands ?? [],
    rejectedCommands: overrides.rejectedCommands ?? [],
    commandLogHash: overrides.commandLogHash ?? EMPTY_COMMAND_LOG_HASH,
    checks: overrides.checks ?? [],
    blockers: overrides.blockers ?? [],
    warnings: overrides.warnings ?? RELAY_WARNINGS,
  };
}

function finalizePhase15RelayTranscriptReport(
  report: Omit<Phase15RelayTranscriptReport, "reportHash">,
): Phase15RelayTranscriptReport {
  return { ...report, reportHash: computePhase15RelayTranscriptReportHash(report) };
}

function parseArgs(args: readonly string[]): ParsedArgs {
  const parsed: ParsedArgs = { pretty: false };
  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index];
    const value = args[index + 1];
    if (arg === "--pretty") parsed.pretty = true;
    else if (arg === "--admission") {
      parsed.admissionPath = requireValue(arg, value);
      index += 1;
    } else if (arg === "--commands") {
      parsed.commandsPath = requireValue(arg, value);
      index += 1;
    } else if (arg === "--out") {
      parsed.outPath = requireValue(arg, value);
      index += 1;
    } else {
      throw new Error(`Unknown argument: ${arg}\n${USAGE}`);
    }
  }
  return parsed;
}

function validateParsedArgs(parsed: ParsedArgs): string[] {
  const blockers: string[] = [];
  if (!parsed.admissionPath) blockers.push("matchmaking_admission_path_missing");
  if (!parsed.commandsPath) blockers.push("relay_commands_path_missing");
  return blockers;
}

function parseAdmissionJson(text: string): Phase15MatchmakingAdmissionReport {
  const value = parseJsonObject(text, "matchmaking_admission_json_invalid");
  if (!isRecord(value)) throw new Error("matchmaking_admission_not_object");
  return value as unknown as Phase15MatchmakingAdmissionReport;
}

function parseCommandsJson(text: string): Phase15RelayCommand[] {
  const value = parseJsonObject(text, "relay_commands_json_invalid");
  const commands = Array.isArray(value) ? value : isRecord(value) && Array.isArray(value.commands) ? value.commands : undefined;
  if (!commands) throw new Error("relay_commands_not_array");
  return commands as Phase15RelayCommand[];
}

function parseJsonObject(text: string, errorCode: string): unknown {
  try {
    return JSON.parse(text) as unknown;
  } catch {
    throw new Error(errorCode);
  }
}

function requireValue(arg: string, value: string | undefined): string {
  if (!value || value.startsWith("--")) throw new Error(`${arg} requires a value\n${USAGE}`);
  return value;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function canonicalizeJson(value: unknown): string {
  return JSON.stringify(sortForJson(value));
}

function sortForJson(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortForJson);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>)
        .filter(([, entry]) => entry !== undefined)
        .sort(([left], [right]) => left.localeCompare(right))
        .map(([key, entry]) => [key, sortForJson(entry)]),
    );
  }
  return value;
}

function messageFromError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

async function emitReport(
  report: Phase15RelayTranscriptReport,
  parsed: ParsedArgs,
  io: Phase15RelayTranscriptCliIo,
): Promise<void> {
  const text = JSON.stringify(report, null, parsed.pretty ? 2 : 0);
  if (parsed.outPath) await io.writeText(parsed.outPath, `${text}\n`);
  else io.stdout(`${text}\n`);
}

function defaultIo(): Phase15RelayTranscriptCliIo {
  return {
    readText: (path) => readFile(path, "utf8"),
    writeText: (path, text) => writeFile(path, text, "utf8"),
    stdout: (text) => process.stdout.write(text),
    stderr: (text) => process.stderr.write(text),
  };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  runPhase15RelayTranscriptCli(process.argv.slice(2)).then((report) => {
    if (report.status !== "passed") process.exitCode = 1;
  });
}
