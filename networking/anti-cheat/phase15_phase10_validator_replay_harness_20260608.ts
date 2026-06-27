import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import {
  buildPhase15CommandLogHash,
  enforcePhase15AntiCheatReplay,
  type Phase15AntiCheatReplayEnforcementDecision,
  type Phase15ReplayEnforcementRules,
  type Phase15ReplayEnforcementAction,
  type Phase15ReplaySettlementGate,
} from "./phase15_anti_cheat_replay_enforcer_20260521";
import {
  phase15StableHash,
  type Phase15ReplayEvidence,
  type Phase15RuntimeCommand,
  type Phase15SessionRuntimeConfig,
} from "../session-runtime/phase15_session_runtime_20260527";

export const PHASE15_PHASE10_VALIDATOR_REPLAY_FIXTURE_PATH =
  "content/network-fixtures/phase15_phase10_validator_replay_fixture_20260608.json";

export interface Phase15Phase10ValidatorReplayFixture {
  schemaVersion: "phase15.phase10_validator_replay_fixture.v1";
  fixtureId: string;
  authority: "LOCAL_PHASE10_COMMAND_REPLAY_NOT_DEPLOYED_VALIDATOR";
  canonicalAuthority: false;
  settlementAuthority: false;
  sourcePhases: readonly ["10", "15"];
  validationPolicy: {
    requiresPhase10CombatCommands: boolean;
    requiresReplayEnforcement: boolean;
    requiresValidatorReviewForRewards: boolean;
    requiresDeterministicHashes: boolean;
    clientCanSettleCombat: boolean;
    clientCanApplyRewards: boolean;
  };
  session: Phase15SessionRuntimeConfig;
  rules: Phase15ReplayEnforcementRules;
  requiredCommandFamilies: readonly string[];
  cases: readonly Phase15Phase10ValidatorReplayCase[];
  externalEvidenceRequired: readonly string[];
}

export interface Phase15Phase10ValidatorReplayCase {
  caseId: string;
  caseHash: string;
  phase10EncounterRef: string;
  expectedSettlementGate: Phase15ReplaySettlementGate;
  expectedEnforcementAction: Phase15ReplayEnforcementAction;
  expectedCommandFamilies: readonly string[];
  postStateSalt: string;
  highValueRewardAttempt?: boolean;
  repeatedPairEvents?: number;
  duplicateDeviceSessionRisk?: boolean;
  commands: readonly Phase15Phase10ReplayCommand[];
}

export function computePhase15Phase10ValidatorReplayCaseHash(entry: Phase15Phase10ValidatorReplayCase): string {
  const { caseHash: _caseHash, ...unsignedCase } = entry;
  return stableHash(unsignedCase);
}

export interface Phase15Phase10ReplayCommand {
  participantId: string;
  characterId: string;
  commandType: string;
  family: string;
  payload: Record<string, unknown>;
  clientTimestampMs: number;
  riskConfirmations?: readonly string[];
}

export interface Phase15Phase10ValidatorReplayCaseReport {
  caseId: string;
  phase10EncounterRef: string;
  status: "passed" | "blocked";
  commandCount: number;
  coveredCommandFamilies: string[];
  missingCommandFamilies: string[];
  commandLogHash: string;
  replayHash: string;
  commandStreamHash: string;
  enforcementAction: Phase15ReplayEnforcementAction;
  settlementGate: Phase15ReplaySettlementGate;
  blockers: string[];
  checks: string[];
  enforcementDecision: Phase15AntiCheatReplayEnforcementDecision;
  canonicalAuthority: false;
  settlementAuthority: false;
}

export interface Phase15Phase10ValidatorReplayReport {
  schemaVersion: "phase15.phase10_validator_replay_report.v1";
  authority: "non_canonical_phase10_validator_replay_harness";
  reportHash: string;
  canonicalAuthority: false;
  settlementAuthority: false;
  status: "passed" | "blocked" | "failed";
  fixturePath?: string;
  fixtureId?: string;
  caseCount: number;
  commandCount: number;
  coveredCommandFamilies: string[];
  missingCommandFamilies: string[];
  blockers: string[];
  warnings: string[];
  checks: string[];
  cases: Phase15Phase10ValidatorReplayCaseReport[];
  fixtureHash?: string;
  externalEvidenceRequired: string[];
}

export function computePhase15Phase10ValidatorReplayReportHash(
  report: Phase15Phase10ValidatorReplayReport,
): string {
  const { reportHash: _ignored, ...payload } = report;
  return stableHash(payload);
}

export function parsePhase15Phase10ValidatorReplayFixture(text: string): Phase15Phase10ValidatorReplayFixture {
  const parsed = JSON.parse(text) as Phase15Phase10ValidatorReplayFixture;
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("phase15_phase10_validator_replay_fixture_json_not_object");
  }
  return parsed;
}

export function evaluatePhase15Phase10ValidatorReplayFixture(
  fixture: Phase15Phase10ValidatorReplayFixture,
  fixturePath = PHASE15_PHASE10_VALIDATOR_REPLAY_FIXTURE_PATH,
): Phase15Phase10ValidatorReplayReport {
  const blockers: string[] = [];
  const warnings = ["phase10_validator_replay_harness_is_local_evidence_not_deployed_validator"];
  const checks: string[] = [];
  const cases = Array.isArray(fixture.cases) ? fixture.cases : [];

  if (fixture.schemaVersion !== "phase15.phase10_validator_replay_fixture.v1") blockers.push("fixture_schema_invalid");
  else checks.push("phase15_phase10_validator_replay_fixture_schema_valid");
  if (fixture.authority !== "LOCAL_PHASE10_COMMAND_REPLAY_NOT_DEPLOYED_VALIDATOR") blockers.push("fixture_authority_invalid");
  else checks.push("phase10_command_replay_fixture_non_canonical");
  if (fixture.canonicalAuthority !== false) blockers.push("fixture_claims_canonical_authority");
  else checks.push("fixture_canonical_authority_false");
  if (fixture.settlementAuthority !== false) blockers.push("fixture_claims_settlement_authority");
  else checks.push("fixture_settlement_authority_false");
  if (!fixture.sourcePhases?.includes("10") || !fixture.sourcePhases?.includes("15")) {
    blockers.push("fixture_source_phases_must_include_10_and_15");
  }
  if (fixture.validationPolicy?.requiresPhase10CombatCommands !== true) blockers.push("policy_missing_phase10_commands");
  if (fixture.validationPolicy?.requiresReplayEnforcement !== true) blockers.push("policy_missing_replay_enforcement");
  if (fixture.validationPolicy?.requiresValidatorReviewForRewards !== true) blockers.push("policy_missing_validator_reward_review");
  if (fixture.validationPolicy?.requiresDeterministicHashes !== true) blockers.push("policy_missing_deterministic_hashes");
  if (fixture.validationPolicy?.clientCanSettleCombat !== false) blockers.push("policy_allows_client_combat_settlement");
  if (fixture.validationPolicy?.clientCanApplyRewards !== false) blockers.push("policy_allows_client_rewards");
  if (!fixture.session?.sessionId) blockers.push("session_id_missing");
  if (!Array.isArray(fixture.session?.participants) || fixture.session.participants.length === 0) blockers.push("session_participants_missing");

  const requiredFamilies = new Set(fixture.requiredCommandFamilies ?? []);
  const coveredFamilies = new Set<string>();
  const caseReports = cases.map((entry) => {
    const caseReport = evaluateReplayCase(fixture, entry);
    for (const family of caseReport.coveredCommandFamilies) coveredFamilies.add(family);
    return caseReport;
  });

  const missingCommandFamilies = [...requiredFamilies].filter((family) => !coveredFamilies.has(family)).sort();
  if (missingCommandFamilies.length > 0) blockers.push("required_phase10_command_families_missing");
  else checks.push("required_phase10_command_families_replayed");

  for (const caseReport of caseReports) {
    if (caseReport.status !== "passed") blockers.push(`case_blocked:${caseReport.caseId}`);
    checks.push(...caseReport.checks.map((check) => `${caseReport.caseId}:${check}`));
  }

  if (!fixture.externalEvidenceRequired?.includes("deployed_validator_replay_service_required_for_production")) {
    blockers.push("external_validator_replay_evidence_boundary_missing");
  }

  const uniqueBlockers = [...new Set(blockers)].sort();
  return finalizePhase15Phase10ValidatorReplayReport({
    schemaVersion: "phase15.phase10_validator_replay_report.v1" as const,
    authority: "non_canonical_phase10_validator_replay_harness" as const,
    reportHash: "",
    canonicalAuthority: false as const,
    settlementAuthority: false as const,
    status: uniqueBlockers.length === 0 ? ("passed" as const) : ("blocked" as const),
    fixturePath,
    fixtureId: fixture.fixtureId,
    caseCount: cases.length,
    commandCount: caseReports.reduce((sum, entry) => sum + entry.commandCount, 0),
    coveredCommandFamilies: [...coveredFamilies].sort(),
    missingCommandFamilies,
    blockers: uniqueBlockers,
    warnings,
    checks: [...new Set(checks)].sort(),
    cases: caseReports,
    fixtureHash: stableHash(fixture),
    externalEvidenceRequired: [...new Set(fixture.externalEvidenceRequired ?? [])].sort(),
  });
}

export async function runPhase15Phase10ValidatorReplayHarnessCli(
  argv = process.argv.slice(2),
  io: {
    readText?: (path: string) => Promise<string>;
    writeText?: (path: string, text: string) => Promise<void>;
    stdout?: (text: string) => void;
    stderr?: (text: string) => void;
  } = {},
): Promise<Phase15Phase10ValidatorReplayReport> {
  const input = parseArgs(argv);
  const readText = io.readText ?? ((path) => readFile(path, "utf8"));
  const writeText = io.writeText ?? ((path, text) => writeFile(path, text, "utf8"));
  const stdout = io.stdout ?? ((text) => process.stdout.write(text));
  const stderr = io.stderr ?? ((text) => process.stderr.write(text));
  const fixturePath = input.fixturePath ?? PHASE15_PHASE10_VALIDATOR_REPLAY_FIXTURE_PATH;
  try {
    const fixture = parsePhase15Phase10ValidatorReplayFixture(await readText(fixturePath));
    const report = evaluatePhase15Phase10ValidatorReplayFixture(fixture, fixturePath);
    const rendered = JSON.stringify(report, null, input.pretty ? 2 : 0);
    if (input.outPath) await writeText(input.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    if (report.status !== "passed") {
      stderr(`Phase 15 Phase 10 validator replay ${report.status}: ${report.blockers.join(", ")}\n`);
    }
    return report;
  } catch (error) {
    const report = finalizePhase15Phase10ValidatorReplayReport({
      schemaVersion: "phase15.phase10_validator_replay_report.v1",
      authority: "non_canonical_phase10_validator_replay_harness",
      reportHash: "",
      canonicalAuthority: false,
      settlementAuthority: false,
      status: "failed",
      fixturePath,
      caseCount: 0,
      commandCount: 0,
      coveredCommandFamilies: [],
      missingCommandFamilies: [],
      blockers: [`phase15_phase10_validator_replay_failed:${messageFromError(error)}`],
      warnings: [],
      checks: [],
      cases: [],
      externalEvidenceRequired: ["deployed_validator_replay_service_required_for_production"],
    });
    const rendered = JSON.stringify(report, null, input.pretty ? 2 : 0);
    if (input.outPath) await writeText(input.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    stderr(`Phase 15 Phase 10 validator replay failed: ${messageFromError(error)}\n`);
    return report;
  }
}

function finalizePhase15Phase10ValidatorReplayReport(
  report: Phase15Phase10ValidatorReplayReport,
): Phase15Phase10ValidatorReplayReport {
  return {
    ...report,
    reportHash: computePhase15Phase10ValidatorReplayReportHash(report),
  };
}

function evaluateReplayCase(
  fixture: Phase15Phase10ValidatorReplayFixture,
  entry: Phase15Phase10ValidatorReplayCase,
): Phase15Phase10ValidatorReplayCaseReport {
  const blockers: string[] = [];
  if (!entry.caseId?.trim()) blockers.push("case_id_missing");
  if (!/^sha256:[a-f0-9]{64}$/.test(entry.caseHash ?? "")) blockers.push("case_hash_invalid");
  else if (entry.caseHash !== computePhase15Phase10ValidatorReplayCaseHash(entry)) {
    blockers.push("case_hash_mismatch");
  }
  if (!entry.phase10EncounterRef?.trim()) blockers.push("phase10_encounter_ref_missing");
  if (!Array.isArray(entry.commands) || entry.commands.length === 0) blockers.push("phase10_commands_missing");
  const coveredCommandFamilies = [...new Set((entry.commands ?? []).map((command) => command.family).filter(Boolean))].sort();
  const missingCommandFamilies = (entry.expectedCommandFamilies ?? [])
    .filter((family) => !coveredCommandFamilies.includes(family))
    .sort();
  if (missingCommandFamilies.length > 0) blockers.push("case_expected_phase10_command_families_missing");
  for (const command of entry.commands ?? []) {
    if (!command.commandType?.startsWith("phase10_")) blockers.push(`command_not_phase10:${command.commandType}`);
    if (!command.family?.trim()) blockers.push(`command_family_missing:${command.commandType}`);
    if (!command.participantId?.trim()) blockers.push(`command_participant_missing:${command.commandType}`);
    if (!command.characterId?.trim()) blockers.push(`command_character_missing:${command.commandType}`);
    if (!Number.isFinite(command.clientTimestampMs)) blockers.push(`command_timestamp_invalid:${command.commandType}`);
  }

  const commandLog = buildRuntimeCommandLog(fixture.session, entry.commands ?? []);
  const postStateHash = phase15StableHash({
    caseId: entry.caseId,
    phase10EncounterRef: entry.phase10EncounterRef,
    postStateSalt: entry.postStateSalt,
    commandLogHash: buildPhase15CommandLogHash(commandLog),
  });
  const postStateHashes = Object.fromEntries(fixture.session.participants.map((participant) => [participant, postStateHash]));
  const replayEvidence = buildReplayEvidence(fixture.session, commandLog, postStateHashes);
  const enforcementDecision = enforcePhase15AntiCheatReplay({
    session: fixture.session,
    replayEvidence,
    commandLog,
    rules: fixture.rules,
    highValueRewardAttempt: entry.highValueRewardAttempt,
    repeatedPairEvents: entry.repeatedPairEvents,
    duplicateDeviceSessionRisk: entry.duplicateDeviceSessionRisk,
  });

  if (enforcementDecision.settlementGate !== entry.expectedSettlementGate) {
    blockers.push(`settlement_gate_mismatch:${entry.expectedSettlementGate}:${enforcementDecision.settlementGate}`);
  }
  if (enforcementDecision.enforcementAction !== entry.expectedEnforcementAction) {
    blockers.push(`enforcement_action_mismatch:${entry.expectedEnforcementAction}:${enforcementDecision.enforcementAction}`);
  }
  if (enforcementDecision.canonicalAuthority !== false) blockers.push("enforcement_claims_canonical_authority");
  if (enforcementDecision.settlementAuthority !== false) blockers.push("enforcement_claims_settlement_authority");
  if (enforcementDecision.clientSettlementAllowed !== false) blockers.push("enforcement_allows_client_settlement");

  const uniqueBlockers = [...new Set([...blockers, ...enforcementDecision.blockers])].sort();
  return {
    caseId: entry.caseId,
    phase10EncounterRef: entry.phase10EncounterRef,
    status: uniqueBlockers.length === 0 ? "passed" : "blocked",
    commandCount: commandLog.length,
    coveredCommandFamilies,
    missingCommandFamilies,
    commandLogHash: replayEvidence.command_log_hash,
    replayHash: replayEvidence.replay_hash,
    commandStreamHash: stableHash(commandLog),
    enforcementAction: enforcementDecision.enforcementAction,
    settlementGate: enforcementDecision.settlementGate,
    blockers: uniqueBlockers,
    checks: [
      "phase10_combat_commands_replayed_into_phase15",
      "phase15_replay_enforcement_executed",
      "validator_reward_review_boundary_preserved",
      ...enforcementDecision.checks,
    ].sort(),
    enforcementDecision,
    canonicalAuthority: false,
    settlementAuthority: false,
  };
}

function buildRuntimeCommandLog(
  session: Phase15SessionRuntimeConfig,
  commands: readonly Phase15Phase10ReplayCommand[],
): Phase15RuntimeCommand[] {
  const sequenceByParticipant = new Map(session.participants.map((participant) => [participant, 1]));
  const previousHashByParticipant = new Map(session.participants.map((participant) => [participant, session.preStateHash]));
  return commands.map((command) => {
    const sequence = sequenceByParticipant.get(command.participantId) ?? 1;
    const previousHash = previousHashByParticipant.get(command.participantId) ?? session.preStateHash;
    const runtimeCommand: Phase15RuntimeCommand = {
      session_id: session.sessionId,
      participant_id: command.participantId,
      character_id: command.characterId,
      sequence,
      command_type: command.commandType,
      payload: {
        ...command.payload,
        phase10CommandFamily: command.family,
        phase10ValidatorReplay: true,
      },
      client_timestamp_ms: command.clientTimestampMs,
      previous_hash: previousHash,
      risk_confirmations: [...(command.riskConfirmations ?? [])],
    };
    sequenceByParticipant.set(command.participantId, sequence + 1);
    previousHashByParticipant.set(command.participantId, phase15StableHash(runtimeCommand));
    return runtimeCommand;
  });
}

function buildReplayEvidence(
  session: Phase15SessionRuntimeConfig,
  commandLog: readonly Phase15RuntimeCommand[],
  postStateHashes: Record<string, string>,
): Phase15ReplayEvidence {
  const commandLogHash = buildPhase15CommandLogHash(commandLog);
  return {
    schemaVersion: "phase15.session_runtime_replay.v1",
    authority: "non_canonical_session_runtime",
    session_id: session.sessionId,
    session_type: session.sessionType,
    canon_manifest_hash: session.canonManifestHash,
    ruleset_hash: session.rulesetHash,
    pre_state_hash: session.preStateHash,
    command_log_hash: commandLogHash,
    replay_hash: phase15StableHash({
      session_id: session.sessionId,
      command_log_hash: commandLogHash,
      post_state_hashes: postStateHashes,
    }),
    participant_cursors: Object.fromEntries(session.participants.map((participant) => [participant, 0])),
    post_state_hashes: postStateHashes,
    desync_detected: new Set(Object.values(postStateHashes)).size > 1,
    disconnected_participants: [],
    validation_mode: "standard",
    settlement_targets: ["xp_progression_settlement", "pve_loot_settlement"],
    risk_workflows: [],
    settlement_recommendation: "validator_review",
    settlementAuthority: false,
  };
}

function parseArgs(argv: string[]): { fixturePath?: string; outPath?: string; pretty: boolean } {
  const input: { fixturePath?: string; outPath?: string; pretty: boolean } = { pretty: false };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--fixture") input.fixturePath = requireValue(argv, ++index, arg);
    else if (arg === "--out") input.outPath = requireValue(argv, ++index, arg);
    else if (arg === "--pretty") input.pretty = true;
    else if (arg === "--help" || arg === "-h") {
      throw new Error("usage: npm run network:phase10-validator-replay -- [--fixture fixture.json] [--out report.json] [--pretty]");
    } else {
      throw new Error(`unknown_arg:${arg}`);
    }
  }
  return input;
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
  runPhase15Phase10ValidatorReplayHarnessCli().then((report) => {
    process.exitCode = report.status === "passed" ? 0 : 2;
  });
}
