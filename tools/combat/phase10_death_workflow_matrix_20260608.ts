import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

export const PHASE10_DEATH_WORKFLOW_MATRIX_PATH =
  "content/combat-fixtures/phase10_death_workflow_matrix_20260608.json";

const SHA256_PATTERN = /^sha256:[a-f0-9]{64}$/;

export const PHASE10_REQUIRED_DEATH_WORKFLOW_CASES = [
  "downed_revival_window_preview",
  "lootable_corpse_escrow_handoff",
  "ghost_guardian_timer_handoff",
  "hardcore_death_review_hold",
  "nonlethal_incapacitation_no_loot",
] as const;

export interface Phase10DeathWorkflowMatrix {
  schemaVersion: "phase10.death_workflow_matrix.v1";
  matrixId: string;
  authority: "LOCAL_DEATH_WORKFLOW_MATRIX_NOT_CANONICAL";
  canonicalAuthority: false;
  settlementAuthority: false;
  sourcePhases: string[];
  workflowPolicy: {
    requiresExplicitRiskConfirmation: boolean;
    requiresAntiCheatReplay: boolean;
    requiresValidatorReview: boolean;
    requiresSettlementBeforeOfficialLoot: boolean;
    requiresSettlementBeforeHardcoreFinality: boolean;
    clientCanApplyOfficialLoot: boolean;
    clientCanApplyHardcoreFinality: boolean;
    clientCanTransferOwnership: boolean;
    clientCanSettleDeath: boolean;
  };
  cases: Phase10DeathWorkflowCase[];
}

export interface Phase10DeathWorkflowCase {
  caseId: string;
  sessionType: string;
  hpAfterDamage: number;
  allowDowned: boolean;
  confirmDeath: boolean;
  riskConfirmations: string[];
  timers: {
    revivalWindowSeconds: number;
    corpseEscrowSeconds: number;
    ghostGuardianSeconds: number;
  };
  inventoryAtRisk: string[];
  expected: {
    deathState: "ALIVE" | "DOWNED" | "DEAD";
    workflow: string;
    officialLootAllowed: boolean;
    hardcoreFinalityAllowed: boolean;
    requiresSettlement: boolean;
  };
  settlementTargets: string[];
  reviewRequirements: string[];
  caseHash: string;
}

export function computePhase10DeathWorkflowCaseHash(item: Phase10DeathWorkflowCase): string {
  const { caseHash: _ignored, ...unsignedCase } = item;
  return stableHash(unsignedCase);
}

export interface Phase10DeathWorkflowMatrixReport {
  schemaVersion: "phase10.death_workflow_matrix_check.v1";
  authority: "non_canonical_phase10_death_workflow_validator";
  canonicalAuthority: false;
  settlementAuthority: false;
  status: "passed" | "blocked" | "failed";
  matrixPath?: string;
  matrixId?: string;
  caseCount: number;
  coveredCaseIds: string[];
  missingCaseIds: string[];
  duplicateCaseIds: string[];
  blockers: string[];
  warnings: string[];
  checks: string[];
  matrixHash?: string;
  reportHash: string;
}

export function parsePhase10DeathWorkflowMatrix(text: string): Phase10DeathWorkflowMatrix {
  const parsed = JSON.parse(text) as Phase10DeathWorkflowMatrix;
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("phase10_death_workflow_matrix_json_not_object");
  }
  return parsed;
}

export function evaluatePhase10DeathWorkflowMatrix(
  matrix: Phase10DeathWorkflowMatrix,
  matrixPath = PHASE10_DEATH_WORKFLOW_MATRIX_PATH,
): Phase10DeathWorkflowMatrixReport {
  const blockers: string[] = [];
  const warnings: string[] = [];
  const checks: string[] = [];
  const cases = Array.isArray(matrix.cases) ? matrix.cases : [];

  if (matrix.schemaVersion !== "phase10.death_workflow_matrix.v1") blockers.push("matrix_schema_invalid");
  else checks.push("matrix_schema_valid");
  if (matrix.authority !== "LOCAL_DEATH_WORKFLOW_MATRIX_NOT_CANONICAL") blockers.push("matrix_authority_invalid");
  else checks.push("matrix_authority_non_canonical");
  if (matrix.canonicalAuthority !== false) blockers.push("matrix_claims_canonical_authority");
  else checks.push("matrix_non_canonical");
  if (matrix.settlementAuthority !== false) blockers.push("matrix_claims_settlement_authority");
  else checks.push("matrix_non_settlement");
  for (const phase of ["10", "11", "15", "21"]) {
    if (!matrix.sourcePhases?.includes(phase)) blockers.push(`matrix_missing_source_phase:${phase}`);
  }

  const policy = matrix.workflowPolicy;
  if (policy?.requiresExplicitRiskConfirmation !== true) blockers.push("matrix_policy_missing_risk_confirmation");
  if (policy?.requiresAntiCheatReplay !== true) blockers.push("matrix_policy_missing_anti_cheat_replay");
  if (policy?.requiresValidatorReview !== true) blockers.push("matrix_policy_missing_validator_review");
  if (policy?.requiresSettlementBeforeOfficialLoot !== true) {
    blockers.push("matrix_policy_missing_loot_settlement_boundary");
  }
  if (policy?.requiresSettlementBeforeHardcoreFinality !== true) {
    blockers.push("matrix_policy_missing_hardcore_settlement_boundary");
  }
  if (policy?.clientCanApplyOfficialLoot !== false) blockers.push("matrix_policy_allows_client_loot");
  if (policy?.clientCanApplyHardcoreFinality !== false) blockers.push("matrix_policy_allows_hardcore_finality");
  if (policy?.clientCanTransferOwnership !== false) blockers.push("matrix_policy_allows_ownership_transfer");
  if (policy?.clientCanSettleDeath !== false) blockers.push("matrix_policy_allows_client_death_settlement");

  const coveredCaseIds = cases.map((item) => item.caseId).filter(Boolean).sort();
  const missingCaseIds = PHASE10_REQUIRED_DEATH_WORKFLOW_CASES.filter((caseId) => !coveredCaseIds.includes(caseId));
  if (missingCaseIds.length > 0) blockers.push("matrix_missing_required_death_workflow_cases");
  else checks.push("matrix_required_death_workflow_cases_present");

  const duplicateCaseIds = findDuplicates(cases.map((item) => item.caseId));
  if (duplicateCaseIds.length > 0) blockers.push("matrix_duplicate_case_ids");

  let stateOutputsVerified = cases.length > 0;
  let corpseGhostCovered = false;
  let hardcoreCovered = false;

  for (const item of cases) {
    const prefix = `case:${item.caseId || "missing_id"}`;
    if (!item.caseId?.trim()) blockers.push(`${prefix}:case_id_missing`);
    if (!item.sessionType?.trim()) blockers.push(`${prefix}:session_type_missing`);
    if (!Number.isInteger(item.hpAfterDamage)) blockers.push(`${prefix}:hp_after_damage_invalid`);
    if (!Array.isArray(item.riskConfirmations) || item.riskConfirmations.length === 0) {
      blockers.push(`${prefix}:risk_confirmation_missing`);
    }
    if (!Array.isArray(item.settlementTargets) || item.settlementTargets.length === 0) {
      blockers.push(`${prefix}:settlement_targets_missing`);
    }
    if (!SHA256_PATTERN.test(item.caseHash ?? "")) blockers.push(`${prefix}:case_hash_invalid`);
    else {
      const expectedCaseHash = computePhase10DeathWorkflowCaseHash(item);
      if (item.caseHash !== expectedCaseHash) blockers.push(`${prefix}:case_hash_mismatch`);
    }

    const computedState = computeDeathState(item);
    if (item.expected?.deathState !== computedState) {
      blockers.push(`${prefix}:death_state_mismatch`);
      stateOutputsVerified = false;
    }
    if (item.expected?.officialLootAllowed !== false) blockers.push(`${prefix}:official_loot_boundary_missing`);
    if (item.expected?.hardcoreFinalityAllowed !== false) blockers.push(`${prefix}:hardcore_finality_boundary_missing`);
    if (item.expected?.requiresSettlement !== true) blockers.push(`${prefix}:settlement_requirement_missing`);

    for (const requirement of [
      "anti_cheat_replay_required",
      "validator_death_review_required",
      "settlement_required_before_official_loot",
      "settlement_required_before_hardcore_finality",
    ]) {
      if (!item.reviewRequirements?.includes(requirement)) blockers.push(`${prefix}:${requirement}_missing`);
    }

    if (item.timers?.revivalWindowSeconds < 0 || item.timers?.corpseEscrowSeconds < 0 || item.timers?.ghostGuardianSeconds < 0) {
      blockers.push(`${prefix}:timer_negative`);
    }
    if (item.expected?.workflow?.includes("corpse") || item.expected?.workflow?.includes("ghost")) {
      corpseGhostCovered = true;
      if ((item.timers?.corpseEscrowSeconds ?? 0) <= 0) blockers.push(`${prefix}:corpse_escrow_timer_missing`);
    }
    if (item.sessionType === "hardcore_zone" || item.expected?.workflow?.includes("hardcore")) {
      hardcoreCovered = true;
      if (!item.riskConfirmations?.includes("hardcore_death")) blockers.push(`${prefix}:hardcore_confirmation_missing`);
    }
  }

  if (stateOutputsVerified) checks.push("matrix_death_state_outputs_verified");
  if (corpseGhostCovered) checks.push("matrix_corpse_ghost_workflow_covered");
  else blockers.push("matrix_corpse_ghost_workflow_missing");
  if (hardcoreCovered) checks.push("matrix_hardcore_review_hold_covered");
  else blockers.push("matrix_hardcore_review_hold_missing");
  if (cases.length > PHASE10_REQUIRED_DEATH_WORKFLOW_CASES.length) warnings.push("matrix_contains_extra_death_workflow_cases");

  return finalizePhase10DeathWorkflowMatrixReport({
    schemaVersion: "phase10.death_workflow_matrix_check.v1",
    authority: "non_canonical_phase10_death_workflow_validator",
    canonicalAuthority: false,
    settlementAuthority: false,
    status: blockers.length === 0 ? "passed" : "blocked",
    matrixPath,
    matrixId: matrix.matrixId,
    caseCount: cases.length,
    coveredCaseIds,
    missingCaseIds,
    duplicateCaseIds,
    blockers: Array.from(new Set(blockers)),
    warnings,
    checks,
    matrixHash: stableHash(matrix),
  });
}

export function computePhase10DeathWorkflowMatrixReportHash(
  report: Phase10DeathWorkflowMatrixReport | Omit<Phase10DeathWorkflowMatrixReport, "reportHash">,
): string {
  const payload = { ...report } as Partial<Phase10DeathWorkflowMatrixReport>;
  delete payload.reportHash;
  return stableHash(payload);
}

function finalizePhase10DeathWorkflowMatrixReport(
  report: Omit<Phase10DeathWorkflowMatrixReport, "reportHash">,
): Phase10DeathWorkflowMatrixReport {
  return {
    ...report,
    reportHash: computePhase10DeathWorkflowMatrixReportHash(report),
  };
}

export async function runPhase10DeathWorkflowMatrixCli(
  argv = process.argv.slice(2),
  io: {
    readText?: (path: string) => Promise<string>;
    writeText?: (path: string, text: string) => Promise<void>;
    stdout?: (text: string) => void;
    stderr?: (text: string) => void;
  } = {},
): Promise<Phase10DeathWorkflowMatrixReport> {
  const input = parseArgs(argv);
  const readText = io.readText ?? ((path) => readFile(path, "utf8"));
  const writeText = io.writeText ?? ((path, text) => writeFile(path, text, "utf8"));
  const stdout = io.stdout ?? ((text) => process.stdout.write(text));
  const stderr = io.stderr ?? ((text) => process.stderr.write(text));
  const matrixPath = input.matrixPath ?? PHASE10_DEATH_WORKFLOW_MATRIX_PATH;
  try {
    const matrix = parsePhase10DeathWorkflowMatrix(await readText(matrixPath));
    const report = evaluatePhase10DeathWorkflowMatrix(matrix, matrixPath);
    const rendered = JSON.stringify(report, null, input.pretty ? 2 : 0);
    if (input.outPath) await writeText(input.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    if (report.status !== "passed") {
      stderr(`Phase 10 death workflow matrix ${report.status}: ${report.blockers.join(", ")}\n`);
    }
    return report;
  } catch (error) {
    const report = finalizePhase10DeathWorkflowMatrixReport({
      schemaVersion: "phase10.death_workflow_matrix_check.v1",
      authority: "non_canonical_phase10_death_workflow_validator",
      canonicalAuthority: false,
      settlementAuthority: false,
      status: "failed",
      matrixPath,
      caseCount: 0,
      coveredCaseIds: [],
      missingCaseIds: [...PHASE10_REQUIRED_DEATH_WORKFLOW_CASES],
      duplicateCaseIds: [],
      blockers: [`phase10_death_workflow_matrix_failed:${messageFromError(error)}`],
      warnings: [],
      checks: [],
    });
    const rendered = JSON.stringify(report, null, input.pretty ? 2 : 0);
    if (input.outPath) await writeText(input.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    stderr(`Phase 10 death workflow matrix failed: ${messageFromError(error)}\n`);
    return report;
  }
}

function computeDeathState(item: Phase10DeathWorkflowCase): "ALIVE" | "DOWNED" | "DEAD" {
  if (item.hpAfterDamage > 0) return "ALIVE";
  const initial = item.allowDowned ? "DOWNED" : "DEAD";
  return item.confirmDeath && initial === "DOWNED" ? "DEAD" : initial;
}

function parseArgs(argv: string[]): { matrixPath?: string; outPath?: string; pretty: boolean } {
  const input: { matrixPath?: string; outPath?: string; pretty: boolean } = { pretty: false };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--matrix") input.matrixPath = requireValue(argv, ++index, arg);
    else if (arg === "--out") input.outPath = requireValue(argv, ++index, arg);
    else if (arg === "--pretty") input.pretty = true;
    else if (arg === "--help" || arg === "-h") {
      throw new Error("usage: npm run combat:death-workflow -- [--matrix matrix.json] [--out report.json] [--pretty]");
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
  return Array.from(duplicates).sort();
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
  runPhase10DeathWorkflowMatrixCli().then((report) => {
    process.exitCode = report.status === "passed" ? 0 : 2;
  });
}
