import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

export const PHASE10_COMBAT_BALANCE_MATRIX_PATH =
  "content/combat-fixtures/phase10_combat_balance_matrix_20260607.json";

const SHA256_PATTERN = /^sha256:[a-f0-9]{64}$/;

export const PHASE10_REQUIRED_COMBAT_BALANCE_CASES = [
  "human_engineer_rifle_budget",
  "grey_psion_status_budget",
  "dwarf_guardian_armor_budget",
  "reptilian_raider_melee_budget",
  "android_tactician_nonlethal_budget",
] as const;

export interface Phase10CombatBalanceMatrix {
  schemaVersion: "phase10.combat_balance_matrix.v1";
  matrixId: string;
  authority: "LOCAL_COMBAT_BALANCE_MATRIX_NOT_CANONICAL";
  canonicalAuthority: false;
  settlementAuthority: false;
  sourcePhases: string[];
  formula: {
    formulaId: "phase10_rpg_stat_equipment_power_budget_v1";
    damage: string;
    mitigation: string;
    powerScore: string;
    requiresManifestDrivenInputs: boolean;
    clientCanApplyOfficialBalance: boolean;
  };
  validationPolicy: {
    requiresRpgStats: boolean;
    requiresEquipmentPower: boolean;
    requiresSpeciesTraits: boolean;
    requiresClassTraits: boolean;
    requiresPowerBudget: boolean;
    requiresDeterministicFormulaHash: boolean;
    requiresValidatorReviewForRewards: boolean;
    clientCanApplyOfficialRewards: boolean;
    clientCanApplyOfficialProgression: boolean;
    clientCanSettleCombat: boolean;
  };
  cases: Phase10CombatBalanceCase[];
}

export interface Phase10CombatBalanceCase {
  caseId: string;
  speciesId: string;
  classId: string;
  level: number;
  stats: {
    attack: number;
    defense: number;
  };
  equipment: {
    weaponId: string;
    weaponPower: number;
    armorId: string;
    armorPower: number;
  };
  speciesTraits: {
    traitIds: string[];
    speciesPower: number;
  };
  classTraits: {
    traitIds: string[];
    classPower: number;
  };
  powerBudget: {
    budgetId: string;
    maxPowerScore: number;
    maxDamagePreview: number;
  };
  expected: {
    damagePreview: number;
    mitigationPreview: number;
    powerScore: number;
    withinBudget: boolean;
    officialRewardsAllowed: boolean;
  };
  reviewRequirements: string[];
  caseHash: string;
}

export function computePhase10CombatBalanceCaseHash(item: Phase10CombatBalanceCase): string {
  const { caseHash: _ignored, ...unsignedCase } = item;
  return stableHash(unsignedCase);
}

export interface Phase10CombatBalanceMatrixReport {
  schemaVersion: "phase10.combat_balance_matrix_check.v1";
  authority: "non_canonical_phase10_combat_balance_validator";
  canonicalAuthority: false;
  settlementAuthority: false;
  status: "passed" | "blocked" | "failed";
  matrixPath?: string;
  matrixId?: string;
  caseCount: number;
  coveredCaseIds: string[];
  missingCaseIds: string[];
  duplicateCaseIds: string[];
  maxObservedPowerScore: number;
  maxObservedDamagePreview: number;
  blockers: string[];
  warnings: string[];
  checks: string[];
  matrixHash?: string;
  reportHash: string;
}

export function parsePhase10CombatBalanceMatrix(text: string): Phase10CombatBalanceMatrix {
  const parsed = JSON.parse(text) as Phase10CombatBalanceMatrix;
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("phase10_combat_balance_matrix_json_not_object");
  }
  return parsed;
}

export function evaluatePhase10CombatBalanceMatrix(
  matrix: Phase10CombatBalanceMatrix,
  matrixPath = PHASE10_COMBAT_BALANCE_MATRIX_PATH,
): Phase10CombatBalanceMatrixReport {
  const blockers: string[] = [];
  const warnings: string[] = [];
  const checks: string[] = [];
  const cases = Array.isArray(matrix.cases) ? matrix.cases : [];

  if (matrix.schemaVersion !== "phase10.combat_balance_matrix.v1") blockers.push("matrix_schema_invalid");
  else checks.push("matrix_schema_valid");
  if (matrix.authority !== "LOCAL_COMBAT_BALANCE_MATRIX_NOT_CANONICAL") blockers.push("matrix_authority_invalid");
  else checks.push("matrix_authority_non_canonical");
  if (matrix.canonicalAuthority !== false) blockers.push("matrix_claims_canonical_authority");
  else checks.push("matrix_non_canonical");
  if (matrix.settlementAuthority !== false) blockers.push("matrix_claims_settlement_authority");
  else checks.push("matrix_non_settlement");
  for (const phase of ["10", "11", "21"]) {
    if (!matrix.sourcePhases?.includes(phase)) blockers.push(`matrix_missing_source_phase:${phase}`);
  }

  if (matrix.formula?.formulaId !== "phase10_rpg_stat_equipment_power_budget_v1") {
    blockers.push("matrix_formula_id_invalid");
  }
  if (matrix.formula?.requiresManifestDrivenInputs !== true) blockers.push("matrix_manifest_formula_input_missing");
  if (matrix.formula?.clientCanApplyOfficialBalance !== false) blockers.push("matrix_formula_allows_client_balance");

  if (matrix.validationPolicy?.requiresRpgStats !== true) blockers.push("matrix_policy_missing_rpg_stats");
  if (matrix.validationPolicy?.requiresEquipmentPower !== true) blockers.push("matrix_policy_missing_equipment_power");
  if (matrix.validationPolicy?.requiresSpeciesTraits !== true) blockers.push("matrix_policy_missing_species_traits");
  if (matrix.validationPolicy?.requiresClassTraits !== true) blockers.push("matrix_policy_missing_class_traits");
  if (matrix.validationPolicy?.requiresPowerBudget !== true) blockers.push("matrix_policy_missing_power_budget");
  if (matrix.validationPolicy?.requiresDeterministicFormulaHash !== true) {
    blockers.push("matrix_policy_missing_deterministic_formula_hash");
  }
  if (matrix.validationPolicy?.requiresValidatorReviewForRewards !== true) {
    blockers.push("matrix_policy_missing_validator_reward_review");
  }
  if (matrix.validationPolicy?.clientCanApplyOfficialRewards !== false) {
    blockers.push("matrix_policy_allows_official_rewards");
  }
  if (matrix.validationPolicy?.clientCanApplyOfficialProgression !== false) {
    blockers.push("matrix_policy_allows_official_progression");
  }
  if (matrix.validationPolicy?.clientCanSettleCombat !== false) blockers.push("matrix_policy_allows_client_settlement");

  const coveredCaseIds = cases.map((item) => item.caseId).filter(Boolean).sort();
  const missingCaseIds = PHASE10_REQUIRED_COMBAT_BALANCE_CASES.filter((caseId) => !coveredCaseIds.includes(caseId));
  if (missingCaseIds.length > 0) blockers.push("matrix_missing_required_balance_cases");
  else checks.push("matrix_required_balance_cases_present");

  const duplicateCaseIds = findDuplicates(cases.map((item) => item.caseId));
  if (duplicateCaseIds.length > 0) blockers.push("matrix_duplicate_case_ids");

  let maxObservedPowerScore = 0;
  let maxObservedDamagePreview = 0;
  let formulaOutputsVerified = cases.length > 0;

  for (const item of cases) {
    const prefix = `case:${item.caseId || "missing_id"}`;
    if (!item.caseId?.trim()) blockers.push(`${prefix}:case_id_missing`);
    if (!item.speciesId?.trim()) blockers.push(`${prefix}:species_id_missing`);
    if (!item.classId?.trim()) blockers.push(`${prefix}:class_id_missing`);
    if (!Number.isInteger(item.level) || item.level <= 0) blockers.push(`${prefix}:level_invalid`);
    if (!isFiniteNumber(item.stats?.attack)) blockers.push(`${prefix}:attack_missing`);
    if (!isFiniteNumber(item.stats?.defense)) blockers.push(`${prefix}:defense_missing`);
    if (!item.equipment?.weaponId?.trim()) blockers.push(`${prefix}:weapon_id_missing`);
    if (!isFiniteNumber(item.equipment?.weaponPower)) blockers.push(`${prefix}:weapon_power_missing`);
    if (!item.equipment?.armorId?.trim()) blockers.push(`${prefix}:armor_id_missing`);
    if (!isFiniteNumber(item.equipment?.armorPower)) blockers.push(`${prefix}:armor_power_missing`);
    if (!Array.isArray(item.speciesTraits?.traitIds) || item.speciesTraits.traitIds.length === 0) {
      blockers.push(`${prefix}:species_traits_missing`);
    }
    if (!isFiniteNumber(item.speciesTraits?.speciesPower)) blockers.push(`${prefix}:species_power_missing`);
    if (!Array.isArray(item.classTraits?.traitIds) || item.classTraits.traitIds.length === 0) {
      blockers.push(`${prefix}:class_traits_missing`);
    }
    if (!isFiniteNumber(item.classTraits?.classPower)) blockers.push(`${prefix}:class_power_missing`);
    if (!item.powerBudget?.budgetId?.trim()) blockers.push(`${prefix}:power_budget_id_missing`);
    if (!isFiniteNumber(item.powerBudget?.maxPowerScore)) blockers.push(`${prefix}:max_power_score_missing`);
    if (!isFiniteNumber(item.powerBudget?.maxDamagePreview)) blockers.push(`${prefix}:max_damage_preview_missing`);
    if (!SHA256_PATTERN.test(item.caseHash ?? "")) blockers.push(`${prefix}:case_hash_invalid`);
    else {
      const expectedCaseHash = computePhase10CombatBalanceCaseHash(item);
      if (item.caseHash !== expectedCaseHash) blockers.push(`${prefix}:case_hash_mismatch`);
    }

    const computed = computeBalance(item);
    maxObservedPowerScore = Math.max(maxObservedPowerScore, computed.powerScore);
    maxObservedDamagePreview = Math.max(maxObservedDamagePreview, computed.damagePreview);

    if (item.expected?.damagePreview !== computed.damagePreview) {
      blockers.push(`${prefix}:damage_preview_mismatch`);
      formulaOutputsVerified = false;
    }
    if (item.expected?.mitigationPreview !== computed.mitigationPreview) {
      blockers.push(`${prefix}:mitigation_preview_mismatch`);
      formulaOutputsVerified = false;
    }
    if (item.expected?.powerScore !== computed.powerScore) {
      blockers.push(`${prefix}:power_score_mismatch`);
      formulaOutputsVerified = false;
    }
    if (item.expected?.withinBudget !== computed.withinBudget) {
      blockers.push(`${prefix}:budget_flag_mismatch`);
      formulaOutputsVerified = false;
    }
    if (!computed.withinBudget) blockers.push(`${prefix}:power_budget_exceeded`);
    if (computed.damagePreview > (item.powerBudget?.maxDamagePreview ?? -Infinity)) {
      blockers.push(`${prefix}:damage_budget_exceeded`);
    }
    if (item.expected?.officialRewardsAllowed !== false) blockers.push(`${prefix}:official_reward_boundary_missing`);
    if (!item.reviewRequirements?.includes("manifest_formula_inputs_required")) {
      blockers.push(`${prefix}:manifest_formula_input_missing`);
    }
    if (!item.reviewRequirements?.includes("anti_cheat_replay_required")) {
      blockers.push(`${prefix}:anti_cheat_replay_review_missing`);
    }
    if (!item.reviewRequirements?.includes("validator_review_for_rewards")) {
      blockers.push(`${prefix}:validator_reward_review_missing`);
    }
    if (!item.reviewRequirements?.includes("settlement_required_before_official_reward")) {
      blockers.push(`${prefix}:settlement_reward_boundary_missing`);
    }
  }

  if (formulaOutputsVerified) checks.push("matrix_combat_formula_outputs_verified");
  if (cases.length > PHASE10_REQUIRED_COMBAT_BALANCE_CASES.length) warnings.push("matrix_contains_extra_balance_cases");

  return finalizePhase10CombatBalanceMatrixReport({
    schemaVersion: "phase10.combat_balance_matrix_check.v1",
    authority: "non_canonical_phase10_combat_balance_validator",
    canonicalAuthority: false,
    settlementAuthority: false,
    status: blockers.length === 0 ? "passed" : "blocked",
    matrixPath,
    matrixId: matrix.matrixId,
    caseCount: cases.length,
    coveredCaseIds,
    missingCaseIds,
    duplicateCaseIds,
    maxObservedPowerScore,
    maxObservedDamagePreview,
    blockers: Array.from(new Set(blockers)),
    warnings,
    checks,
    matrixHash: stableHash(matrix),
  });
}

export function computePhase10CombatBalanceMatrixReportHash(
  report: Phase10CombatBalanceMatrixReport | Omit<Phase10CombatBalanceMatrixReport, "reportHash">,
): string {
  const payload = { ...report } as Partial<Phase10CombatBalanceMatrixReport>;
  delete payload.reportHash;
  return stableHash(payload);
}

function finalizePhase10CombatBalanceMatrixReport(
  report: Omit<Phase10CombatBalanceMatrixReport, "reportHash">,
): Phase10CombatBalanceMatrixReport {
  return {
    ...report,
    reportHash: computePhase10CombatBalanceMatrixReportHash(report),
  };
}

export async function runPhase10CombatBalanceMatrixCli(
  argv = process.argv.slice(2),
  io: {
    readText?: (path: string) => Promise<string>;
    writeText?: (path: string, text: string) => Promise<void>;
    stdout?: (text: string) => void;
    stderr?: (text: string) => void;
  } = {},
): Promise<Phase10CombatBalanceMatrixReport> {
  const input = parseArgs(argv);
  const readText = io.readText ?? ((path) => readFile(path, "utf8"));
  const writeText = io.writeText ?? ((path, text) => writeFile(path, text, "utf8"));
  const stdout = io.stdout ?? ((text) => process.stdout.write(text));
  const stderr = io.stderr ?? ((text) => process.stderr.write(text));
  const matrixPath = input.matrixPath ?? PHASE10_COMBAT_BALANCE_MATRIX_PATH;
  try {
    const matrix = parsePhase10CombatBalanceMatrix(await readText(matrixPath));
    const report = evaluatePhase10CombatBalanceMatrix(matrix, matrixPath);
    const rendered = JSON.stringify(report, null, input.pretty ? 2 : 0);
    if (input.outPath) await writeText(input.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    if (report.status !== "passed") {
      stderr(`Phase 10 combat balance matrix ${report.status}: ${report.blockers.join(", ")}\n`);
    }
    return report;
  } catch (error) {
    const report = finalizePhase10CombatBalanceMatrixReport({
      schemaVersion: "phase10.combat_balance_matrix_check.v1",
      authority: "non_canonical_phase10_combat_balance_validator",
      canonicalAuthority: false,
      settlementAuthority: false,
      status: "failed",
      matrixPath,
      caseCount: 0,
      coveredCaseIds: [],
      missingCaseIds: [...PHASE10_REQUIRED_COMBAT_BALANCE_CASES],
      duplicateCaseIds: [],
      maxObservedPowerScore: 0,
      maxObservedDamagePreview: 0,
      blockers: [`phase10_combat_balance_matrix_failed:${messageFromError(error)}`],
      warnings: [],
      checks: [],
    });
    const rendered = JSON.stringify(report, null, input.pretty ? 2 : 0);
    if (input.outPath) await writeText(input.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    stderr(`Phase 10 combat balance matrix failed: ${messageFromError(error)}\n`);
    return report;
  }
}

function computeBalance(item: Phase10CombatBalanceCase): {
  damagePreview: number;
  mitigationPreview: number;
  powerScore: number;
  withinBudget: boolean;
} {
  const attack = item.stats?.attack ?? 0;
  const defense = item.stats?.defense ?? 0;
  const weaponPower = item.equipment?.weaponPower ?? 0;
  const armorPower = item.equipment?.armorPower ?? 0;
  const classPower = item.classTraits?.classPower ?? 0;
  const speciesPower = item.speciesTraits?.speciesPower ?? 0;
  const damagePreview = Math.max(1, attack + weaponPower + classPower + speciesPower - defense - armorPower);
  const mitigationPreview = defense + armorPower;
  const powerScore = attack + defense + weaponPower + armorPower + classPower + speciesPower;
  return {
    damagePreview,
    mitigationPreview,
    powerScore,
    withinBudget: powerScore <= (item.powerBudget?.maxPowerScore ?? -Infinity),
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
      throw new Error("usage: npm run combat:balance-matrix -- [--matrix matrix.json] [--out report.json] [--pretty]");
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

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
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
  runPhase10CombatBalanceMatrixCli().then((report) => {
    process.exitCode = report.status === "passed" ? 0 : 2;
  });
}
