import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import {
  computePhase15AntiCheatReplayDecisionAuditHash,
  type Phase15AntiCheatReplayEnforcementDecision,
  type Phase15ReplayEnforcementAction,
  type Phase15ReplaySettlementGate,
} from "./phase15_anti_cheat_replay_enforcer_20260521";
import {
  computePhase15RelayReplayEnforcementReportHash,
  type Phase15RelayReplayEnforcementReport,
} from "./phase15_relay_replay_enforcement_cli_20260620";
import { phase15StableHash, type Phase15SessionType } from "../session-runtime/phase15_session_runtime_20260527";
import { acceptTelemetryReport, type Phase18TelemetryReport } from "../../telemetry/backend/phase18_telemetry_ingest_api_20260521";

export interface Phase15ReplayOperatorReviewQueueInput {
  decisions: readonly Phase15AntiCheatReplayEnforcementDecision[];
  sourceLabel?: string;
}

export interface Phase15ReplayOperatorReviewQueueReport {
  schemaVersion: "phase15.replay_operator_review_queue.v1";
  authority: "non_canonical_replay_operator_review";
  canonicalAuthority: false;
  settlementAuthority: false;
  status: "ready" | "blocked";
  sourceLabel: string;
  decisionCount: number;
  queueItems: Phase15ReplayOperatorReviewQueueItem[];
  actionCounts: Record<Phase15ReplayOperatorReviewAction, number>;
  checks: string[];
  blockers: string[];
  warnings: string[];
  telemetry: Phase18TelemetryReport[];
  acceptedTelemetryCount: number;
  reviewQueueHash: string;
}

export interface Phase15ReplayOperatorReviewQueueItem {
  sessionId: string;
  sessionType: Phase15SessionType;
  validationMode: Phase15AntiCheatReplayEnforcementDecision["validationMode"];
  enforcementAction: Phase15ReplayEnforcementAction;
  settlementGate: Phase15ReplaySettlementGate;
  operatorAction: Phase15ReplayOperatorReviewAction;
  priority: "low" | "medium" | "high" | "critical";
  replayDeterministic: boolean;
  commandLogHashMatches: boolean;
  replayHashMatches: boolean;
  flagCount: number;
  blockerCount: number;
  flags: string[];
  blockers: string[];
  requiredReviewSteps: string[];
  settlementAuthority: false;
  canonicalAuthority: false;
  itemHash: string;
}

export type Phase15ReplayOperatorReviewAction =
  | "archive_advisory"
  | "send_to_validator_review"
  | "quarantine_rewards_for_operator_review"
  | "reject_replay_and_escalate";

export interface Phase15ReplayOperatorReviewCliIo {
  readText(path: string): Promise<string>;
  writeText(path: string, text: string): Promise<void>;
  stdout(text: string): void;
  stderr(text: string): void;
}

interface ParsedArgs {
  decisionsPath?: string;
  outputPath?: string;
  sourceLabel?: string;
  pretty: boolean;
}

const USAGE = [
  "Usage: npm run network:replay-review -- --decisions <decisions.json> [--source-label <label>] [--out <report.json>] [--pretty]",
  "",
  "Input shape: an array of phase15.anti_cheat_replay_enforcement.v1 decisions, an object with a decisions array, a phase15.relay_replay_enforcement_report.v1 report, or an object with relayReplayEnforcementReports/reports.",
].join("\n");
const SHA256_PATTERN = /^sha256:[a-f0-9]{64}$/;

export async function runPhase15ReplayOperatorReviewCli(
  args: readonly string[],
  io: Phase15ReplayOperatorReviewCliIo = nodeIo,
): Promise<Phase15ReplayOperatorReviewQueueReport> {
  const parsed = parseArgs(args);
  if (!parsed.decisionsPath) throw new CliUsageError(`Missing --decisions\n\n${USAGE}`);
  const raw = await io.readText(parsed.decisionsPath);
  const decisions = parseDecisionFile(raw);
  const report = buildPhase15ReplayOperatorReviewQueue({
    decisions,
    sourceLabel: parsed.sourceLabel ?? redactPath(parsed.decisionsPath),
  });
  const json = `${JSON.stringify(report, null, parsed.pretty ? 2 : 0)}\n`;
  if (parsed.outputPath) await io.writeText(parsed.outputPath, json);
  else io.stdout(json);
  if (report.status !== "ready") io.stderr(`Phase 15 replay operator review blocked: ${report.blockers.join(", ")}\n`);
  return report;
}

export function buildPhase15ReplayOperatorReviewQueue(
  input: Phase15ReplayOperatorReviewQueueInput,
): Phase15ReplayOperatorReviewQueueReport {
  const checks = ["replay_operator_review_queue_non_canonical"];
  const blockers: string[] = [];
  const warnings = ["replay_operator_review_queue_is_not_live_anti_cheat_or_settlement_authority"];
  if (input.decisions.length === 0) blockers.push("replay_operator_review_decisions_missing");

  const queueItems = input.decisions.map((decision, index) => buildQueueItem(decision, index, blockers, checks));
  const actionCounts: Record<Phase15ReplayOperatorReviewAction, number> = {
    archive_advisory: 0,
    send_to_validator_review: 0,
    quarantine_rewards_for_operator_review: 0,
    reject_replay_and_escalate: 0,
  };
  for (const item of queueItems) actionCounts[item.operatorAction] += 1;
  if (actionCounts.send_to_validator_review > 0) checks.push("validator_review_operator_items_present");
  if (actionCounts.quarantine_rewards_for_operator_review > 0) checks.push("quarantine_operator_items_present");
  if (actionCounts.reject_replay_and_escalate > 0) checks.push("rejected_replay_operator_items_present");

  const telemetry = queueItems.map(buildTelemetry);
  const acceptedTelemetryCount = telemetry.filter((report) => acceptTelemetryReport(report).accepted).length;
  if (acceptedTelemetryCount === telemetry.length) checks.push("operator_review_telemetry_privacy_safe");
  else blockers.push("operator_review_telemetry_rejected");

  const reportHashInput = {
    sourceLabel: input.sourceLabel ?? "phase15-replay-review",
    queueItems: queueItems.map((item) => ({
      sessionId: item.sessionId,
      operatorAction: item.operatorAction,
      priority: item.priority,
      itemHash: item.itemHash,
    })),
    actionCounts,
    blockers,
  };

  return {
    schemaVersion: "phase15.replay_operator_review_queue.v1",
    authority: "non_canonical_replay_operator_review",
    canonicalAuthority: false,
    settlementAuthority: false,
    status: blockers.length === 0 ? "ready" : "blocked",
    sourceLabel: input.sourceLabel ?? "phase15-replay-review",
    decisionCount: input.decisions.length,
    queueItems,
    actionCounts,
    checks: [...new Set(checks)].sort(),
    blockers: [...new Set(blockers)].sort(),
    warnings,
    telemetry,
    acceptedTelemetryCount,
    reviewQueueHash: phase15StableHash(reportHashInput),
  };
}

function buildQueueItem(
  decision: Phase15AntiCheatReplayEnforcementDecision,
  index: number,
  blockers: string[],
  checks: string[],
): Phase15ReplayOperatorReviewQueueItem {
  validateDecision(decision, index, blockers, checks);
  const operatorAction = operatorActionForDecision(decision);
  const priority = priorityForDecision(decision, operatorAction);
  const requiredReviewSteps = requiredStepsForDecision(decision, operatorAction);
  const itemHashInput = {
    sessionId: decision.sessionId,
    sessionType: decision.sessionType,
    enforcementAction: decision.enforcementAction,
    settlementGate: decision.settlementGate,
    operatorAction,
    priority,
    flags: decision.flags,
    blockers: decision.blockers,
    auditEvidenceHash: decision.auditEvidenceHash,
  };
  return {
    sessionId: decision.sessionId,
    sessionType: decision.sessionType,
    validationMode: decision.validationMode,
    enforcementAction: decision.enforcementAction,
    settlementGate: decision.settlementGate,
    operatorAction,
    priority,
    replayDeterministic: decision.replayDeterministic,
    commandLogHashMatches: decision.commandLogHashMatches,
    replayHashMatches: decision.replayHashMatches,
    flagCount: decision.flags.length,
    blockerCount: decision.blockers.length,
    flags: [...decision.flags],
    blockers: [...decision.blockers],
    requiredReviewSteps,
    settlementAuthority: false,
    canonicalAuthority: false,
    itemHash: phase15StableHash(itemHashInput),
  };
}

function validateDecision(
  decision: Phase15AntiCheatReplayEnforcementDecision,
  index: number,
  blockers: string[],
  checks: string[],
): void {
  const prefix = `decision:${index}`;
  if (decision.schemaVersion !== "phase15.anti_cheat_replay_enforcement.v1") blockers.push(`${prefix}:schema_version_invalid`);
  if (decision.authority !== "non_canonical_anti_cheat_replay_enforcement") blockers.push(`${prefix}:authority_invalid`);
  if (decision.canonicalAuthority !== false) blockers.push(`${prefix}:canonical_authority_claimed`);
  if (decision.settlementAuthority !== false || decision.clientSettlementAllowed !== false) blockers.push(`${prefix}:settlement_authority_claimed`);
  if (!decision.auditEvidenceHash) blockers.push(`${prefix}:audit_evidence_hash_missing`);
  else if (!SHA256_PATTERN.test(decision.auditEvidenceHash)) blockers.push(`${prefix}:audit_evidence_hash_invalid`);
  else if (decision.auditEvidenceHash !== computePhase15AntiCheatReplayDecisionAuditHash(decision)) {
    blockers.push(`${prefix}:audit_evidence_hash_mismatch`);
  } else {
    checks.push(`${prefix}:audit_evidence_hash_verified`);
  }
  checks.push(`${prefix}:replay_decision_reviewed`);
}

function operatorActionForDecision(decision: Phase15AntiCheatReplayEnforcementDecision): Phase15ReplayOperatorReviewAction {
  if (decision.enforcementAction === "reject_replay" || decision.settlementGate === "blocked") return "reject_replay_and_escalate";
  if (decision.enforcementAction === "quarantine_rewards" || decision.settlementGate === "quarantine") {
    return "quarantine_rewards_for_operator_review";
  }
  if (decision.enforcementAction === "allow_validator_review" || decision.settlementGate === "validator_review") {
    return "send_to_validator_review";
  }
  return "archive_advisory";
}

function priorityForDecision(
  decision: Phase15AntiCheatReplayEnforcementDecision,
  operatorAction: Phase15ReplayOperatorReviewAction,
): Phase15ReplayOperatorReviewQueueItem["priority"] {
  if (operatorAction === "reject_replay_and_escalate") return "critical";
  if (operatorAction === "quarantine_rewards_for_operator_review") return "high";
  if (decision.strictMode || decision.flags.length > 0) return "medium";
  return "low";
}

function requiredStepsForDecision(
  decision: Phase15AntiCheatReplayEnforcementDecision,
  operatorAction: Phase15ReplayOperatorReviewAction,
): string[] {
  const steps = ["review_replay_hashes", "review_command_log_hash", "confirm_no_client_settlement_authority"];
  if (operatorAction === "send_to_validator_review") steps.push("forward_to_validator_replay_review");
  if (operatorAction === "quarantine_rewards_for_operator_review") steps.push("hold_rewards", "inspect_integrity_flags", "require_operator_resolution_before_broadcast");
  if (operatorAction === "reject_replay_and_escalate") steps.push("block_settlement_package", "escalate_security_review", "preserve_replay_evidence");
  if (decision.flags.length > 0) steps.push("review_anomaly_flags");
  if (decision.blockers.length > 0) steps.push("review_replay_blockers");
  return [...new Set(steps)].sort();
}

function buildTelemetry(item: Phase15ReplayOperatorReviewQueueItem): Phase18TelemetryReport {
  return {
    schema_version: "phase18_20260521",
    classification: "PHASE15_REPLAY_OPERATOR_REVIEW",
    severity: item.priority === "critical" ? "critical" : item.priority === "high" ? "error" : item.priority === "medium" ? "warning" : "info",
    message: `Phase 15 replay operator review ${item.operatorAction}`,
    context: {
      authority: "non_canonical_replay_operator_review",
      session_id: item.sessionId,
      session_type: item.sessionType,
      operator_action: item.operatorAction,
      priority: item.priority,
      settlement_gate: item.settlementGate,
      enforcement_action: item.enforcementAction,
      flag_count: item.flagCount,
      blocker_count: item.blockerCount,
      replay_deterministic: item.replayDeterministic,
      item_hash: item.itemHash,
      canonical_authority: false,
      settlement_authority: false,
    },
  };
}

function parseDecisionFile(text: string): Phase15AntiCheatReplayEnforcementDecision[] {
  const parsed = JSON.parse(text) as unknown;
  if (Array.isArray(parsed)) return parsed as Phase15AntiCheatReplayEnforcementDecision[];
  if (parsed && typeof parsed === "object" && Array.isArray((parsed as { decisions?: unknown }).decisions)) {
    return (parsed as { decisions: Phase15AntiCheatReplayEnforcementDecision[] }).decisions;
  }
  if (isRelayReplayEnforcementReport(parsed)) return [extractDecisionFromRelayReplayReport(parsed, 0)];
  if (parsed && typeof parsed === "object") {
    const reportCandidates =
      (parsed as { relayReplayEnforcementReports?: unknown }).relayReplayEnforcementReports ??
      (parsed as { reports?: unknown }).reports;
    if (Array.isArray(reportCandidates)) {
      return reportCandidates.map((report, index) => extractDecisionFromRelayReplayReport(report, index));
    }
  }
  throw new CliUsageError("Replay operator review input must include decisions or relay replay enforcement reports");
}

function extractDecisionFromRelayReplayReport(report: unknown, index: number): Phase15AntiCheatReplayEnforcementDecision {
  if (!isRelayReplayEnforcementReport(report)) throw new CliUsageError(`relay_replay_enforcement_report:${index}:schema_invalid`);
  if (report.authority !== "non_canonical_relay_replay_enforcement_handoff") {
    throw new CliUsageError(`relay_replay_enforcement_report:${index}:authority_invalid`);
  }
  if (report.canonicalAuthority !== false || report.settlementAuthority !== false || report.validatorServiceAuthority !== false) {
    throw new CliUsageError(`relay_replay_enforcement_report:${index}:unsafe_authority_claim`);
  }
  if (report.status !== "ready_for_operator_review") {
    throw new CliUsageError(`relay_replay_enforcement_report:${index}:not_ready_for_operator_review`);
  }
  if (report.reportHash !== computePhase15RelayReplayEnforcementReportHash(report)) {
    throw new CliUsageError(`relay_replay_enforcement_report:${index}:report_hash_mismatch`);
  }
  if (!report.decision) throw new CliUsageError(`relay_replay_enforcement_report:${index}:decision_missing`);
  return report.decision;
}

function isRelayReplayEnforcementReport(value: unknown): value is Phase15RelayReplayEnforcementReport {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    (value as { schemaVersion?: unknown }).schemaVersion === "phase15.relay_replay_enforcement_report.v1"
  );
}

function parseArgs(args: readonly string[]): ParsedArgs {
  const parsed: ParsedArgs = { pretty: false };
  for (let index = 0; index < args.length; index++) {
    const arg = args[index];
    if (arg === "--help" || arg === "-h") throw new CliUsageError(USAGE);
    if (arg === "--pretty") {
      parsed.pretty = true;
      continue;
    }
    const value = args[index + 1];
    if (!value || value.startsWith("--")) throw new CliUsageError(`Missing value for ${arg}\n\n${USAGE}`);
    if (arg === "--decisions") parsed.decisionsPath = value;
    else if (arg === "--source-label") parsed.sourceLabel = value;
    else if (arg === "--out") parsed.outputPath = value;
    else throw new CliUsageError(`Unknown argument: ${arg}\n\n${USAGE}`);
    index++;
  }
  return parsed;
}

function redactPath(path: string): string {
  return path.replace(/\\/g, "/").split("/").pop() ?? "<redacted-path>";
}

class CliUsageError extends Error {}

const nodeIo: Phase15ReplayOperatorReviewCliIo = {
  readText: (path) => readFile(path, "utf8"),
  writeText: (path, text) => writeFile(path, text, "utf8"),
  stdout: (text) => process.stdout.write(text),
  stderr: (text) => process.stderr.write(text),
};

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  runPhase15ReplayOperatorReviewCli(process.argv.slice(2)).then(
    (report) => {
      process.exitCode = report.status === "ready" ? 0 : 2;
    },
    (error) => {
      process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
      process.exitCode = error instanceof CliUsageError ? 2 : 1;
    },
  );
}
