import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import {
  buildPhase15CommandLogHash,
  computePhase15AntiCheatReplayDecisionAuditHash,
  enforcePhase15AntiCheatReplay,
  type Phase15AntiCheatReplayEnforcementDecision,
  type Phase15ReplayEnforcementRules,
} from "./phase15_anti_cheat_replay_enforcer_20260521";
import { phase15StableHash, type Phase15RuntimeCommand, type Phase15SessionRuntimeConfig } from "../session-runtime/phase15_session_runtime_20260527";
import {
  computePhase15RelayTranscriptCommandLogHash,
  computePhase15RelayTranscriptReportHash,
  type Phase15RelayTranscriptAcceptedCommand,
  type Phase15RelayTranscriptReport,
} from "../relay/phase15_command_relay_transcript_cli_20260620";

export interface Phase15RelayReplayEnforcementReport {
  schemaVersion: "phase15.relay_replay_enforcement_report.v1";
  authority: "non_canonical_relay_replay_enforcement_handoff";
  canonicalAuthority: false;
  settlementAuthority: false;
  validatorServiceAuthority: false;
  status: "ready_for_operator_review" | "blocked";
  sourceRelayTranscriptHash?: string;
  sessionId?: string;
  commandCount: number;
  replayEvidenceHash?: string;
  commandLogHash?: string;
  decision?: Phase15AntiCheatReplayEnforcementDecision;
  checks: readonly string[];
  blockers: readonly string[];
  warnings: readonly string[];
  reportHash: string;
}

export interface Phase15RelayReplayEnforcementCliIo {
  readText(path: string): Promise<string>;
  writeText(path: string, text: string): Promise<void>;
  stdout(text: string): void;
  stderr(text: string): void;
}

interface ParsedArgs {
  relayTranscriptPath?: string;
  sessionPath?: string;
  commandsPath?: string;
  postStateHashesPath?: string;
  rulesPath?: string;
  outPath?: string;
  pretty: boolean;
}

const USAGE =
  "Usage: npm run network:relay-replay-enforce -- --relay-transcript <relay-transcript.json> --session <session.json> --commands <runtime-commands.json> --post-state-hashes <post-state-hashes.json> [--rules <rules.json>] [--out <report.json>] [--pretty]";
const EMPTY_REPORT_HASH = "sha256:" + "0".repeat(64);
const WARNINGS = [
  "relay_replay_enforcement_is_local_handoff_not_deployed_validator",
  "deployed_validator_replay_service_required_for_production",
  "production_anti_cheat_service_required_for_production",
  "settlement_execution_remains_external",
];

export async function runPhase15RelayReplayEnforcementCli(
  args: readonly string[],
  io: Phase15RelayReplayEnforcementCliIo = defaultIo(),
): Promise<Phase15RelayReplayEnforcementReport> {
  const parsed = parseArgs(args);
  const preReadBlockers = validateParsedArgs(parsed);
  if (preReadBlockers.length > 0) {
    const report = finalizeReport(buildReport({ blockers: preReadBlockers }));
    await emitReport(report, parsed, io);
    io.stderr(`Phase 15 relay replay enforcement blocked: ${preReadBlockers.join(", ")}\n`);
    return report;
  }

  try {
    const relayTranscript = parseRelayTranscriptJson(await io.readText(parsed.relayTranscriptPath!));
    const session = parseSessionJson(await io.readText(parsed.sessionPath!));
    const commands = parseCommandsJson(await io.readText(parsed.commandsPath!));
    const postStateHashes = parsePostStateHashesJson(await io.readText(parsed.postStateHashesPath!));
    const rules = parsed.rulesPath ? parseRulesJson(await io.readText(parsed.rulesPath)) : undefined;
    const report = buildPhase15RelayReplayEnforcementReport({ relayTranscript, session, commands, postStateHashes, rules });
    await emitReport(report, parsed, io);
    if (report.status !== "ready_for_operator_review") {
      io.stderr(`Phase 15 relay replay enforcement blocked: ${report.blockers.join(", ")}\n`);
    }
    return report;
  } catch (error) {
    const report = finalizeReport(buildReport({ blockers: [`relay_replay_enforcement_cli_failed:${messageFromError(error)}`] }));
    await emitReport(report, parsed, io);
    io.stderr(`Phase 15 relay replay enforcement failed: ${messageFromError(error)}\n`);
    return report;
  }
}

export function buildPhase15RelayReplayEnforcementReport(input: {
  relayTranscript: Phase15RelayTranscriptReport;
  session: Phase15SessionRuntimeConfig;
  commands: readonly Phase15RuntimeCommand[];
  postStateHashes: Readonly<Record<string, string>>;
  rules?: Phase15ReplayEnforcementRules;
}): Phase15RelayReplayEnforcementReport {
  const checks: string[] = [];
  const blockers = validateRelayTranscript(input.relayTranscript);
  blockers.push(...validateSession(input.session));
  blockers.push(...validateCommandBinding(input.relayTranscript.acceptedCommands, input.commands));
  if (Object.keys(input.postStateHashes).length === 0) blockers.push("post_state_hashes_missing");

  const commandLogHash = buildPhase15CommandLogHash(input.commands);
  const replayEvidence = {
    schemaVersion: "phase15.session_runtime_replay.v1" as const,
    authority: "non_canonical_session_runtime" as const,
    session_id: input.session.sessionId,
    session_type: input.session.sessionType,
    canon_manifest_hash: input.session.canonManifestHash,
    ruleset_hash: input.session.rulesetHash,
    pre_state_hash: input.session.preStateHash,
    command_log_hash: commandLogHash,
    replay_hash: phase15StableHash({
      session_id: input.session.sessionId,
      command_log_hash: commandLogHash,
      post_state_hashes: input.postStateHashes,
    }),
    participant_cursors: buildParticipantCursors(input.session.participants, input.commands),
    post_state_hashes: input.postStateHashes,
    desync_detected: false,
    disconnected_participants: [],
    validation_mode: "strict" as const,
    settlement_targets: [],
    risk_workflows: [],
    settlement_recommendation: "validator_review" as const,
    settlementAuthority: false as const,
  };
  const replayEvidenceHash = phase15StableHash(replayEvidence);
  checks.push("relay_replay_evidence_built");

  const decision = enforcePhase15AntiCheatReplay({
    session: input.session,
    replayEvidence,
    commandLog: input.commands,
    rules: input.rules,
  });
  if (decision.auditEvidenceHash === computePhase15AntiCheatReplayDecisionAuditHash(decision)) {
    checks.push("anti_cheat_decision_hash_bound");
  }
  if (decision.enforcementAction === "reject_replay") blockers.push("anti_cheat_replay_rejected");
  else checks.push("anti_cheat_replay_decision_built");

  return finalizeReport(
    buildReport({
      status: blockers.length === 0 ? "ready_for_operator_review" : "blocked",
      sourceRelayTranscriptHash: input.relayTranscript.reportHash,
      sessionId: input.session.sessionId,
      commandCount: input.commands.length,
      replayEvidenceHash,
      commandLogHash,
      decision,
      checks,
      blockers,
    }),
  );
}

export function computePhase15RelayReplayEnforcementReportHash(
  report: Phase15RelayReplayEnforcementReport | Omit<Phase15RelayReplayEnforcementReport, "reportHash">,
): string {
  const { reportHash: _reportHash, ...hashable } = report as Phase15RelayReplayEnforcementReport;
  return `sha256:${createHash("sha256").update(canonicalizeJson(hashable)).digest("hex")}`;
}

function validateRelayTranscript(transcript: Phase15RelayTranscriptReport): string[] {
  const blockers: string[] = [];
  if (transcript.schemaVersion !== "phase15.relay_transcript_report.v1") blockers.push("relay_transcript_schema_invalid");
  if (transcript.authority !== "non_canonical_relay_transcript_rehearsal") blockers.push("relay_transcript_authority_invalid");
  if (transcript.status !== "passed") blockers.push("relay_transcript_not_passed");
  if (transcript.canonicalAuthority !== false) blockers.push("source_report_claims_canonical_authority");
  if (transcript.settlementAuthority !== false) blockers.push("source_report_claims_settlement_authority");
  if (transcript.productionRelayAuthority !== false) blockers.push("source_report_claims_production_relay_authority");
  if (transcript.reportHash !== computePhase15RelayTranscriptReportHash(transcript)) {
    blockers.push("relay_transcript_hash_mismatch");
  }
  if (transcript.commandLogHash !== computePhase15RelayTranscriptCommandLogHash(transcript.acceptedCommands)) {
    blockers.push("relay_transcript_command_log_hash_mismatch");
  }
  if (transcript.acceptedCommands.length === 0) blockers.push("relay_transcript_accepted_commands_missing");
  return blockers;
}

function validateSession(session: Phase15SessionRuntimeConfig): string[] {
  const blockers: string[] = [];
  if (!session.sessionId) blockers.push("session_id_missing");
  if (!Array.isArray(session.participants) || session.participants.length === 0) blockers.push("session_participants_missing");
  for (const field of ["canonManifestHash", "rulesetHash", "preStateHash"] as const) {
    if (!isSha256(session[field])) blockers.push(`${field}_invalid`);
  }
  return blockers;
}

function validateCommandBinding(
  acceptedCommands: readonly Phase15RelayTranscriptAcceptedCommand[],
  commands: readonly Phase15RuntimeCommand[],
): string[] {
  const blockers: string[] = [];
  if (commands.length === 0) blockers.push("runtime_commands_missing");
  if (acceptedCommands.length !== commands.length) blockers.push("relay_runtime_command_count_mismatch");
  const acceptedByKey = new Map(acceptedCommands.map((command) => [`${command.sessionId}:${command.participantId}:${command.sequence}`, command]));
  for (const command of commands) {
    const key = `${command.session_id}:${command.participant_id}:${command.sequence}`;
    const accepted = acceptedByKey.get(key);
    if (!accepted) {
      blockers.push(`relay_command_missing:${key}`);
      continue;
    }
    if (accepted.commandType !== command.command_type) blockers.push(`relay_command_type_mismatch:${key}`);
    if (accepted.commandHash !== relayProjectionHash(command)) blockers.push(`relay_command_hash_mismatch:${key}`);
  }
  return blockers;
}

function relayProjectionHash(command: Phase15RuntimeCommand): string {
  return `sha256:${createHash("sha256")
    .update(
      canonicalizeJson({
        session_id: command.session_id,
        participant_id: command.participant_id,
        sequence: command.sequence,
        command_type: command.command_type,
        payload: command.payload,
        previous_hash: command.previous_hash,
      }),
    )
    .digest("hex")}`;
}

function buildParticipantCursors(
  participants: readonly string[],
  commands: readonly Phase15RuntimeCommand[],
): Record<string, number> {
  const cursors = Object.fromEntries(participants.map((participant) => [participant, 0])) as Record<string, number>;
  for (const command of commands) {
    cursors[command.participant_id] = Math.max(cursors[command.participant_id] ?? 0, command.sequence);
  }
  return cursors;
}

function buildReport(
  overrides: Partial<Omit<Phase15RelayReplayEnforcementReport, "schemaVersion" | "authority" | "canonicalAuthority" | "settlementAuthority" | "validatorServiceAuthority" | "reportHash">>,
): Omit<Phase15RelayReplayEnforcementReport, "reportHash"> {
  return {
    schemaVersion: "phase15.relay_replay_enforcement_report.v1",
    authority: "non_canonical_relay_replay_enforcement_handoff",
    canonicalAuthority: false,
    settlementAuthority: false,
    validatorServiceAuthority: false,
    status: overrides.status ?? "blocked",
    sourceRelayTranscriptHash: overrides.sourceRelayTranscriptHash,
    sessionId: overrides.sessionId,
    commandCount: overrides.commandCount ?? 0,
    replayEvidenceHash: overrides.replayEvidenceHash,
    commandLogHash: overrides.commandLogHash ?? EMPTY_REPORT_HASH,
    decision: overrides.decision,
    checks: overrides.checks ?? [],
    blockers: overrides.blockers ?? [],
    warnings: overrides.warnings ?? WARNINGS,
  };
}

function finalizeReport(
  report: Omit<Phase15RelayReplayEnforcementReport, "reportHash">,
): Phase15RelayReplayEnforcementReport {
  return { ...report, reportHash: computePhase15RelayReplayEnforcementReportHash(report) };
}

function parseArgs(args: readonly string[]): ParsedArgs {
  const parsed: ParsedArgs = { pretty: false };
  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index];
    const value = args[index + 1];
    if (arg === "--pretty") parsed.pretty = true;
    else if (arg === "--relay-transcript") {
      parsed.relayTranscriptPath = requireValue(arg, value);
      index += 1;
    } else if (arg === "--session") {
      parsed.sessionPath = requireValue(arg, value);
      index += 1;
    } else if (arg === "--commands") {
      parsed.commandsPath = requireValue(arg, value);
      index += 1;
    } else if (arg === "--post-state-hashes") {
      parsed.postStateHashesPath = requireValue(arg, value);
      index += 1;
    } else if (arg === "--rules") {
      parsed.rulesPath = requireValue(arg, value);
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
  if (!parsed.relayTranscriptPath) blockers.push("relay_transcript_path_missing");
  if (!parsed.sessionPath) blockers.push("session_path_missing");
  if (!parsed.commandsPath) blockers.push("runtime_commands_path_missing");
  if (!parsed.postStateHashesPath) blockers.push("post_state_hashes_path_missing");
  return blockers;
}

function parseRelayTranscriptJson(text: string): Phase15RelayTranscriptReport {
  const value = parseJsonObject(text, "relay_transcript_json_invalid");
  if (!isRecord(value)) throw new Error("relay_transcript_not_object");
  return value as unknown as Phase15RelayTranscriptReport;
}

function parseSessionJson(text: string): Phase15SessionRuntimeConfig {
  const value = parseJsonObject(text, "session_json_invalid");
  if (!isRecord(value)) throw new Error("session_not_object");
  return value as unknown as Phase15SessionRuntimeConfig;
}

function parseCommandsJson(text: string): Phase15RuntimeCommand[] {
  const value = parseJsonObject(text, "runtime_commands_json_invalid");
  const commands = Array.isArray(value) ? value : isRecord(value) && Array.isArray(value.commands) ? value.commands : undefined;
  if (!commands) throw new Error("runtime_commands_not_array");
  return commands as Phase15RuntimeCommand[];
}

function parsePostStateHashesJson(text: string): Record<string, string> {
  const value = parseJsonObject(text, "post_state_hashes_json_invalid");
  const hashes = isRecord(value) && isRecord(value.postStateHashes) ? value.postStateHashes : value;
  if (!isRecord(hashes)) throw new Error("post_state_hashes_not_object");
  return hashes as Record<string, string>;
}

function parseRulesJson(text: string): Phase15ReplayEnforcementRules {
  const value = parseJsonObject(text, "replay_rules_json_invalid");
  if (!isRecord(value)) throw new Error("replay_rules_not_object");
  return value as unknown as Phase15ReplayEnforcementRules;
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

function isSha256(value: unknown): boolean {
  return typeof value === "string" && /^sha256:[a-f0-9]{64}$/.test(value);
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
  report: Phase15RelayReplayEnforcementReport,
  parsed: ParsedArgs,
  io: Phase15RelayReplayEnforcementCliIo,
): Promise<void> {
  const text = JSON.stringify(report, null, parsed.pretty ? 2 : 0);
  if (parsed.outPath) await io.writeText(parsed.outPath, `${text}\n`);
  else io.stdout(`${text}\n`);
}

function defaultIo(): Phase15RelayReplayEnforcementCliIo {
  return {
    readText: (path) => readFile(path, "utf8"),
    writeText: (path, text) => writeFile(path, text, "utf8"),
    stdout: (text) => process.stdout.write(text),
    stderr: (text) => process.stderr.write(text),
  };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  runPhase15RelayReplayEnforcementCli(process.argv.slice(2)).then((report) => {
    if (report.status !== "ready_for_operator_review") process.exitCode = 1;
  });
}
