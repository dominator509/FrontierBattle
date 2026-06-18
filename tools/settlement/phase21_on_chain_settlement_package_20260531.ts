import { createHash } from "node:crypto";
import type { Phase15AntiCheatReplayEnforcementDecision } from "../../networking/anti-cheat/phase15_anti_cheat_replay_enforcer_20260521";
import type { Phase15ReplayEvidence } from "../../networking/session-runtime/phase15_session_runtime_20260527";

export type Phase21OnChainSettlementKind =
  | "PvEResult"
  | "PvPResult"
  | "LootTransfer"
  | "BountyClaim"
  | "HardcoreDeath"
  | "TitleTransfer"
  | "EconomyReward"
  | "CanonActivation";

export interface Phase21EconomyBalanceDelta {
  account: string;
  assetId: string;
  amount: bigint | number | string;
  reasonHash: string;
}

export interface Phase21StartingBalance {
  account: string;
  assetId: string;
  balance: bigint | number | string;
}

export interface Phase21SettlementParticipant {
  participantId: string;
  account: string;
}

export interface Phase21OnChainSettlementPackageInput {
  chainId: number;
  settlementRegistryAddress: string;
  titleRegistryAddress?: string;
  validatorAddress: string;
  settlementKind: Phase21OnChainSettlementKind;
  replayDecision: Phase15AntiCheatReplayEnforcementDecision;
  replayEvidence: Phase15ReplayEvidence;
  participants: readonly Phase21SettlementParticipant[];
  postStateHash: string;
  resultHash: string;
  rewards: readonly unknown[];
  balanceDeltas: readonly Phase21EconomyBalanceDelta[];
  startingBalances?: readonly Phase21StartingBalance[];
  evidenceUri: string;
  salt: string;
}

export interface Phase21FinalBalance {
  account: string;
  assetId: string;
  finalBalance: string;
}

export interface Phase21SettlementContractInput {
  kind: number;
  sessionId: string;
  rulesetHash: string;
  preStateHash: string;
  commandLogHash: string;
  replayHash: string;
  resultHash: string;
  rewardRoot: string;
  finalBalanceRoot: string;
  validatorEvidenceHash: string;
  participants: string[];
  validator: string;
  evidenceUri: string;
  salt: string;
}

export interface Phase21OnChainSettlementPackage {
  schemaVersion: "phase21.on_chain_settlement_package.v1";
  authority: "settlement_execution_package_not_broadcast_authority";
  canonicalAuthority: false;
  clientSettlementAllowed: false;
  readyForBroadcast: boolean;
  checks: string[];
  blockers: string[];
  chainId: number;
  settlementKind: Phase21OnChainSettlementKind;
  settlementRegistryAddress: string;
  titleRegistryAddress?: string;
  replayDecisionHash: string;
  rewardRoot: string;
  finalBalanceRoot: string;
  finalBalances: Phase21FinalBalance[];
  settlementInput: Phase21SettlementContractInput;
  balanceDeltas: Array<Omit<Phase21EconomyBalanceDelta, "amount"> & { amount: string }>;
  contractCall: {
    target: string;
    method: "recordSettlement";
    args: [Phase21SettlementContractInput, Array<Omit<Phase21EconomyBalanceDelta, "amount"> & { amount: string }>];
  };
  exports: {
    finalBalancesJson: string;
    finalBalancesHash: string;
    settlementPackageHash: string;
  };
}

const SETTLEMENT_KIND_ENUM: Record<Phase21OnChainSettlementKind, number> = {
  PvEResult: 1,
  PvPResult: 2,
  LootTransfer: 3,
  BountyClaim: 4,
  HardcoreDeath: 5,
  TitleTransfer: 6,
  EconomyReward: 7,
  CanonActivation: 8,
};

const ADDRESS_PATTERN = /^0x[a-fA-F0-9]{40}$/;
const BYTES32_PATTERN = /^0x[a-fA-F0-9]{64}$/;
const SHA256_PATTERN = /^sha256:[a-fA-F0-9]{64}$/;

export function buildPhase21OnChainSettlementPackage(
  input: Phase21OnChainSettlementPackageInput,
): Phase21OnChainSettlementPackage {
  const checks: string[] = ["on_chain_settlement_package_non_broadcast"];
  const blockers: string[] = [];

  if (!Number.isInteger(input.chainId) || input.chainId <= 0) blockers.push("chain_id_invalid");
  requireAddress(input.settlementRegistryAddress, "settlement_registry_address", blockers);
  if (input.titleRegistryAddress) requireAddress(input.titleRegistryAddress, "title_registry_address", blockers);
  requireAddress(input.validatorAddress, "validator_address", blockers);
  if (!input.evidenceUri) blockers.push("evidence_uri_missing");
  if (!input.salt) blockers.push("settlement_salt_missing");
  if (input.participants.length === 0) blockers.push("settlement_participants_missing");
  for (const participant of input.participants) {
    if (!participant.participantId) blockers.push("participant_id_missing");
    requireAddress(participant.account, `participant_account_invalid:${participant.participantId}`, blockers);
  }
  if (new Set(input.participants.map((participant) => participant.account.toLowerCase())).size !== input.participants.length) {
    blockers.push("participant_account_duplicate");
  }

  const replay = input.replayDecision;
  if (replay.enforcementAction !== "allow_validator_review") blockers.push("replay_not_allowed_for_validator_review");
  if (replay.settlementGate !== "validator_review") blockers.push(`settlement_gate_not_validator_review:${replay.settlementGate}`);
  if (!replay.replayDeterministic) blockers.push("replay_not_deterministic");
  if (!replay.commandLogHashMatches) blockers.push("command_log_hash_not_verified");
  if (!replay.replayHashMatches) blockers.push("replay_hash_not_verified");
  if (replay.blockers.length > 0) blockers.push("replay_enforcement_blockers_present");
  if (replay.clientSettlementAllowed) blockers.push("client_settlement_authority_forbidden");
  if (input.replayEvidence.session_id !== replay.sessionId) blockers.push("replay_evidence_session_mismatch");
  if (input.replayEvidence.session_type !== replay.sessionType) blockers.push("replay_evidence_type_mismatch");
  if (input.replayEvidence.command_log_hash && input.replayEvidence.replay_hash) {
    checks.push("replay_evidence_hashes_bound");
  }
  checks.push("anti_cheat_replay_enforcement_required");

  const sessionId = hashBytes32({ sessionId: replay.sessionId });
  const rewardRoot = hashBytes32({ rewards: input.rewards });
  const resultHash = normalizeHashToBytes32(input.resultHash, "result_hash", blockers);
  const postStateHash = normalizeHashToBytes32(input.postStateHash, "post_state_hash", blockers);
  const finalStateResultHash = hashBytes32({ resultHash, postStateHash });
  const normalizedDeltas = normalizeDeltas(input.balanceDeltas, blockers);
  const finalBalanceComputation = computePhase21FinalBalanceRoot({
    balanceDeltas: normalizedDeltas,
    startingBalances: input.startingBalances ?? [],
    blockers,
  });

  if (normalizedDeltas.length === 0) blockers.push("balance_deltas_missing");
  if (finalBalanceComputation.finalBalances.length > 0) checks.push("final_balances_computed");
  if (finalBalanceComputation.finalBalanceRoot !== ZERO_BYTES32) checks.push("final_balance_root_computed");

  const settlementInput: Phase21SettlementContractInput = {
    kind: SETTLEMENT_KIND_ENUM[input.settlementKind],
    sessionId,
    rulesetHash: normalizeHashToBytes32(input.replayEvidence.ruleset_hash, "ruleset_hash", blockers),
    preStateHash: normalizeHashToBytes32(input.replayEvidence.pre_state_hash, "pre_state_hash", blockers),
    commandLogHash: normalizeHashToBytes32(input.replayEvidence.command_log_hash, "command_log_hash", blockers),
    replayHash: normalizeHashToBytes32(input.replayEvidence.replay_hash, "replay_hash", blockers),
    resultHash: finalStateResultHash,
    rewardRoot,
    finalBalanceRoot: finalBalanceComputation.finalBalanceRoot,
    validatorEvidenceHash: normalizeHashToBytes32(replay.auditEvidenceHash, "validator_evidence_hash", blockers),
    participants: input.participants.map((participant) => normalizeAddress(participant.account)),
    validator: normalizeAddress(input.validatorAddress),
    evidenceUri: input.evidenceUri,
    salt: hashBytes32({ salt: input.salt, sessionId: replay.sessionId }),
  };

  const balanceDeltas = normalizedDeltas.map((delta) => ({
    account: delta.account,
    assetId: delta.assetId,
    amount: delta.amount.toString(),
    reasonHash: delta.reasonHash,
  }));
  const replayDecisionHash = sha256Hash(replay);
  const finalBalancesJson = stableJson(finalBalanceComputation.finalBalances);
  const packageHash = computePhase21OnChainSettlementPackageHash({
    chainId: input.chainId,
    settlementKind: input.settlementKind,
    settlementRegistryAddress: normalizeAddress(input.settlementRegistryAddress),
    titleRegistryAddress: input.titleRegistryAddress ? normalizeAddress(input.titleRegistryAddress) : undefined,
    replayDecisionHash,
    settlementInput,
    balanceDeltas,
  });

  if (blockers.length === 0) {
    checks.push("settlement_registry_record_call_ready");
    checks.push("economy_balance_deltas_ready");
    checks.push("final_balance_export_ready");
  }

  return {
    schemaVersion: "phase21.on_chain_settlement_package.v1",
    authority: "settlement_execution_package_not_broadcast_authority",
    canonicalAuthority: false,
    clientSettlementAllowed: false,
    readyForBroadcast: blockers.length === 0,
    checks: [...new Set(checks)].sort(),
    blockers: [...new Set(blockers)].sort(),
    chainId: input.chainId,
    settlementKind: input.settlementKind,
    settlementRegistryAddress: normalizeAddress(input.settlementRegistryAddress),
    titleRegistryAddress: input.titleRegistryAddress ? normalizeAddress(input.titleRegistryAddress) : undefined,
    replayDecisionHash,
    rewardRoot,
    finalBalanceRoot: finalBalanceComputation.finalBalanceRoot,
    finalBalances: finalBalanceComputation.finalBalances,
    settlementInput,
    balanceDeltas,
    contractCall: {
      target: normalizeAddress(input.settlementRegistryAddress),
      method: "recordSettlement",
      args: [settlementInput, balanceDeltas],
    },
    exports: {
      finalBalancesJson,
      finalBalancesHash: sha256Hash(finalBalancesJson),
      settlementPackageHash: packageHash,
    },
  };
}

export function computePhase21OnChainSettlementPackageHash(
  settlementPackage: Pick<
    Phase21OnChainSettlementPackage,
    | "chainId"
    | "settlementKind"
    | "settlementRegistryAddress"
    | "titleRegistryAddress"
    | "replayDecisionHash"
    | "settlementInput"
    | "balanceDeltas"
  >,
): string {
  return sha256Hash({
    chainId: settlementPackage.chainId,
    settlementKind: settlementPackage.settlementKind,
    settlementRegistryAddress: normalizeAddress(settlementPackage.settlementRegistryAddress),
    titleRegistryAddress: settlementPackage.titleRegistryAddress ? normalizeAddress(settlementPackage.titleRegistryAddress) : null,
    replayDecisionHash: settlementPackage.replayDecisionHash,
    settlementInput: settlementPackage.settlementInput,
    balanceDeltas: settlementPackage.balanceDeltas,
  });
}

export function computePhase21FinalBalanceRoot(input: {
  balanceDeltas: readonly (Phase21EconomyBalanceDelta & { amount: bigint })[];
  startingBalances: readonly Phase21StartingBalance[];
  blockers?: string[];
}): { finalBalanceRoot: string; finalBalances: Phase21FinalBalance[] } {
  const blockers = input.blockers ?? [];
  const balances = new Map<string, bigint>();
  for (const starting of input.startingBalances) {
    requireAddress(starting.account, "starting_balance_account_invalid", blockers);
    if (!BYTES32_PATTERN.test(starting.assetId)) blockers.push("starting_balance_asset_invalid");
    const key = balanceKey(starting.account, starting.assetId);
    const balance = parseAmount(starting.balance, "starting_balance_invalid", blockers);
    if (balance < 0n) blockers.push("starting_balance_negative");
    balances.set(key, balance < 0n ? 0n : balance);
  }

  let root = ZERO_BYTES32;
  for (const delta of input.balanceDeltas) {
    const key = balanceKey(delta.account, delta.assetId);
    const current = balances.get(key) ?? 0n;
    const next = current + delta.amount;
    if (next < 0n) {
      blockers.push(`final_balance_negative:${delta.account}:${delta.assetId}`);
      continue;
    }
    balances.set(key, next);
    root = sha256AbiBalanceRoot(root, delta.account, delta.assetId, next);
  }

  return {
    finalBalanceRoot: root,
    finalBalances: [...balances.entries()]
      .map(([key, finalBalance]) => {
        const [account, assetId] = key.split(":");
        return { account, assetId, finalBalance: finalBalance.toString() };
      })
      .sort((left, right) => `${left.account}:${left.assetId}`.localeCompare(`${right.account}:${right.assetId}`)),
  };
}

export function isPhase21OnChainSettlementPackageCanonicalAuthority(): false {
  return false;
}

const ZERO_BYTES32 = `0x${"0".repeat(64)}`;

function normalizeDeltas(
  deltas: readonly Phase21EconomyBalanceDelta[],
  blockers: string[],
): (Phase21EconomyBalanceDelta & { amount: bigint })[] {
  return deltas.map((delta, index) => {
    requireAddress(delta.account, `balance_delta_account_invalid:${index}`, blockers);
    if (!BYTES32_PATTERN.test(delta.assetId)) blockers.push(`balance_delta_asset_invalid:${index}`);
    if (!BYTES32_PATTERN.test(delta.reasonHash)) blockers.push(`balance_delta_reason_invalid:${index}`);
    const amount = parseAmount(delta.amount, `balance_delta_amount_invalid:${index}`, blockers);
    if (amount === 0n) blockers.push(`balance_delta_zero:${index}`);
    return {
      account: normalizeAddress(delta.account),
      assetId: delta.assetId.toLowerCase(),
      amount,
      reasonHash: delta.reasonHash.toLowerCase(),
    };
  });
}

function parseAmount(value: bigint | number | string, blocker: string, blockers: string[]): bigint {
  try {
    if (typeof value === "bigint") return value;
    if (typeof value === "number") {
      if (!Number.isSafeInteger(value)) throw new Error("unsafe integer");
      return BigInt(value);
    }
    if (!/^-?\d+$/.test(value)) throw new Error("invalid integer string");
    return BigInt(value);
  } catch {
    blockers.push(blocker);
    return 0n;
  }
}

function requireAddress(address: string, blocker: string, blockers: string[]): void {
  if (!ADDRESS_PATTERN.test(address)) blockers.push(blocker);
}

function normalizeAddress(address: string): string {
  return address.toLowerCase();
}

function normalizeHashToBytes32(value: string, blocker: string, blockers: string[]): string {
  if (BYTES32_PATTERN.test(value)) return value.toLowerCase();
  if (SHA256_PATTERN.test(value)) return `0x${value.slice("sha256:".length).toLowerCase()}`;
  blockers.push(blocker);
  return ZERO_BYTES32;
}

function hashBytes32(value: unknown): string {
  return `0x${createHash("sha256").update(stableJson(value)).digest("hex")}`;
}

function sha256Hash(value: unknown): string {
  return `sha256:${createHash("sha256").update(stableJson(value)).digest("hex")}`;
}

function sha256AbiBalanceRoot(root: string, account: string, assetId: string, finalBalance: bigint): string {
  return `0x${createHash("sha256")
    .update(Buffer.concat([bytes32ToBuffer(root), addressToAbiBuffer(account), bytes32ToBuffer(assetId), uint256ToBuffer(finalBalance)]))
    .digest("hex")}`;
}

function bytes32ToBuffer(value: string): Buffer {
  return Buffer.from(value.slice(2), "hex");
}

function addressToAbiBuffer(value: string): Buffer {
  const buffer = Buffer.alloc(32);
  Buffer.from(value.slice(2), "hex").copy(buffer, 12);
  return buffer;
}

function uint256ToBuffer(value: bigint): Buffer {
  const buffer = Buffer.alloc(32);
  let cursor = value;
  for (let index = 31; index >= 0; index--) {
    buffer[index] = Number(cursor & 0xffn);
    cursor >>= 8n;
  }
  return buffer;
}

function balanceKey(account: string, assetId: string): string {
  return `${normalizeAddress(account)}:${assetId.toLowerCase()}`;
}

function stableJson(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(stableJson).join(",")}]`;
  if (typeof value === "bigint") return JSON.stringify(value.toString());
  if (value && typeof value === "object") {
    return `{${Object.entries(value as Record<string, unknown>)
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([key, entry]) => `${JSON.stringify(key)}:${stableJson(entry)}`)
      .join(",")}}`;
  }
  return JSON.stringify(value);
}
