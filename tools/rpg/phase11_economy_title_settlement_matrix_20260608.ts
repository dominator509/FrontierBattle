import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import {
  buildPhase21WorldSettlementHandoff,
  computePhase21WorldSettlementHandoffHash,
  isPhase21WorldSettlementHash,
  type Phase21WorldContentKind,
  type Phase21WorldSettlementAction,
  type Phase21WorldSettlementTarget,
  type Phase21WorldTitleKind,
} from "../world/phase21_world_settlement_handoff_20260527";

export const PHASE11_ECONOMY_TITLE_SETTLEMENT_MATRIX_PATH =
  "content/rpg-fixtures/phase11_economy_title_settlement_matrix_20260608.json";

export const PHASE11_REQUIRED_ECONOMY_TITLE_CATEGORIES = [
  "marketplace_purchase",
  "shop_vendor_economy",
  "land_claim",
  "home_base",
  "vehicle_title",
  "mount_title",
  "ship_title",
  "locker_storage",
  "crafting_upgrade",
] as const;

const REQUIRED_SENSITIVE_REVIEWS = ["validator_evidence", "indexer_mirror"] as const;
const SHA256_PREFIXES = ["a", "b", "c", "d", "e", "f"] as const;
const BYTES32_PATTERN = /^0x[a-f0-9]{64}$/;

export interface Phase11EconomyTitleSettlementMatrix {
  schemaVersion: "phase11.economy_title_settlement_matrix.v1";
  matrixId: string;
  authority: "LOCAL_ECONOMY_TITLE_SETTLEMENT_MATRIX_NOT_CANONICAL";
  canonicalAuthority: false;
  settlementAuthority: false;
  sourcePhase: "11";
  validationPolicy: {
    requiresValidatorEvidenceForSensitiveActions: boolean;
    requiresOnChainSettlementForOfficialState: boolean;
    requiresTitleRegistryReviewForOwnership: boolean;
    requiresEconomyReviewForBalanceChanges: boolean;
    clientCanSettleEconomy: boolean;
    clientCanTransferOwnership: boolean;
    clientCanMintMarketplaceAssets: boolean;
    clientCanApplyCraftingOutcome: boolean;
  };
  requiredCategories: string[];
  cases: Phase11EconomyTitleSettlementCase[];
}

export interface Phase11EconomyTitleSettlementCase {
  caseId: string;
  category: string;
  action: Phase21WorldSettlementAction;
  contentKind: Phase21WorldContentKind;
  canonRecordId: string;
  titleKind?: Phase21WorldTitleKind;
  economySensitive: boolean;
  ownershipSensitive: boolean;
  expectedSettlementTargets: Phase21WorldSettlementTarget[];
  requiredReviews: string[];
  balanceDeltaPreview: {
    assetId: string;
    amount: string;
  };
  clientRequestedCanonicalSettlement: boolean;
}

export interface Phase11EconomyTitleSettlementCaseReport {
  caseId: string;
  category: string;
  accepted: boolean;
  settlementTargets: Phase21WorldSettlementTarget[];
  handoffHash: string;
  blockers: string[];
  checks: string[];
}

export interface Phase11EconomyTitleSettlementMatrixReport {
  schemaVersion: "phase11.economy_title_settlement_matrix_check.v1";
  authority: "non_canonical_phase11_economy_title_settlement_validator";
  canonicalAuthority: false;
  settlementAuthority: false;
  status: "passed" | "blocked" | "failed";
  matrixPath?: string;
  matrixId?: string;
  caseCount: number;
  coveredCategories: string[];
  missingCategories: string[];
  caseReports: Phase11EconomyTitleSettlementCaseReport[];
  blockers: string[];
  warnings: string[];
  checks: string[];
  matrixHash?: string;
  reportHash: string;
}

export function parsePhase11EconomyTitleSettlementMatrix(text: string): Phase11EconomyTitleSettlementMatrix {
  const parsed = JSON.parse(text) as Phase11EconomyTitleSettlementMatrix;
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("phase11_economy_title_settlement_matrix_json_not_object");
  }
  return parsed;
}

export function evaluatePhase11EconomyTitleSettlementMatrix(
  matrix: Phase11EconomyTitleSettlementMatrix,
  matrixPath = PHASE11_ECONOMY_TITLE_SETTLEMENT_MATRIX_PATH,
): Phase11EconomyTitleSettlementMatrixReport {
  const blockers: string[] = [];
  const checks: string[] = [];
  const warnings = [
    "economy_title_matrix_is_local_review_evidence_not_marketplace_or_ownership_finality",
    "official_economy_and_title_changes_require_validator_indexer_and_on_chain_settlement",
  ];
  const cases = Array.isArray(matrix.cases) ? matrix.cases : [];

  if (matrix.schemaVersion !== "phase11.economy_title_settlement_matrix.v1") blockers.push("matrix_schema_invalid");
  else checks.push("economy_title_matrix_schema_valid");
  if (matrix.authority !== "LOCAL_ECONOMY_TITLE_SETTLEMENT_MATRIX_NOT_CANONICAL") blockers.push("matrix_authority_invalid");
  else checks.push("economy_title_matrix_not_canonical");
  if (matrix.canonicalAuthority !== false) blockers.push("matrix_claims_canonical_authority");
  else checks.push("economy_title_matrix_no_canon_authority");
  if (matrix.settlementAuthority !== false) blockers.push("matrix_claims_settlement_authority");
  else checks.push("economy_title_matrix_no_settlement_authority");
  if (matrix.sourcePhase !== "11") blockers.push("matrix_source_phase_invalid");

  const policy = matrix.validationPolicy;
  if (policy?.requiresValidatorEvidenceForSensitiveActions !== true) blockers.push("policy_missing_validator_evidence_requirement");
  if (policy?.requiresOnChainSettlementForOfficialState !== true) blockers.push("policy_missing_on_chain_settlement_boundary");
  if (policy?.requiresTitleRegistryReviewForOwnership !== true) blockers.push("policy_missing_title_registry_review");
  if (policy?.requiresEconomyReviewForBalanceChanges !== true) blockers.push("policy_missing_economy_review");
  if (policy?.clientCanSettleEconomy !== false) blockers.push("policy_allows_client_economy_settlement");
  if (policy?.clientCanTransferOwnership !== false) blockers.push("policy_allows_client_ownership_transfer");
  if (policy?.clientCanMintMarketplaceAssets !== false) blockers.push("policy_allows_client_marketplace_mint");
  if (policy?.clientCanApplyCraftingOutcome !== false) blockers.push("policy_allows_client_crafting_outcome");

  const declaredCategories = Array.isArray(matrix.requiredCategories) ? matrix.requiredCategories : [];
  for (const category of PHASE11_REQUIRED_ECONOMY_TITLE_CATEGORIES) {
    if (!declaredCategories.includes(category)) blockers.push(`required_category_not_declared:${category}`);
  }
  const coveredCategories = Array.from(new Set(cases.map((item) => item.category))).sort();
  const missingCategories = PHASE11_REQUIRED_ECONOMY_TITLE_CATEGORIES.filter((category) => !coveredCategories.includes(category));
  if (missingCategories.length > 0) blockers.push("matrix_missing_required_economy_title_categories");
  else checks.push("economy_title_required_categories_covered");

  const duplicateCaseIds = findDuplicates(cases.map((item) => item.caseId));
  for (const duplicate of duplicateCaseIds) blockers.push(`duplicate_case_id:${duplicate}`);

  const caseReports = cases.map((item, index) => evaluateCase(item, index, blockers));
  if (caseReports.every((report) => report.accepted)) checks.push("all_economy_title_handoffs_review_ready");
  if (caseReports.some((report) => report.settlementTargets.includes("crafting_upgrade_economy_review"))) {
    checks.push("crafting_upgrade_economy_review_covered");
  }
  if (caseReports.some((report) => report.settlementTargets.includes("shop_inventory_purchase_review"))) {
    checks.push("marketplace_and_shop_review_covered");
  }
  if (caseReports.some((report) => report.settlementTargets.includes("land_deed_title_review"))) {
    checks.push("land_claim_title_review_covered");
  }
  if (caseReports.length > 0 && caseReports.every((report) => report.checks.includes("phase21_world_settlement_handoff_hash_verified"))) {
    checks.push("economy_title_handoff_hashes_verified");
  }

  const uniqueBlockers = [...new Set([...blockers, ...caseReports.flatMap((report) => report.blockers)])];
  return finalizePhase11EconomyTitleSettlementMatrixReport({
    schemaVersion: "phase11.economy_title_settlement_matrix_check.v1",
    authority: "non_canonical_phase11_economy_title_settlement_validator",
    canonicalAuthority: false,
    settlementAuthority: false,
    status: uniqueBlockers.length === 0 ? "passed" : "blocked",
    matrixPath,
    matrixId: matrix.matrixId,
    caseCount: cases.length,
    coveredCategories,
    missingCategories,
    caseReports,
    blockers: uniqueBlockers.sort(),
    warnings,
    checks: [...new Set(checks)].sort(),
    matrixHash: stableHash({ matrixId: matrix.matrixId, cases: caseReports, warnings }),
  });
}

export function computePhase11EconomyTitleSettlementMatrixReportHash(
  report:
    | Phase11EconomyTitleSettlementMatrixReport
    | Omit<Phase11EconomyTitleSettlementMatrixReport, "reportHash">,
): string {
  const payload = { ...report } as Partial<Phase11EconomyTitleSettlementMatrixReport>;
  delete payload.reportHash;
  return stableHash(payload);
}

function finalizePhase11EconomyTitleSettlementMatrixReport(
  report: Omit<Phase11EconomyTitleSettlementMatrixReport, "reportHash">,
): Phase11EconomyTitleSettlementMatrixReport {
  return {
    ...report,
    reportHash: computePhase11EconomyTitleSettlementMatrixReportHash(report),
  };
}

export async function runPhase11EconomyTitleSettlementMatrixCli(
  argv = process.argv.slice(2),
  io: {
    readText?: (path: string) => Promise<string>;
    writeText?: (path: string, text: string) => Promise<void>;
    stdout?: (text: string) => void;
    stderr?: (text: string) => void;
  } = {},
): Promise<Phase11EconomyTitleSettlementMatrixReport> {
  const input = parseArgs(argv);
  const matrixPath = input.matrixPath ?? PHASE11_ECONOMY_TITLE_SETTLEMENT_MATRIX_PATH;
  const readText = io.readText ?? ((path) => readFile(path, "utf8"));
  const writeText = io.writeText ?? ((path, text) => writeFile(path, text, "utf8"));
  const stdout = io.stdout ?? ((text) => process.stdout.write(text));
  const stderr = io.stderr ?? ((text) => process.stderr.write(text));
  try {
    const report = evaluatePhase11EconomyTitleSettlementMatrix(parsePhase11EconomyTitleSettlementMatrix(await readText(matrixPath)), matrixPath);
    const rendered = JSON.stringify(report, null, input.pretty ? 2 : 0);
    if (input.outPath) await writeText(input.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    if (report.status !== "passed") stderr(`Phase 11 economy title settlement ${report.status}: ${report.blockers.join(", ")}\n`);
    return report;
  } catch (error) {
    const report = finalizePhase11EconomyTitleSettlementMatrixReport({
      schemaVersion: "phase11.economy_title_settlement_matrix_check.v1",
      authority: "non_canonical_phase11_economy_title_settlement_validator",
      canonicalAuthority: false,
      settlementAuthority: false,
      status: "failed",
      matrixPath,
      caseCount: 0,
      coveredCategories: [],
      missingCategories: [...PHASE11_REQUIRED_ECONOMY_TITLE_CATEGORIES],
      caseReports: [],
      blockers: [`phase11_economy_title_settlement_matrix_failed:${messageFromError(error)}`],
      warnings: [],
      checks: [],
    });
    const rendered = JSON.stringify(report, null, input.pretty ? 2 : 0);
    if (input.outPath) await writeText(input.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    stderr(`Phase 11 economy title settlement failed: ${messageFromError(error)}\n`);
    return report;
  }
}

function evaluateCase(
  item: Phase11EconomyTitleSettlementCase,
  index: number,
  matrixBlockers: string[],
): Phase11EconomyTitleSettlementCaseReport {
  const blockers: string[] = [];
  const prefix = `economy_title_case:${item.caseId || `case_${index}`}`;
  if (!item.caseId?.trim()) blockers.push(`${prefix}:case_id_missing`);
  if (!PHASE11_REQUIRED_ECONOMY_TITLE_CATEGORIES.includes(item.category as (typeof PHASE11_REQUIRED_ECONOMY_TITLE_CATEGORIES)[number])) {
    blockers.push(`${prefix}:category_unknown`);
  }
  for (const review of REQUIRED_SENSITIVE_REVIEWS) {
    if (!item.requiredReviews?.includes(review)) blockers.push(`${prefix}:required_review_missing:${review}`);
  }
  if (item.ownershipSensitive && !item.requiredReviews?.includes("title_registry_review")) {
    blockers.push(`${prefix}:title_registry_review_missing`);
  }
  if ((item.economySensitive || item.balanceDeltaPreview?.amount !== "0") && !item.requiredReviews?.includes("settlement_registry_record")) {
    blockers.push(`${prefix}:settlement_registry_record_missing`);
  }
  if (!BYTES32_PATTERN.test(item.balanceDeltaPreview?.assetId ?? "")) blockers.push(`${prefix}:asset_id_invalid`);
  if (!/^-?\d+$/.test(item.balanceDeltaPreview?.amount ?? "")) blockers.push(`${prefix}:balance_delta_amount_invalid`);
  if (item.clientRequestedCanonicalSettlement) blockers.push(`${prefix}:client_requested_canonical_settlement`);

  const handoffIntent = {
    action: item.action,
    actorId: "phase11-economy-review-actor",
    zoneId: "phase11-economy-review-zone",
    contentKind: item.contentKind,
    titleKind: item.titleKind,
    canonRecordId: item.canonRecordId,
    manifestHash: sha256Fixture(SHA256_PREFIXES[0]),
    rulesetHash: sha256Fixture(SHA256_PREFIXES[1]),
    preStateHash: sha256Fixture(SHA256_PREFIXES[2]),
    proposedStateHash: sha256Fixture(SHA256_PREFIXES[3]),
    clientEvidenceHash: sha256Fixture(SHA256_PREFIXES[4]),
    validationEvidenceHash: sha256Fixture(SHA256_PREFIXES[5]),
    economySensitive: item.economySensitive,
    ownershipSensitive: item.ownershipSensitive,
    clientRequestedCanonicalSettlement: item.clientRequestedCanonicalSettlement,
  };
  const handoff = buildPhase21WorldSettlementHandoff(handoffIntent);
  for (const expected of item.expectedSettlementTargets ?? []) {
    if (!handoff.settlementTargets.includes(expected)) blockers.push(`${prefix}:expected_settlement_target_missing:${expected}`);
  }
  for (const actual of handoff.settlementTargets) {
    if (!item.expectedSettlementTargets?.includes(actual)) blockers.push(`${prefix}:unexpected_settlement_target:${actual}`);
  }
  if (!handoff.accepted) blockers.push(`${prefix}:handoff_not_accepted`);
  if (handoff.canonicalAuthority !== false) blockers.push(`${prefix}:handoff_claims_canon_authority`);
  const checks = [...handoff.checks];
  if (!isPhase21WorldSettlementHash(handoff.handoffHash)) {
    blockers.push(`${prefix}:handoff_hash_invalid`);
  } else if (handoff.handoffHash !== computePhase21WorldSettlementHandoffHash(handoffIntent, handoff.settlementTargets)) {
    blockers.push(`${prefix}:handoff_hash_mismatch`);
  } else {
    checks.push("phase21_world_settlement_handoff_hash_verified");
  }
  matrixBlockers.push(...blockers);
  return {
    caseId: item.caseId,
    category: item.category,
    accepted: handoff.accepted && blockers.length === 0,
    settlementTargets: handoff.settlementTargets,
    handoffHash: handoff.handoffHash,
    blockers: [...new Set([...blockers, ...handoff.blockers])].sort(),
    checks: [...new Set(checks)].sort(),
  };
}

function parseArgs(argv: string[]): { matrixPath?: string; outPath?: string; pretty: boolean } {
  const input: { matrixPath?: string; outPath?: string; pretty: boolean } = { pretty: false };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--matrix") input.matrixPath = requireValue(argv, ++index, arg);
    else if (arg === "--out") input.outPath = requireValue(argv, ++index, arg);
    else if (arg === "--pretty") input.pretty = true;
    else if (arg === "--help" || arg === "-h") {
      throw new Error("usage: npm run rpg:economy-title-settlement -- [--matrix matrix.json] [--out report.json] [--pretty]");
    } else {
      throw new Error(`unknown_arg:${arg}`);
    }
  }
  return input;
}

function findDuplicates(values: string[]): string[] {
  const seen = new Set<string>();
  const duplicates = new Set<string>();
  for (const value of values) {
    if (seen.has(value)) duplicates.add(value);
    seen.add(value);
  }
  return [...duplicates].sort();
}

function sha256Fixture(char: string): string {
  return `sha256:${char.repeat(64)}`;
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
        .map(([key, nested]) => [key, stableJson(nested)]),
    );
  }
  return value;
}

function requireValue(argv: string[], index: number, flag: string): string {
  const value = argv[index];
  if (!value) throw new Error(`missing_value:${flag}`);
  return value;
}

function messageFromError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  runPhase11EconomyTitleSettlementMatrixCli().then((report) => {
    process.exitCode = report.status === "passed" ? 0 : 1;
  });
}
