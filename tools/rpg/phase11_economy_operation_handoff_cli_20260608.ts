import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import type {
  Phase11EconomyTitleSettlementCaseReport,
  Phase11EconomyTitleSettlementMatrixReport,
} from "./phase11_economy_title_settlement_matrix_20260608";

export interface Phase11EconomyOperationHandoffItem {
  caseId: string;
  category: string;
  settlementTargets: string[];
  sourceHandoffHash: string;
  operationKind: "marketplace_or_shop" | "crafting" | "title_or_storage" | "mixed_economy_title";
  requiredOperatorActions: string[];
  canonicalAuthority: false;
  settlementAuthority: false;
  productionServiceAuthority: false;
  operationHash: string;
}

export interface Phase11EconomyOperationHandoffReport {
  schemaVersion: "phase11.economy_operation_handoff.v1";
  authority: "non_canonical_phase11_economy_operation_handoff";
  canonicalAuthority: false;
  settlementAuthority: false;
  productionServiceAuthority: false;
  status: "ready_for_operator_review" | "blocked" | "failed";
  sourceReportPath?: string;
  sourceReportHash?: string;
  matrixId?: string;
  operationCount: number;
  marketplaceOrShopCount: number;
  craftingCount: number;
  titleOrStorageCount: number;
  mixedEconomyTitleCount: number;
  operations: Phase11EconomyOperationHandoffItem[];
  blockers: string[];
  warnings: string[];
  checks: string[];
  handoffHash?: string;
}

const HASH_PATTERN = /^sha256:[a-f0-9]{64}$/;

export function parsePhase11EconomyTitleSettlementReport(text: string): Phase11EconomyTitleSettlementMatrixReport {
  const parsed = JSON.parse(text) as Phase11EconomyTitleSettlementMatrixReport;
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("phase11_economy_title_settlement_report_json_not_object");
  }
  return parsed;
}

export function buildPhase11EconomyOperationHandoff(
  report: Phase11EconomyTitleSettlementMatrixReport,
  sourceReportPath?: string,
): Phase11EconomyOperationHandoffReport {
  const blockers: string[] = [];
  const checks: string[] = [];
  const warnings = [
    "economy_operation_handoff_is_local_review_not_production_marketplace_service",
    "official_economy_outcomes_require_validator_indexer_and_settlement_registry",
    "official_ownership_outcomes_require_title_registry_and_on_chain_confirmation",
    "production_marketplace_shop_crafting_services_remain_external",
  ];

  if (report.schemaVersion !== "phase11.economy_title_settlement_matrix_check.v1") blockers.push("source_report_schema_invalid");
  else checks.push("source_economy_title_report_schema_valid");
  if (report.authority !== "non_canonical_phase11_economy_title_settlement_validator") blockers.push("source_report_authority_invalid");
  else checks.push("source_economy_title_report_non_canonical");
  if (report.status !== "passed") blockers.push("source_report_not_passed");
  else checks.push("source_economy_title_report_passed");
  if (report.canonicalAuthority !== false) blockers.push("source_report_claims_canonical_authority");
  else checks.push("source_report_non_canonical");
  if (report.settlementAuthority !== false) blockers.push("source_report_claims_settlement_authority");
  else checks.push("source_report_non_settlement");
  if (!HASH_PATTERN.test(report.matrixHash ?? "")) blockers.push("source_report_matrix_hash_invalid");

  const sourceCases = Array.isArray(report.caseReports) ? report.caseReports : [];
  const operations = sourceCases.map((item) => buildOperation(item, blockers)).sort((left, right) => left.caseId.localeCompare(right.caseId));
  if (operations.length === 0) blockers.push("operation_handoff_items_missing");
  else checks.push("economy_operation_handoff_items_built");
  if (operations.some((item) => item.operationKind === "marketplace_or_shop")) checks.push("marketplace_shop_operations_packaged");
  if (operations.some((item) => item.operationKind === "crafting")) checks.push("crafting_operations_packaged");
  if (operations.some((item) => item.operationKind === "title_or_storage" || item.operationKind === "mixed_economy_title")) {
    checks.push("title_registry_operations_packaged");
  }
  if (operations.every((item) => item.canonicalAuthority === false && item.settlementAuthority === false)) {
    checks.push("economy_operation_handoff_non_canonical");
  }

  const base: Omit<Phase11EconomyOperationHandoffReport, "handoffHash"> = {
    schemaVersion: "phase11.economy_operation_handoff.v1",
    authority: "non_canonical_phase11_economy_operation_handoff",
    canonicalAuthority: false,
    settlementAuthority: false,
    productionServiceAuthority: false,
    status: blockers.length === 0 ? "ready_for_operator_review" : "blocked",
    sourceReportPath,
    sourceReportHash: stableHash(report),
    matrixId: report.matrixId,
    operationCount: operations.length,
    marketplaceOrShopCount: operations.filter((item) => item.operationKind === "marketplace_or_shop").length,
    craftingCount: operations.filter((item) => item.operationKind === "crafting").length,
    titleOrStorageCount: operations.filter((item) => item.operationKind === "title_or_storage").length,
    mixedEconomyTitleCount: operations.filter((item) => item.operationKind === "mixed_economy_title").length,
    operations,
    blockers: Array.from(new Set(blockers)).sort(),
    warnings,
    checks: Array.from(new Set(checks)).sort(),
  };
  return { ...base, handoffHash: stableHash(base) };
}

export async function runPhase11EconomyOperationHandoffCli(
  argv = process.argv.slice(2),
  io: {
    readText?: (path: string) => Promise<string>;
    writeText?: (path: string, text: string) => Promise<void>;
    stdout?: (text: string) => void;
    stderr?: (text: string) => void;
  } = {},
): Promise<Phase11EconomyOperationHandoffReport> {
  const input = parseArgs(argv);
  const readText = io.readText ?? ((path) => readFile(path, "utf8"));
  const writeText = io.writeText ?? ((path, text) => writeFile(path, text, "utf8"));
  const stdout = io.stdout ?? ((text) => process.stdout.write(text));
  const stderr = io.stderr ?? ((text) => process.stderr.write(text));

  try {
    const report = parsePhase11EconomyTitleSettlementReport(await readText(input.reportPath));
    const handoff = buildPhase11EconomyOperationHandoff(report, input.reportPath);
    const rendered = JSON.stringify(handoff, null, input.pretty ? 2 : 0);
    if (input.outPath) await writeText(input.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    if (handoff.status !== "ready_for_operator_review") {
      stderr(`Phase 11 economy operation handoff blocked: ${handoff.blockers.join(", ")}\n`);
    }
    return handoff;
  } catch (error) {
    const handoff: Phase11EconomyOperationHandoffReport = {
      schemaVersion: "phase11.economy_operation_handoff.v1",
      authority: "non_canonical_phase11_economy_operation_handoff",
      canonicalAuthority: false,
      settlementAuthority: false,
      productionServiceAuthority: false,
      status: "failed",
      sourceReportPath: input.reportPath,
      operationCount: 0,
      marketplaceOrShopCount: 0,
      craftingCount: 0,
      titleOrStorageCount: 0,
      mixedEconomyTitleCount: 0,
      operations: [],
      blockers: [`phase11_economy_operation_handoff_failed:${messageFromError(error)}`],
      warnings: ["economy_operation_handoff_is_local_review_not_production_marketplace_service"],
      checks: [],
    };
    const rendered = JSON.stringify(handoff, null, input.pretty ? 2 : 0);
    if (input.outPath) await writeText(input.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    stderr(`Phase 11 economy operation handoff failed: ${messageFromError(error)}\n`);
    return handoff;
  }
}

function buildOperation(item: Phase11EconomyTitleSettlementCaseReport, blockers: string[]): Phase11EconomyOperationHandoffItem {
  const prefix = `economy_operation:${item.caseId || "missing_id"}`;
  if (!item.caseId?.trim()) blockers.push(`${prefix}:case_id_missing`);
  if (!item.category?.trim()) blockers.push(`${prefix}:category_missing`);
  if (item.accepted !== true) blockers.push(`${prefix}:source_case_not_accepted`);
  if (!HASH_PATTERN.test(item.handoffHash ?? "")) blockers.push(`${prefix}:source_handoff_hash_invalid`);
  if (!Array.isArray(item.settlementTargets) || item.settlementTargets.length === 0) blockers.push(`${prefix}:settlement_targets_missing`);

  const operationKind = classifyOperation(item);
  const requiredOperatorActions = buildRequiredOperatorActions(item, operationKind);
  const operationWithoutHash = {
    caseId: item.caseId,
    category: item.category,
    settlementTargets: [...item.settlementTargets].sort(),
    sourceHandoffHash: item.handoffHash,
    operationKind,
    requiredOperatorActions,
    canonicalAuthority: false as const,
    settlementAuthority: false as const,
    productionServiceAuthority: false as const,
  };
  return {
    ...operationWithoutHash,
    operationHash: stableHash(operationWithoutHash),
  };
}

function classifyOperation(item: Phase11EconomyTitleSettlementCaseReport): Phase11EconomyOperationHandoffItem["operationKind"] {
  const targets = item.settlementTargets.join("|");
  const category = item.category;
  const titleLike = /title|land|home_base|locker/.test(targets) || ["land_claim", "home_base", "vehicle_title", "mount_title", "ship_title", "locker_storage"].includes(category);
  const economyLike =
    /shop|crafting|economy/.test(targets) ||
    ["marketplace_purchase", "shop_vendor_economy", "crafting_upgrade", "land_claim", "vehicle_title", "mount_title", "ship_title"].includes(category);
  if (category === "crafting_upgrade") return "crafting";
  if (titleLike && economyLike) return "mixed_economy_title";
  if (titleLike) return "title_or_storage";
  return "marketplace_or_shop";
}

function buildRequiredOperatorActions(
  item: Phase11EconomyTitleSettlementCaseReport,
  kind: Phase11EconomyOperationHandoffItem["operationKind"],
): string[] {
  const actions = new Set<string>(["validator_review_required", "indexer_mirror_required"]);
  if (kind === "marketplace_or_shop" || kind === "mixed_economy_title") actions.add("production_marketplace_or_shop_service_required");
  if (kind === "crafting") actions.add("production_crafting_service_required");
  if (kind === "title_or_storage" || kind === "mixed_economy_title") actions.add("title_registry_review_required");
  if (item.settlementTargets.some((target) => /shop|crafting|land|vehicle|title/.test(target))) {
    actions.add("settlement_registry_record_required");
  }
  actions.add("on_chain_confirmation_required_for_official_state");
  return Array.from(actions).sort();
}

function parseArgs(argv: string[]): { reportPath: string; outPath?: string; pretty: boolean } {
  const input: { reportPath?: string; outPath?: string; pretty: boolean } = { pretty: false };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--report") input.reportPath = requireValue(argv, ++index, arg);
    else if (arg === "--out") input.outPath = requireValue(argv, ++index, arg);
    else if (arg === "--pretty") input.pretty = true;
    else if (arg === "--help" || arg === "-h") {
      throw new Error(
        "usage: npm run rpg:economy-operation-handoff -- --report economy-title-report.json [--out handoff.json] [--pretty]",
      );
    } else {
      throw new Error(`unknown_arg:${arg}`);
    }
  }
  if (!input.reportPath) throw new Error("missing_required_arg:--report");
  return { reportPath: input.reportPath, outPath: input.outPath, pretty: input.pretty };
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
  if (!value || value.startsWith("--")) throw new Error(`missing_value:${flag}`);
  return value;
}

function messageFromError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  runPhase11EconomyOperationHandoffCli().then((report) => {
    process.exitCode = report.status === "ready_for_operator_review" ? 0 : 2;
  });
}
