import { createHash } from "node:crypto";
import type { Phase21SettlementIndexerDiff } from "../../indexer/settlement/phase21_settlement_event_indexer_20260531";
import type { Phase15ReplayOperatorReviewQueueReport } from "../../networking/anti-cheat/phase15_replay_operator_review_cli_20260608";
import type { Phase15RiskPolicyDecision } from "../../networking/anti-cheat/phase15_account_device_session_risk_policy_20260601";
import {
  computePhase21OnChainSettlementPackageHash,
  type Phase21OnChainSettlementPackage,
} from "./phase21_on_chain_settlement_package_20260531";

export type Phase21SettlementValidatorDecisionStatus =
  | "approved_for_broadcast"
  | "quarantine_for_review"
  | "rejected";

export interface Phase21SettlementValidatorPolicy {
  chainId: number;
  settlementRegistryAddress: string;
  approvedValidators: readonly string[];
  blockedAccounts?: readonly string[];
  blockedAssetIds?: readonly string[];
  maxBalanceDeltaCount?: number;
  maxPositiveDeltaByAsset?: Readonly<Record<string, bigint | number | string>>;
  maxNegativeDeltaAbsByAsset?: Readonly<Record<string, bigint | number | string>>;
  maxFinalBalanceByAsset?: Readonly<Record<string, bigint | number | string>>;
  requireIndexedSessionUniqueness?: boolean;
  requireRiskPolicyDecision?: boolean;
}

export interface Phase21SettlementValidatorInput {
  settlementPackage: Phase21OnChainSettlementPackage;
  policy: Phase21SettlementValidatorPolicy;
  indexedSettlementDiff?: Phase21SettlementIndexerDiff;
  riskPolicyDecision?: Phase15RiskPolicyDecision;
  replayOperatorReview?: Phase15ReplayOperatorReviewQueueReport;
}

export interface Phase21SettlementValidatorDecision {
  schemaVersion: "phase21.settlement_validator_decision.v1";
  authority: "non_canonical_settlement_validator_prebroadcast";
  canonicalAuthority: false;
  clientSettlementAllowed: false;
  broadcastAllowed: boolean;
  status: Phase21SettlementValidatorDecisionStatus;
  chainId: number;
  settlementRegistryAddress: string;
  sessionId: string;
  settlementPackageHash: string;
  validatorAddress: string;
  checks: string[];
  blockers: string[];
  warnings: string[];
  riskFlags: string[];
  validatorAttestationHash: string;
}

const SHA256_PATTERN = /^sha256:[a-f0-9]{64}$/;

export function evaluatePhase21SettlementValidatorService(
  input: Phase21SettlementValidatorInput,
): Phase21SettlementValidatorDecision {
  const settlementPackage = input.settlementPackage;
  const policy = normalizePolicy(input.policy);
  const checks = new Set<string>(["settlement_validator_service_non_canonical"]);
  const blockers = new Set<string>();
  const warnings = new Set<string>();
  const riskFlags = new Set<string>();

  if (settlementPackage.canonicalAuthority !== false) blockers.add("settlement_package_claims_canonical_authority");
  if (settlementPackage.clientSettlementAllowed !== false) blockers.add("client_settlement_authority_forbidden");
  if (!settlementPackage.readyForBroadcast) blockers.add("settlement_package_not_ready_for_broadcast");
  for (const packageBlocker of settlementPackage.blockers) blockers.add(`package_blocker:${packageBlocker}`);
  if (settlementPackage.contractCall.method !== "recordSettlement") blockers.add("settlement_contract_method_invalid");
  if (settlementPackage.contractCall.target !== settlementPackage.settlementRegistryAddress) {
    blockers.add("settlement_contract_target_mismatch");
  }
  if (settlementPackage.chainId !== policy.chainId) blockers.add("chain_id_not_policy_approved");
  else checks.add("chain_id_policy_approved");
  if (settlementPackage.settlementRegistryAddress !== policy.settlementRegistryAddress) {
    blockers.add("settlement_registry_not_policy_approved");
  } else {
    checks.add("settlement_registry_policy_approved");
  }

  const validatorAddress = settlementPackage.settlementInput.validator.toLowerCase();
  if (!policy.approvedValidators.has(validatorAddress)) blockers.add("validator_not_approved");
  else checks.add("validator_policy_approved");

  const participantAccounts = new Set(settlementPackage.settlementInput.participants.map((account) => account.toLowerCase()));
  if (participantAccounts.size !== settlementPackage.settlementInput.participants.length) {
    blockers.add("settlement_participant_duplicate");
  } else {
    checks.add("settlement_participants_unique");
  }
  if (settlementPackage.balanceDeltas.length === 0) blockers.add("balance_deltas_missing");
  if (policy.maxBalanceDeltaCount !== undefined && settlementPackage.balanceDeltas.length > policy.maxBalanceDeltaCount) {
    riskFlags.add(`balance_delta_count_exceeds_policy:${settlementPackage.balanceDeltas.length}:${policy.maxBalanceDeltaCount}`);
  } else {
    checks.add("balance_delta_count_within_policy");
  }

  for (const delta of settlementPackage.balanceDeltas) {
    const account = delta.account.toLowerCase();
    const assetId = delta.assetId.toLowerCase();
    if (!participantAccounts.has(account)) blockers.add(`balance_delta_account_not_participant:${account}`);
    if (policy.blockedAccounts.has(account)) blockers.add(`blocked_account:${account}`);
    if (policy.blockedAssetIds.has(assetId)) blockers.add(`blocked_asset:${assetId}`);
    const amount = parsePolicyBigInt(delta.amount, `balance_delta_amount_invalid:${account}:${assetId}`, blockers);
    const positiveCap = policy.maxPositiveDeltaByAsset.get(assetId);
    if (positiveCap !== undefined && amount > positiveCap) {
      riskFlags.add(`positive_delta_exceeds_policy:${account}:${assetId}:${amount}:${positiveCap}`);
    }
    const negativeCap = policy.maxNegativeDeltaAbsByAsset.get(assetId);
    if (negativeCap !== undefined && amount < 0n && -amount > negativeCap) {
      riskFlags.add(`negative_delta_exceeds_policy:${account}:${assetId}:${amount}:${negativeCap}`);
    }
  }
  if (![...blockers].some((blocker) => blocker.startsWith("blocked_"))) checks.add("economy_blocklist_clear");

  for (const balance of settlementPackage.finalBalances) {
    const account = balance.account.toLowerCase();
    const assetId = balance.assetId.toLowerCase();
    if (!participantAccounts.has(account)) blockers.add(`final_balance_account_not_participant:${account}`);
    const finalBalance = parsePolicyBigInt(balance.finalBalance, `final_balance_invalid:${account}:${assetId}`, blockers);
    const cap = policy.maxFinalBalanceByAsset.get(assetId);
    if (cap !== undefined && finalBalance > cap) {
      riskFlags.add(`final_balance_exceeds_policy:${account}:${assetId}:${finalBalance}:${cap}`);
    }
  }
  if (settlementPackage.finalBalances.length > 0) checks.add("final_balances_present");

  const diff = input.indexedSettlementDiff;
  if (diff) {
    if (diff.canonicalAuthority !== false) blockers.add("indexed_settlement_diff_claims_canonical_authority");
    if (diff.chainId !== settlementPackage.chainId) blockers.add("indexed_settlement_chain_mismatch");
    for (const warning of diff.warnings) warnings.add(warning);
    checks.add("settlement_indexer_mirror_checked");
    if (policy.requireIndexedSessionUniqueness) {
      const duplicate = diff.changedSettlements.find(
        (settlement) =>
          settlement.sessionId.toLowerCase() === settlementPackage.settlementInput.sessionId.toLowerCase() &&
          settlement.status === "RECORDED",
      );
      if (duplicate) blockers.add(`duplicate_indexed_session:${settlementPackage.settlementInput.sessionId}`);
      else checks.add("indexed_session_uniqueness_checked");
    }
  } else if (policy.requireIndexedSessionUniqueness) {
    riskFlags.add("indexed_session_uniqueness_not_proven");
  }

  const riskDecision = input.riskPolicyDecision;
  if (riskDecision) {
    checks.add("phase15_risk_policy_decision_checked");
    if (riskDecision.canonicalAuthority !== false) blockers.add("risk_policy_decision_claims_canonical_authority");
    if (riskDecision.settlementAuthority !== false) blockers.add("risk_policy_decision_claims_settlement_authority");
    if (riskDecision.sessionId !== settlementPackage.settlementInput.sessionId) blockers.add("risk_policy_session_mismatch");
    else checks.add("phase15_risk_policy_session_bound");
    for (const blocker of riskDecision.blockers) blockers.add(`risk_policy_blocker:${blocker}`);
    for (const flag of riskDecision.riskFlags) riskFlags.add(`risk_policy:${flag}`);
    if (riskDecision.missingRiskConfirmations.length > 0) riskFlags.add("risk_policy_missing_confirmations");
    if (riskDecision.recommendedValidationMode === "quarantine") riskFlags.add("risk_policy_recommends_quarantine");
  } else if (policy.requireRiskPolicyDecision) {
    riskFlags.add("risk_policy_decision_not_proven");
  }

  const replayReview = input.replayOperatorReview;
  if (replayReview) {
    checks.add("phase15_replay_operator_review_checked");
    if (replayReview.schemaVersion !== "phase15.replay_operator_review_queue.v1") {
      blockers.add("replay_operator_review_schema_invalid");
    }
    if (replayReview.authority !== "non_canonical_replay_operator_review") {
      blockers.add("replay_operator_review_authority_invalid");
    }
    if (replayReview.canonicalAuthority !== false) blockers.add("replay_operator_review_claims_canonical_authority");
    if (replayReview.settlementAuthority !== false) blockers.add("replay_operator_review_claims_settlement_authority");
    if (replayReview.status !== "ready") blockers.add("replay_operator_review_not_ready");
    const replayReviewBlockers = Array.isArray(replayReview.blockers) ? replayReview.blockers : [];
    if (!Array.isArray(replayReview.blockers)) blockers.add("replay_operator_review_blockers_invalid");
    for (const blocker of replayReviewBlockers) blockers.add(`replay_operator_review_blocker:${blocker}`);

    const replayReviewQueueItems = Array.isArray(replayReview.queueItems)
      ? replayReview.queueItems.filter((item) => item && typeof item === "object")
      : [];
    if (!Array.isArray(replayReview.queueItems)) blockers.add("replay_operator_review_queue_items_invalid");
    const matchingItems = replayReviewQueueItems.filter((item) => item.sessionId === settlementPackage.settlementInput.sessionId);
    if (matchingItems.length === 0) {
      riskFlags.add("replay_operator_review_session_not_proven");
    } else {
      checks.add("phase15_replay_operator_review_session_bound");
    }
    for (const item of matchingItems) {
      if (item.canonicalAuthority !== false) blockers.add(`replay_operator_item_claims_canonical_authority:${item.sessionId}`);
      if (item.settlementAuthority !== false) blockers.add(`replay_operator_item_claims_settlement_authority:${item.sessionId}`);
      if (item.operatorAction === "reject_replay_and_escalate") {
        blockers.add(`replay_operator_rejects_settlement:${item.sessionId}`);
      }
      if (item.operatorAction === "quarantine_rewards_for_operator_review") {
        riskFlags.add(`replay_operator_quarantine:${item.sessionId}`);
      }
      const itemFlags = Array.isArray(item.flags) ? item.flags : [];
      const itemBlockers = Array.isArray(item.blockers) ? item.blockers : [];
      if (!Array.isArray(item.flags)) riskFlags.add(`replay_operator_item_flags_invalid:${item.sessionId}`);
      if (!Array.isArray(item.blockers)) riskFlags.add(`replay_operator_item_blockers_invalid:${item.sessionId}`);
      for (const flag of itemFlags) riskFlags.add(`replay_operator:${flag}`);
      for (const blocker of itemBlockers) riskFlags.add(`replay_operator_blocker:${blocker}`);
    }
  }

  if (settlementPackage.settlementInput.finalBalanceRoot === settlementPackage.finalBalanceRoot) {
    checks.add("final_balance_root_bound_to_contract_input");
  } else {
    blockers.add("final_balance_root_contract_mismatch");
  }
  const expectedSettlementPackageHash = computePhase21OnChainSettlementPackageHash(settlementPackage);
  if (!SHA256_PATTERN.test(settlementPackage.exports.settlementPackageHash)) {
    blockers.add("settlement_package_hash_invalid");
  } else if (settlementPackage.exports.settlementPackageHash !== expectedSettlementPackageHash) {
    blockers.add("settlement_package_hash_mismatch");
  } else {
    checks.add("settlement_package_hash_bound");
    checks.add("settlement_package_hash_verified");
  }

  const status: Phase21SettlementValidatorDecisionStatus =
    blockers.size > 0 ? "rejected" : riskFlags.size > 0 ? "quarantine_for_review" : "approved_for_broadcast";
  const broadcastAllowed = status === "approved_for_broadcast";
  const decisionBase = {
    chainId: settlementPackage.chainId,
    settlementRegistryAddress: settlementPackage.settlementRegistryAddress,
    sessionId: settlementPackage.settlementInput.sessionId,
    settlementPackageHash: settlementPackage.exports.settlementPackageHash,
    validatorAddress,
    status,
    checks: [...checks].sort(),
    blockers: [...blockers].sort(),
    warnings: [...warnings].sort(),
    riskFlags: [...riskFlags].sort(),
  };

  return {
    schemaVersion: "phase21.settlement_validator_decision.v1",
    authority: "non_canonical_settlement_validator_prebroadcast",
    canonicalAuthority: false,
    clientSettlementAllowed: false,
    broadcastAllowed,
    ...decisionBase,
    validatorAttestationHash: computePhase21SettlementValidatorDecisionHash(decisionBase),
  };
}

export function computePhase21SettlementValidatorDecisionHash(
  decision:
    | Pick<
        Phase21SettlementValidatorDecision,
        | "chainId"
        | "settlementRegistryAddress"
        | "sessionId"
        | "settlementPackageHash"
        | "validatorAddress"
        | "status"
        | "checks"
        | "blockers"
        | "warnings"
        | "riskFlags"
      >
    | Phase21SettlementValidatorDecision,
): string {
  return sha256Hash({
    chainId: decision.chainId,
    settlementRegistryAddress: decision.settlementRegistryAddress,
    sessionId: decision.sessionId,
    settlementPackageHash: decision.settlementPackageHash,
    validatorAddress: decision.validatorAddress,
    status: decision.status,
    checks: decision.checks,
    blockers: decision.blockers,
    warnings: decision.warnings,
    riskFlags: decision.riskFlags,
  });
}

export function isPhase21SettlementValidatorServiceCanonicalAuthority(): false {
  return false;
}

interface NormalizedPolicy {
  chainId: number;
  settlementRegistryAddress: string;
  approvedValidators: Set<string>;
  blockedAccounts: Set<string>;
  blockedAssetIds: Set<string>;
  maxBalanceDeltaCount?: number;
  maxPositiveDeltaByAsset: Map<string, bigint>;
  maxNegativeDeltaAbsByAsset: Map<string, bigint>;
  maxFinalBalanceByAsset: Map<string, bigint>;
  requireIndexedSessionUniqueness: boolean;
  requireRiskPolicyDecision: boolean;
}

function normalizePolicy(policy: Phase21SettlementValidatorPolicy): NormalizedPolicy {
  return {
    chainId: policy.chainId,
    settlementRegistryAddress: policy.settlementRegistryAddress.toLowerCase(),
    approvedValidators: new Set(policy.approvedValidators.map((address) => address.toLowerCase())),
    blockedAccounts: new Set((policy.blockedAccounts ?? []).map((address) => address.toLowerCase())),
    blockedAssetIds: new Set((policy.blockedAssetIds ?? []).map((assetId) => assetId.toLowerCase())),
    maxBalanceDeltaCount: policy.maxBalanceDeltaCount,
    maxPositiveDeltaByAsset: normalizeAssetCaps(policy.maxPositiveDeltaByAsset),
    maxNegativeDeltaAbsByAsset: normalizeAssetCaps(policy.maxNegativeDeltaAbsByAsset),
    maxFinalBalanceByAsset: normalizeAssetCaps(policy.maxFinalBalanceByAsset),
    requireIndexedSessionUniqueness: policy.requireIndexedSessionUniqueness ?? true,
    requireRiskPolicyDecision: policy.requireRiskPolicyDecision ?? false,
  };
}

function normalizeAssetCaps(caps?: Readonly<Record<string, bigint | number | string>>): Map<string, bigint> {
  return new Map(
    Object.entries(caps ?? {}).map(([assetId, cap]) => [assetId.toLowerCase(), parsePolicyBigInt(cap, "policy_cap_invalid")]),
  );
}

function parsePolicyBigInt(value: bigint | number | string, blocker: string, blockers?: Set<string>): bigint {
  try {
    if (typeof value === "bigint") return value;
    if (typeof value === "number") {
      if (!Number.isSafeInteger(value)) throw new Error("unsafe integer");
      return BigInt(value);
    }
    if (!/^-?\d+$/.test(value)) throw new Error("invalid integer string");
    return BigInt(value);
  } catch {
    blockers?.add(blocker);
    return 0n;
  }
}

function sha256Hash(value: unknown): string {
  return `sha256:${createHash("sha256").update(stableJson(value)).digest("hex")}`;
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
