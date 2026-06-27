import { createHash } from "node:crypto";

export type Phase21WorldSettlementAction =
  | "land_claim"
  | "home_base_update"
  | "locker_storage_update"
  | "shop_purchase"
  | "crafting_update"
  | "vehicle_title_update"
  | "nft_title_update";

export type Phase21WorldSettlementTarget =
  | "land_deed_title_review"
  | "home_base_permission_review"
  | "locker_vault_storage_review"
  | "shop_inventory_purchase_review"
  | "crafting_upgrade_economy_review"
  | "vehicle_mount_ship_title_review"
  | "ownership_title_registry_review";

export type Phase21WorldContentKind =
  | "LandParcel"
  | "Structure"
  | "Locker"
  | "Shop"
  | "CraftingStation"
  | "Vehicle"
  | "Mount"
  | "Ship";

export type Phase21WorldTitleKind =
  | "LandDeed"
  | "HomeBase"
  | "VehicleTitle"
  | "MountTitle"
  | "ShipTitle"
  | "ShopLicense"
  | "LockerVault";

export interface Phase21WorldSettlementIntent {
  action: Phase21WorldSettlementAction;
  actorId: string;
  zoneId: string;
  contentKind: Phase21WorldContentKind;
  titleKind?: Phase21WorldTitleKind;
  canonRecordId: string;
  manifestHash: string;
  rulesetHash: string;
  preStateHash: string;
  proposedStateHash: string;
  clientEvidenceHash: string;
  validationEvidenceHash?: string;
  economySensitive: boolean;
  ownershipSensitive: boolean;
  clientRequestedCanonicalSettlement: boolean;
}

export interface Phase21WorldSettlementHandoff {
  schemaVersion: "phase21.world_settlement_handoff.v1";
  authority: "non_canonical_world_settlement_handoff";
  canonicalAuthority: false;
  accepted: boolean;
  blockers: string[];
  checks: string[];
  action: Phase21WorldSettlementAction;
  settlementTargets: Phase21WorldSettlementTarget[];
  handoffHash: string;
}

const SHA256_PATTERN = /^sha256:[a-f0-9]{64}$/;

export function buildPhase21WorldSettlementHandoff(intent: Phase21WorldSettlementIntent): Phase21WorldSettlementHandoff {
  const blockers: string[] = [];
  const checks: string[] = ["world_settlement_handoff_non_canonical"];

  if (!intent.actorId) blockers.push("actor_id_missing");
  if (!intent.zoneId) blockers.push("zone_id_missing");
  for (const [field, value] of [
    ["manifest_hash", intent.manifestHash],
    ["ruleset_hash", intent.rulesetHash],
    ["pre_state_hash", intent.preStateHash],
    ["proposed_state_hash", intent.proposedStateHash],
    ["client_evidence_hash", intent.clientEvidenceHash],
  ] as const) {
    if (!isSha256(value)) blockers.push(`${field}_invalid`);
  }
  if (intent.validationEvidenceHash && !isSha256(intent.validationEvidenceHash)) {
    blockers.push("validation_evidence_hash_invalid");
  }
  if (intent.clientRequestedCanonicalSettlement) {
    blockers.push("client_canonical_settlement_request_rejected");
  }
  if ((intent.economySensitive || intent.ownershipSensitive) && !intent.validationEvidenceHash) {
    blockers.push("validator_evidence_required_for_sensitive_world_settlement");
  }

  const settlementTargets = settlementTargetsFor(intent);
  if (settlementTargets.length === 0) blockers.push("settlement_target_unmapped");
  if (settlementTargets.length > 0) checks.push("settlement_target_mapped");
  if (intent.validationEvidenceHash && isSha256(intent.validationEvidenceHash)) {
    checks.push("validator_evidence_hash_present", "validator_evidence_hash_verified");
  }
  if (intent.ownershipSensitive) checks.push("ownership_sensitive_requires_protocol_review");
  if (intent.economySensitive) checks.push("economy_sensitive_requires_validation");

  return {
    schemaVersion: "phase21.world_settlement_handoff.v1",
    authority: "non_canonical_world_settlement_handoff",
    canonicalAuthority: false,
    accepted: blockers.length === 0,
    blockers,
    checks,
    action: intent.action,
    settlementTargets,
    handoffHash: computePhase21WorldSettlementHandoffHash(intent, settlementTargets),
  };
}

export function isPhase21WorldSettlementHandoffCanonicalAuthority(): false {
  return false;
}

export function isPhase21WorldSettlementHash(value: string): boolean {
  return isSha256(value);
}

export function computePhase21WorldSettlementHandoffHash(
  intent: Phase21WorldSettlementIntent,
  settlementTargets = settlementTargetsFor(intent),
): string {
  return phase21WorldSettlementHash({
    action: intent.action,
    actorId: intent.actorId,
    zoneId: intent.zoneId,
    contentKind: intent.contentKind,
    titleKind: intent.titleKind,
    canonRecordId: intent.canonRecordId,
    manifestHash: intent.manifestHash,
    rulesetHash: intent.rulesetHash,
    preStateHash: intent.preStateHash,
    proposedStateHash: intent.proposedStateHash,
    clientEvidenceHash: intent.clientEvidenceHash,
    validationEvidenceHash: intent.validationEvidenceHash ?? null,
    settlementTargets,
  });
}

function settlementTargetsFor(intent: Phase21WorldSettlementIntent): Phase21WorldSettlementTarget[] {
  switch (intent.action) {
    case "land_claim":
      return intent.contentKind === "LandParcel" && intent.titleKind === "LandDeed" ? ["land_deed_title_review"] : [];
    case "home_base_update":
      return intent.contentKind === "Structure" && intent.titleKind === "HomeBase" ? ["home_base_permission_review"] : [];
    case "locker_storage_update":
      return intent.contentKind === "Locker" && intent.titleKind === "LockerVault" ? ["locker_vault_storage_review"] : [];
    case "shop_purchase":
      return intent.contentKind === "Shop" ? ["shop_inventory_purchase_review"] : [];
    case "crafting_update":
      return intent.contentKind === "CraftingStation" ? ["crafting_upgrade_economy_review"] : [];
    case "vehicle_title_update":
      return ["Vehicle", "Mount", "Ship"].includes(intent.contentKind) &&
        ["VehicleTitle", "MountTitle", "ShipTitle"].includes(intent.titleKind ?? "")
        ? ["vehicle_mount_ship_title_review"]
        : [];
    case "nft_title_update":
      return intent.titleKind ? ["ownership_title_registry_review"] : [];
  }
}

function isSha256(value: string): boolean {
  return SHA256_PATTERN.test(value);
}

function phase21WorldSettlementHash(value: unknown): string {
  return `sha256:${createHash("sha256").update(stableJson(value)).digest("hex")}`;
}

function stableJson(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(stableJson).join(",")}]`;
  if (value && typeof value === "object") {
    return `{${Object.entries(value as Record<string, unknown>)
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([key, entry]) => `${JSON.stringify(key)}:${stableJson(entry)}`)
      .join(",")}}`;
  }
  return JSON.stringify(value);
}
