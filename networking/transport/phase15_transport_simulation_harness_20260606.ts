import { createHash, createPublicKey, verify } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import {
  buildPhase15CommandLogHash,
  enforcePhase15AntiCheatReplay,
} from "../anti-cheat/phase15_anti_cheat_replay_enforcer_20260521";
import {
  Phase15SessionRuntime,
  phase15StableHash,
  type Phase15RuntimeCommand,
  type Phase15SessionRuntimeConfig,
} from "../session-runtime/phase15_session_runtime_20260527";

export const PHASE15_TRANSPORT_SIMULATION_MATRIX_PATH =
  "content/network-fixtures/phase15_transport_simulation_matrix_20260606.json";

const SHA256_PATTERN = /^sha256:[a-f0-9]{64}$/;

export interface Phase15TransportSimulationMatrix {
  schemaVersion: "phase15.transport_simulation_matrix.v1";
  matrixId: string;
  authority: "LOCAL_TRANSPORT_SIMULATION_NOT_DEPLOYED_RELAY";
  canonicalAuthority: false;
  settlementAuthority: false;
  validationPolicy: {
    requiresLatencySimulation: boolean;
    requiresPacketLossSimulation: boolean;
    requiresReconnectSimulation: boolean;
    requiresDesyncRepairSimulation: boolean;
    requiresReplayEnforcement: boolean;
    requiresCommandSignatureVerification: boolean;
    clientCanSettleCanon: boolean;
  };
  cases: Phase15TransportSimulationCase[];
}

export interface Phase15TransportSimulationCase {
  caseId: string;
  caseHash: string;
  sessionConfig: Phase15SessionRuntimeConfig;
  transportProfile: {
    region: string;
    latencyMs: number;
    jitterMs: number;
    packetLossRate: number;
    packetLossPattern: Array<"deliver" | "drop">;
    reconnectAtMs?: number;
    resyncSnapshotHash: string;
  };
  participantPublicKeys: Record<string, string>;
  commands: Phase15TransportCommandFixture[];
  disconnects?: Array<{ participantId: string; atMs: number; reconnectAtMs: number }>;
  postStateHashes: Record<string, string>;
  repairPostStateHashes?: Record<string, string>;
  expected: {
    status: "passed" | "blocked";
    acceptedCommandCount: number;
    droppedPacketCount: number;
    reconnectAccepted: boolean;
    desyncDetectedBeforeRepair: boolean;
    settlementGate: "validator_review" | "quarantine" | "blocked" | "no_settlement";
  };
}

export function computePhase15TransportSimulationCaseHash(item: Phase15TransportSimulationCase): string {
  const { caseHash: _caseHash, ...unsignedCase } = item;
  return stableHash(unsignedCase);
}

export type Phase15TransportSessionConfigHashKind = "canon_manifest" | "ruleset" | "pre_state";

export function computePhase15TransportSessionConfigHash(
  kind: Phase15TransportSessionConfigHashKind,
  config: Phase15SessionRuntimeConfig,
): string {
  return stableHash({
    schemaVersion: "phase15.transport_session_config_hash.v1",
    hashKind: kind,
    sessionConfig: unsignedSessionConfig(config),
  });
}

export function computePhase15TransportResyncSnapshotHash(item: Phase15TransportSimulationCase): string {
  const { resyncSnapshotHash: _resyncSnapshotHash, ...transportProfile } = item.transportProfile;
  return stableHash({
    schemaVersion: "phase15.transport_resync_snapshot_hash.v1",
    caseId: item.caseId,
    sessionConfig: unsignedSessionConfig(item.sessionConfig),
    transportProfile,
    disconnects: item.disconnects ?? [],
    expectedDesyncBeforeRepair: item.expected.desyncDetectedBeforeRepair,
  });
}

export interface Phase15TransportCommandFixture {
  participantId: string;
  characterId: string;
  sequence: number;
  commandType: string;
  payload: Record<string, unknown>;
  clientTimestampMs: number;
  previousHashSource: "pre_state" | "last_participant_command";
  riskConfirmations?: string[];
  commandSignature?: {
    algorithm: "ed25519_test_fixture";
    signatureScope: "phase15_runtime_command_without_signature";
    signatureBase64: string;
    localFixture: true;
  };
}

export interface Phase15TransportSimulationCaseReport {
  caseId: string;
  sessionType: Phase15SessionRuntimeConfig["sessionType"];
  status: "passed" | "blocked";
  acceptedCommandCount: number;
  droppedPacketCount: number;
  rejectedCommandReasons: string[];
  reconnectResults: Array<{ participantId: string; accepted: boolean; reason?: string }>;
  latencyBudgetMs: number;
  maxObservedDeliveryMs: number;
  desyncDetectedBeforeRepair: boolean;
  repairEvidenceSubmitted: boolean;
  disconnectedParticipants: string[];
  settlementTargets: string[];
  riskWorkflows: string[];
  replayEnforcementGate: "validator_review" | "quarantine" | "blocked" | "no_settlement";
  verifiedCommandSignatureCount: number;
  commandLogHash: string;
  transportTranscriptHash: string;
  replayEvidenceHash: string;
  checks: string[];
  blockers: string[];
}

export interface Phase15TransportSimulationReport {
  schemaVersion: "phase15.transport_simulation_report.v1";
  authority: "non_canonical_transport_simulation_harness";
  canonicalAuthority: false;
  settlementAuthority: false;
  status: "passed" | "blocked" | "failed";
  matrixPath?: string;
  matrixId?: string;
  caseCount: number;
  passedCaseCount: number;
  blockedCaseCount: number;
  coveredCapabilities: string[];
  missingCapabilities: string[];
  caseReports: Phase15TransportSimulationCaseReport[];
  blockers: string[];
  warnings: string[];
  checks: string[];
  reportHash: string;
  matrixHash?: string;
}

const REQUIRED_CAPABILITIES = [
  "latency_simulation",
  "packet_loss_simulation",
  "reconnect_simulation",
  "desync_repair_simulation",
  "replay_enforcement",
  "command_signature_verification",
] as const;

export function parsePhase15TransportSimulationMatrix(text: string): Phase15TransportSimulationMatrix {
  const parsed = JSON.parse(text) as Phase15TransportSimulationMatrix;
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("transport_simulation_matrix_json_not_object");
  }
  return parsed;
}

export function computePhase15TransportSimulationReportHash(
  report: Phase15TransportSimulationReport | Omit<Phase15TransportSimulationReport, "reportHash">,
): string {
  const unsigned = { ...report } as Partial<Phase15TransportSimulationReport>;
  delete unsigned.reportHash;
  return stableHash(unsigned);
}

export function evaluatePhase15TransportSimulationMatrix(
  matrix: Phase15TransportSimulationMatrix,
  matrixPath = PHASE15_TRANSPORT_SIMULATION_MATRIX_PATH,
): Phase15TransportSimulationReport {
  const blockers: string[] = [];
  const checks: string[] = [];
  const warnings = ["transport_simulation_is_local_only", "deployed_relay_matchmaking_required_for_production"];

  if (matrix.schemaVersion !== "phase15.transport_simulation_matrix.v1") blockers.push("matrix_schema_invalid");
  else checks.push("matrix_schema_valid");
  if (matrix.authority !== "LOCAL_TRANSPORT_SIMULATION_NOT_DEPLOYED_RELAY") blockers.push("matrix_authority_invalid");
  else checks.push("matrix_authority_non_canonical");
  if (matrix.canonicalAuthority !== false) blockers.push("matrix_claims_canonical_authority");
  else checks.push("matrix_non_canonical");
  if (matrix.settlementAuthority !== false) blockers.push("matrix_claims_settlement_authority");
  else checks.push("matrix_non_settlement");
  if (matrix.validationPolicy?.clientCanSettleCanon !== false) blockers.push("matrix_policy_allows_client_settlement");
  if (matrix.validationPolicy?.requiresLatencySimulation !== true) blockers.push("matrix_policy_missing_latency_simulation");
  if (matrix.validationPolicy?.requiresPacketLossSimulation !== true) blockers.push("matrix_policy_missing_packet_loss_simulation");
  if (matrix.validationPolicy?.requiresReconnectSimulation !== true) blockers.push("matrix_policy_missing_reconnect_simulation");
  if (matrix.validationPolicy?.requiresDesyncRepairSimulation !== true) blockers.push("matrix_policy_missing_desync_repair_simulation");
  if (matrix.validationPolicy?.requiresReplayEnforcement !== true) blockers.push("matrix_policy_missing_replay_enforcement");
  if (matrix.validationPolicy?.requiresCommandSignatureVerification !== true) {
    blockers.push("matrix_policy_missing_command_signature_verification");
  }

  const cases = Array.isArray(matrix.cases) ? matrix.cases : [];
  if (cases.length === 0) blockers.push("transport_cases_missing");
  const caseReports = cases.map(simulateTransportCase);
  const coveredCapabilities = capabilitiesForCases(cases, caseReports);
  const missingCapabilities = REQUIRED_CAPABILITIES.filter((capability) => !coveredCapabilities.includes(capability));
  if (missingCapabilities.length > 0) blockers.push("transport_capabilities_missing");
  else checks.push("transport_required_capabilities_covered");
  for (const report of caseReports) blockers.push(...report.blockers.map((blocker) => `${report.caseId}:${blocker}`));
  if (caseReports.every((report) => report.status === "passed")) checks.push("transport_cases_passed");

  const uniqueBlockers = Array.from(new Set(blockers));
  return finalizeReport({
    schemaVersion: "phase15.transport_simulation_report.v1",
    authority: "non_canonical_transport_simulation_harness",
    canonicalAuthority: false,
    settlementAuthority: false,
    status: uniqueBlockers.length === 0 ? "passed" : "blocked",
    matrixPath,
    matrixId: matrix.matrixId,
    caseCount: caseReports.length,
    passedCaseCount: caseReports.filter((report) => report.status === "passed").length,
    blockedCaseCount: caseReports.filter((report) => report.status === "blocked").length,
    coveredCapabilities,
    missingCapabilities,
    caseReports,
    blockers: uniqueBlockers,
    warnings,
    checks,
    matrixHash: stableHash(matrix),
  });
}

export async function runPhase15TransportSimulationCli(
  argv = process.argv.slice(2),
  io: {
    readText?: (path: string) => Promise<string>;
    writeText?: (path: string, text: string) => Promise<void>;
    stdout?: (text: string) => void;
    stderr?: (text: string) => void;
  } = {},
): Promise<Phase15TransportSimulationReport> {
  const input = parseArgs(argv);
  const matrixPath = input.matrixPath ?? PHASE15_TRANSPORT_SIMULATION_MATRIX_PATH;
  const readText = io.readText ?? ((path) => readFile(path, "utf8"));
  const writeText = io.writeText ?? ((path, text) => writeFile(path, text, "utf8"));
  const stdout = io.stdout ?? ((text) => process.stdout.write(text));
  const stderr = io.stderr ?? ((text) => process.stderr.write(text));
  try {
    const matrix = parsePhase15TransportSimulationMatrix(await readText(matrixPath));
    const report = evaluatePhase15TransportSimulationMatrix(matrix, matrixPath);
    const rendered = JSON.stringify(report, null, input.pretty ? 2 : 0);
    if (input.outPath) await writeText(input.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    if (report.status !== "passed") stderr(`Phase 15 transport simulation ${report.status}: ${report.blockers.join(", ")}\n`);
    return report;
  } catch (error) {
    const report = finalizeReport({
      schemaVersion: "phase15.transport_simulation_report.v1",
      authority: "non_canonical_transport_simulation_harness",
      canonicalAuthority: false,
      settlementAuthority: false,
      status: "failed",
      matrixPath,
      caseCount: 0,
      passedCaseCount: 0,
      blockedCaseCount: 0,
      coveredCapabilities: [],
      missingCapabilities: [...REQUIRED_CAPABILITIES],
      caseReports: [],
      blockers: [`transport_simulation_failed:${messageFromError(error)}`],
      warnings: [],
      checks: [],
    });
    const rendered = JSON.stringify(report, null, input.pretty ? 2 : 0);
    if (input.outPath) await writeText(input.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    stderr(`Phase 15 transport simulation failed: ${messageFromError(error)}\n`);
    return report;
  }
}

function simulateTransportCase(item: Phase15TransportSimulationCase): Phase15TransportSimulationCaseReport {
  const blockers: string[] = [];
  const checks: string[] = [];
  const runtime = new Phase15SessionRuntime(item.sessionConfig);
  const transcript: unknown[] = [];
  const lastCommandByParticipant = new Map<string, Phase15RuntimeCommand>();
  const rejectedCommandReasons: string[] = [];
  let acceptedCommandCount = 0;
  let droppedPacketCount = 0;
  let verifiedCommandSignatureCount = 0;
  let maxObservedDeliveryMs = 0;

  validateCaseShape(item, blockers);

  for (const disconnect of item.disconnects ?? []) {
    runtime.markDisconnected(disconnect.participantId, disconnect.atMs);
    transcript.push({ event: "disconnect", ...disconnect });
  }

  item.commands.forEach((fixture, index) => {
    const route = item.transportProfile.packetLossPattern[index % item.transportProfile.packetLossPattern.length] ?? "deliver";
    const deliveryMs = fixture.clientTimestampMs + item.transportProfile.latencyMs + deterministicJitter(item.transportProfile.jitterMs, index);
    maxObservedDeliveryMs = Math.max(maxObservedDeliveryMs, deliveryMs - fixture.clientTimestampMs);
    if (route === "drop") {
      droppedPacketCount += 1;
      transcript.push({ event: "drop", participantId: fixture.participantId, sequence: fixture.sequence });
      return;
    }
    const command = toRuntimeCommand(item, fixture, lastCommandByParticipant);
    const signatureResult = verifyTransportCommandSignature(item, command);
    transcript.push({
      event: "signature_verification",
      participantId: fixture.participantId,
      sequence: fixture.sequence,
      verified: signatureResult.verified,
      reason: signatureResult.reason,
    });
    if (!signatureResult.verified) {
      rejectedCommandReasons.push(signatureResult.reason ?? "command_signature_invalid");
      blockers.push(signatureResult.reason ?? "command_signature_invalid");
      return;
    }
    verifiedCommandSignatureCount += 1;
    checks.push("command_signature_verified");
    const result = runtime.submitCommand(command, deliveryMs);
    transcript.push({ event: "deliver", participantId: fixture.participantId, sequence: fixture.sequence, result });
    if (result.accepted) {
      acceptedCommandCount += 1;
      lastCommandByParticipant.set(fixture.participantId, command);
    } else {
      rejectedCommandReasons.push(result.reason ?? "unknown_rejection");
    }
  });

  const reconnectResults = (item.disconnects ?? []).map((disconnect) => {
    const result = runtime.reconnect(disconnect.participantId, disconnect.reconnectAtMs);
    transcript.push({ event: "reconnect", participantId: disconnect.participantId, result });
    return { participantId: disconnect.participantId, accepted: result.accepted, reason: result.reason };
  });

  const initialEvidence = runtime.assembleReplayEvidence(item.postStateHashes);
  const desyncDetectedBeforeRepair = initialEvidence.desync_detected;
  const replayEvidence =
    desyncDetectedBeforeRepair && item.repairPostStateHashes
      ? runtime.assembleReplayEvidence(item.repairPostStateHashes)
      : initialEvidence;
  const repairEvidenceSubmitted = desyncDetectedBeforeRepair && Boolean(item.repairPostStateHashes);
  if (desyncDetectedBeforeRepair) checks.push("desync_detected_before_repair");
  if (repairEvidenceSubmitted) checks.push("desync_repair_snapshot_submitted");

  const commandLog = runtime.commandLog();
  const enforcement = enforcePhase15AntiCheatReplay({
    session: item.sessionConfig,
    replayEvidence,
    commandLog,
    highValueRewardAttempt: item.sessionConfig.sessionType !== "co_op_pve",
    rules: {
      allowedCommandTypes: ["MOVE_UNIT", "BASIC_ATTACK", "WAIT"],
      maxMovementDistanceByCommandType: { MOVE_UNIT: 3 },
      requiredRiskConfirmations: item.sessionConfig.requiredRiskConfirmations ?? [],
    },
  });
  checks.push(...enforcement.checks);
  blockers.push(...enforcement.blockers.map((blocker) => `replay_enforcement:${blocker}`));
  const replayEnforcementGate = enforcement.settlementGate;

  if (acceptedCommandCount !== item.expected.acceptedCommandCount) blockers.push("accepted_command_count_mismatch");
  else checks.push("accepted_command_count_matches_expected");
  if (droppedPacketCount !== item.expected.droppedPacketCount) blockers.push("dropped_packet_count_mismatch");
  else checks.push("packet_loss_simulation_matches_expected");
  if (reconnectResults.some((result) => result.accepted) !== item.expected.reconnectAccepted) blockers.push("reconnect_expectation_mismatch");
  else checks.push("reconnect_simulation_matches_expected");
  if (desyncDetectedBeforeRepair !== item.expected.desyncDetectedBeforeRepair) blockers.push("desync_expectation_mismatch");
  else checks.push("desync_detection_matches_expected");
  if (replayEnforcementGate !== item.expected.settlementGate) blockers.push("settlement_gate_expectation_mismatch");
  else checks.push("replay_enforcement_gate_matches_expected");

  return {
    caseId: item.caseId,
    sessionType: item.sessionConfig.sessionType,
    status: blockers.length === 0 ? "passed" : "blocked",
    acceptedCommandCount,
    droppedPacketCount,
    rejectedCommandReasons,
    reconnectResults,
    latencyBudgetMs: item.transportProfile.latencyMs + item.transportProfile.jitterMs,
    maxObservedDeliveryMs,
    desyncDetectedBeforeRepair,
    repairEvidenceSubmitted,
    disconnectedParticipants: replayEvidence.disconnected_participants,
    settlementTargets: replayEvidence.settlement_targets,
    riskWorkflows: replayEvidence.risk_workflows,
    replayEnforcementGate,
    verifiedCommandSignatureCount,
    commandLogHash: buildPhase15CommandLogHash(commandLog),
    transportTranscriptHash: stableHash(transcript),
    replayEvidenceHash: stableHash(replayEvidence),
    checks: Array.from(new Set(checks)),
    blockers: Array.from(new Set(blockers)),
  };
}

function validateCaseShape(item: Phase15TransportSimulationCase, blockers: string[]): void {
  if (!item.caseId?.trim()) blockers.push("case_id_missing");
  if (!SHA256_PATTERN.test(item.caseHash ?? "")) blockers.push("case_hash_invalid");
  else if (item.caseHash !== computePhase15TransportSimulationCaseHash(item)) blockers.push("case_hash_mismatch");
  if (!SHA256_PATTERN.test(item.sessionConfig.canonManifestHash ?? "")) blockers.push("canon_manifest_hash_invalid");
  else if (item.sessionConfig.canonManifestHash !== computePhase15TransportSessionConfigHash("canon_manifest", item.sessionConfig)) {
    blockers.push("canon_manifest_hash_mismatch");
  }
  if (!SHA256_PATTERN.test(item.sessionConfig.rulesetHash ?? "")) blockers.push("ruleset_hash_invalid");
  else if (item.sessionConfig.rulesetHash !== computePhase15TransportSessionConfigHash("ruleset", item.sessionConfig)) {
    blockers.push("ruleset_hash_mismatch");
  }
  if (!SHA256_PATTERN.test(item.sessionConfig.preStateHash ?? "")) blockers.push("pre_state_hash_invalid");
  else if (item.sessionConfig.preStateHash !== computePhase15TransportSessionConfigHash("pre_state", item.sessionConfig)) {
    blockers.push("pre_state_hash_mismatch");
  }
  if (!item.transportProfile.region?.trim()) blockers.push("transport_region_missing");
  if (!Number.isInteger(item.transportProfile.latencyMs) || item.transportProfile.latencyMs < 0) blockers.push("latency_invalid");
  if (!Number.isInteger(item.transportProfile.jitterMs) || item.transportProfile.jitterMs < 0) blockers.push("jitter_invalid");
  if (item.transportProfile.packetLossRate < 0 || item.transportProfile.packetLossRate > 1) blockers.push("packet_loss_rate_invalid");
  if (!item.transportProfile.packetLossPattern?.includes("drop")) blockers.push("packet_loss_drop_missing");
  if (!SHA256_PATTERN.test(item.transportProfile.resyncSnapshotHash)) blockers.push("resync_snapshot_hash_invalid");
  else if (item.transportProfile.resyncSnapshotHash !== computePhase15TransportResyncSnapshotHash(item)) {
    blockers.push("resync_snapshot_hash_mismatch");
  }
  if (!Object.values(item.postStateHashes).every((hash) => SHA256_PATTERN.test(hash))) blockers.push("post_state_hash_invalid");
  const participants = new Set(item.sessionConfig.participants ?? []);
  for (const participant of participants) {
    const publicKey = item.participantPublicKeys?.[participant] ?? "";
    if (!publicKey.startsWith("spki-base64:")) blockers.push(`participant_public_key_invalid:${participant}`);
  }
  for (const command of item.commands ?? []) {
    if (!participants.has(command.participantId)) blockers.push(`command_participant_not_in_session:${command.participantId}`);
    if (command.commandSignature?.algorithm !== "ed25519_test_fixture") {
      blockers.push(`command_signature_algorithm_invalid:${command.participantId}:${command.sequence}`);
    }
    if (command.commandSignature?.signatureScope !== "phase15_runtime_command_without_signature") {
      blockers.push(`command_signature_scope_invalid:${command.participantId}:${command.sequence}`);
    }
    if (command.commandSignature?.localFixture !== true) {
      blockers.push(`command_signature_not_local_fixture:${command.participantId}:${command.sequence}`);
    }
    if (!command.commandSignature?.signatureBase64?.trim()) {
      blockers.push(`command_signature_missing:${command.participantId}:${command.sequence}`);
    }
  }
}

function unsignedSessionConfig(config: Phase15SessionRuntimeConfig): Omit<
  Phase15SessionRuntimeConfig,
  "canonManifestHash" | "rulesetHash" | "preStateHash"
> {
  const {
    canonManifestHash: _canonManifestHash,
    rulesetHash: _rulesetHash,
    preStateHash: _preStateHash,
    ...unsignedConfig
  } = config;
  return unsignedConfig;
}

function toRuntimeCommand(
  item: Phase15TransportSimulationCase,
  fixture: Phase15TransportCommandFixture,
  lastCommandByParticipant: Map<string, Phase15RuntimeCommand>,
): Phase15RuntimeCommand {
  const previous =
    fixture.previousHashSource === "last_participant_command"
      ? phase15StableHash(lastCommandByParticipant.get(fixture.participantId) ?? item.sessionConfig.preStateHash)
      : item.sessionConfig.preStateHash;
  return {
    session_id: item.sessionConfig.sessionId,
    participant_id: fixture.participantId,
    character_id: fixture.characterId,
    sequence: fixture.sequence,
    command_type: fixture.commandType,
    payload: fixture.payload,
    client_timestamp_ms: fixture.clientTimestampMs,
    previous_hash: previous,
    command_signature: fixture.commandSignature
      ? {
          algorithm: fixture.commandSignature.algorithm,
          signature_scope: fixture.commandSignature.signatureScope,
          signature_base64: fixture.commandSignature.signatureBase64,
          local_fixture: fixture.commandSignature.localFixture,
        }
      : undefined,
    risk_confirmations: fixture.riskConfirmations,
  };
}

function verifyTransportCommandSignature(
  item: Phase15TransportSimulationCase,
  command: Phase15RuntimeCommand,
): { verified: boolean; reason?: string } {
  const signature = command.command_signature;
  if (!signature) return { verified: false, reason: `command_signature_missing:${command.participant_id}:${command.sequence}` };
  const publicKeyText = item.participantPublicKeys?.[command.participant_id] ?? "";
  if (!publicKeyText.startsWith("spki-base64:")) {
    return { verified: false, reason: `participant_public_key_invalid:${command.participant_id}` };
  }
  if (signature.algorithm !== "ed25519_test_fixture") {
    return { verified: false, reason: `command_signature_algorithm_invalid:${command.participant_id}:${command.sequence}` };
  }
  if (signature.signature_scope !== "phase15_runtime_command_without_signature") {
    return { verified: false, reason: `command_signature_scope_invalid:${command.participant_id}:${command.sequence}` };
  }
  if (signature.local_fixture !== true) {
    return { verified: false, reason: `command_signature_not_local_fixture:${command.participant_id}:${command.sequence}` };
  }
  try {
    const publicKey = createPublicKey({
      key: Buffer.from(publicKeyText.slice("spki-base64:".length), "base64"),
      format: "der",
      type: "spki",
    });
    const payload = commandSignaturePayload(command);
    const payloadBytes = Buffer.from(JSON.stringify(canonicalize(payload)));
    const signatureBytes = Buffer.from(signature.signature_base64, "base64");
    if (!verify(null, payloadBytes, publicKey, signatureBytes)) {
      return { verified: false, reason: `command_signature_verification_failed:${command.participant_id}:${command.sequence}` };
    }
    return { verified: true };
  } catch (error) {
    return {
      verified: false,
      reason: `command_signature_verification_error:${command.participant_id}:${command.sequence}:${messageFromError(error)}`,
    };
  }
}

function commandSignaturePayload(command: Phase15RuntimeCommand): Record<string, unknown> {
  return {
    schemaVersion: "phase15.runtime_command_signature_payload.v1",
    session_id: command.session_id,
    participant_id: command.participant_id,
    character_id: command.character_id,
    sequence: command.sequence,
    command_type: command.command_type,
    payload: command.payload,
    client_timestamp_ms: command.client_timestamp_ms,
    previous_hash: command.previous_hash,
    risk_confirmations: command.risk_confirmations ?? [],
  };
}

function capabilitiesForCases(
  cases: readonly Phase15TransportSimulationCase[],
  reports: readonly Phase15TransportSimulationCaseReport[],
): string[] {
  const capabilities = new Set<string>();
  if (cases.some((item) => item.transportProfile.latencyMs > 0 || item.transportProfile.jitterMs > 0)) {
    capabilities.add("latency_simulation");
  }
  if (reports.some((report) => report.droppedPacketCount > 0)) capabilities.add("packet_loss_simulation");
  if (reports.some((report) => report.reconnectResults.length > 0)) capabilities.add("reconnect_simulation");
  if (reports.some((report) => report.desyncDetectedBeforeRepair && report.repairEvidenceSubmitted)) {
    capabilities.add("desync_repair_simulation");
  }
  if (reports.some((report) => report.checks.some((check) => check.includes("settlement_")))) {
    capabilities.add("replay_enforcement");
  }
  if (reports.some((report) => report.verifiedCommandSignatureCount > 0)) {
    capabilities.add("command_signature_verification");
  }
  return [...capabilities].sort();
}

function deterministicJitter(jitterMs: number, index: number): number {
  if (jitterMs === 0) return 0;
  return ((index * 17) % (jitterMs + 1));
}

function parseArgs(argv: string[]): { matrixPath?: string; outPath?: string; pretty: boolean } {
  const parsed: { matrixPath?: string; outPath?: string; pretty: boolean } = { pretty: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    const value = argv[i + 1];
    if (arg === "--matrix") {
      parsed.matrixPath = value;
      i += 1;
    } else if (arg === "--out") {
      parsed.outPath = value;
      i += 1;
    } else if (arg === "--pretty") {
      parsed.pretty = true;
    } else if (arg === "--help" || arg === "-h") {
      throw new Error("usage: npm run network:transport-sim -- --matrix <matrix.json> [--out report.json] [--pretty]");
    } else {
      throw new Error(`unknown_arg:${arg}`);
    }
  }
  return parsed;
}

function finalizeReport(report: Omit<Phase15TransportSimulationReport, "reportHash">): Phase15TransportSimulationReport {
  return {
    ...report,
    reportHash: computePhase15TransportSimulationReportHash(report),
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
  runPhase15TransportSimulationCli().then((report) => {
    process.exitCode = report.status === "passed" ? 0 : 2;
  });
}
