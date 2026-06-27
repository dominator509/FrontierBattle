import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

export const PHASE11_PROGRESSION_EDGE_MATRIX_PATH =
  "content/rpg-fixtures/phase11_progression_edge_matrix_20260606.json";

const SHA256_PATTERN = /^sha256:[a-f0-9]{64}$/;
const REQUIRED_XP_EDGE_CASES = [
  "negative_total_clamps_to_level_one",
  "below_threshold_stays_level_one",
  "exact_level_two_threshold",
  "multi_level_gain_is_bounded_candidate",
  "negative_delta_never_underflows",
  "max_level_cap_holds",
] as const;
const REQUIRED_BUILD_CASES = [
  "human_engineer_systems_allowed",
  "species_mismatch_blocked",
  "skill_tree_not_allowed_blocked",
  "species_equipment_tag_restricted",
] as const;

export interface Phase11ProgressionEdgeMatrix {
  schemaVersion: "phase11.progression_edge_matrix.v1";
  matrixId: string;
  authority: "CLIENT_RPG_PROGRESSION_EDGE_FIXTURE_NOT_CANONICAL";
  canonicalAuthority: false;
  settlementAuthority: false;
  validationPolicy: {
    requiresXpMonotonicity: boolean;
    requiresNegativeXpClamp: boolean;
    requiresMaxLevelCap: boolean;
    requiresBuildLegalityCases: boolean;
    clientCanApplyOfficialProgression: boolean;
    clientCanApplyOfficialRewards: boolean;
    clientCanSettleCanon: boolean;
  };
  xpCurve: {
    maxScaffoldLevel: number;
    formula: "level * level * 100";
    authorityNote: string;
  };
  xpEdgeCases: Phase11XpEdgeCase[];
  buildLegalityCases: Phase11BuildLegalityCase[];
}

export interface Phase11XpEdgeCase {
  caseId: string;
  currentXp: number;
  delta: number;
  expectedBeforeLevel: number;
  expectedAfterXp: number;
  expectedAfterLevel: number;
  expectedLevelsGained: number;
  fixtureHash: string;
}

export interface Phase11BuildLegalityCase {
  caseId: string;
  character: { speciesId: string; classId: string; level: number };
  classDefinition: { classId: string; allowedSkillTrees: string[] };
  speciesDefinition: { speciesId: string; allowedEquipmentTags: string[] };
  equipmentRefs: string[];
  equipmentTags: string[];
  skillTrees: string[];
  expectedLegality: "allowed" | "blocked";
  expectedErrors?: string[];
  reviewRequirements: string[];
  fixtureHash: string;
}

export interface Phase11ProgressionEdgeCaseResult {
  caseId: string;
  beforeLevel: number;
  afterXp: number;
  afterLevel: number;
  levelsGained: number;
  passed: boolean;
  errors: string[];
}

export interface Phase11BuildLegalityCaseResult {
  caseId: string;
  legal: boolean;
  errors: string[];
  passed: boolean;
}

export interface Phase11ProgressionEdgeMatrixReport {
  schemaVersion: "phase11.progression_edge_matrix_check.v1";
  authority: "non_canonical_rpg_progression_edge_validator";
  canonicalAuthority: false;
  settlementAuthority: false;
  status: "passed" | "blocked" | "failed";
  matrixPath?: string;
  matrixId?: string;
  xpEdgeCaseCount: number;
  buildLegalityCaseCount: number;
  coveredXpEdgeCaseIds: string[];
  coveredBuildCaseIds: string[];
  missingXpEdgeCaseIds: string[];
  missingBuildCaseIds: string[];
  xpResults: Phase11ProgressionEdgeCaseResult[];
  buildResults: Phase11BuildLegalityCaseResult[];
  blockers: string[];
  warnings: string[];
  checks: string[];
  matrixHash?: string;
  reportHash: string;
}

export function parsePhase11ProgressionEdgeMatrix(text: string): Phase11ProgressionEdgeMatrix {
  const parsed = JSON.parse(text) as Phase11ProgressionEdgeMatrix;
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("progression_edge_matrix_json_not_object");
  }
  return parsed;
}

export function evaluatePhase11ProgressionEdgeMatrix(
  matrix: Phase11ProgressionEdgeMatrix,
  matrixPath = PHASE11_PROGRESSION_EDGE_MATRIX_PATH,
): Phase11ProgressionEdgeMatrixReport {
  const blockers: string[] = [];
  const warnings: string[] = ["rpg_progression_edge_matrix_is_local_fixture_only"];
  const checks: string[] = [];
  const xpEdgeCases = Array.isArray(matrix.xpEdgeCases) ? matrix.xpEdgeCases : [];
  const buildLegalityCases = Array.isArray(matrix.buildLegalityCases) ? matrix.buildLegalityCases : [];

  if (matrix.schemaVersion !== "phase11.progression_edge_matrix.v1") blockers.push("matrix_schema_invalid");
  else checks.push("matrix_schema_valid");
  if (matrix.authority !== "CLIENT_RPG_PROGRESSION_EDGE_FIXTURE_NOT_CANONICAL") blockers.push("matrix_authority_invalid");
  else checks.push("matrix_authority_non_canonical");
  if (matrix.canonicalAuthority !== false) blockers.push("matrix_claims_canonical_authority");
  else checks.push("matrix_non_canonical");
  if (matrix.settlementAuthority !== false) blockers.push("matrix_claims_settlement_authority");
  else checks.push("matrix_non_settlement");

  if (matrix.validationPolicy?.requiresXpMonotonicity !== true) blockers.push("policy_missing_xp_monotonicity");
  if (matrix.validationPolicy?.requiresNegativeXpClamp !== true) blockers.push("policy_missing_negative_xp_clamp");
  if (matrix.validationPolicy?.requiresMaxLevelCap !== true) blockers.push("policy_missing_max_level_cap");
  if (matrix.validationPolicy?.requiresBuildLegalityCases !== true) blockers.push("policy_missing_build_legality_cases");
  if (matrix.validationPolicy?.clientCanApplyOfficialProgression !== false) blockers.push("policy_allows_official_progression");
  if (matrix.validationPolicy?.clientCanApplyOfficialRewards !== false) blockers.push("policy_allows_official_rewards");
  if (matrix.validationPolicy?.clientCanSettleCanon !== false) blockers.push("policy_allows_client_settlement");

  if (matrix.xpCurve?.formula !== "level * level * 100") blockers.push("xp_formula_drift");
  if (!Number.isInteger(matrix.xpCurve?.maxScaffoldLevel) || matrix.xpCurve.maxScaffoldLevel < 1) {
    blockers.push("xp_max_level_invalid");
  }

  const coveredXpEdgeCaseIds = xpEdgeCases.map((item) => item.caseId);
  const coveredBuildCaseIds = buildLegalityCases.map((item) => item.caseId);
  const missingXpEdgeCaseIds = REQUIRED_XP_EDGE_CASES.filter((caseId) => !coveredXpEdgeCaseIds.includes(caseId));
  const missingBuildCaseIds = REQUIRED_BUILD_CASES.filter((caseId) => !coveredBuildCaseIds.includes(caseId));
  if (missingXpEdgeCaseIds.length > 0) blockers.push("matrix_missing_required_xp_edge_cases");
  else checks.push("matrix_required_xp_edge_cases_present");
  if (missingBuildCaseIds.length > 0) blockers.push("matrix_missing_required_build_legality_cases");
  else checks.push("matrix_required_build_legality_cases_present");

  const xpResults = xpEdgeCases.map((edgeCase) => evaluateXpEdgeCase(edgeCase, matrix.xpCurve?.maxScaffoldLevel ?? 20));
  const buildResults = buildLegalityCases.map(evaluateBuildLegalityCase);

  for (const edgeCase of xpEdgeCases) {
    const prefix = `xp_case:${edgeCase.caseId || "missing_id"}`;
    if (!edgeCase.caseId?.trim()) blockers.push(`${prefix}:case_id_missing`);
    if (!Number.isInteger(edgeCase.currentXp)) blockers.push(`${prefix}:current_xp_invalid`);
    if (!Number.isInteger(edgeCase.delta)) blockers.push(`${prefix}:delta_invalid`);
    if (!SHA256_PATTERN.test(edgeCase.fixtureHash ?? "")) blockers.push(`${prefix}:fixture_hash_invalid`);
    else if (edgeCase.fixtureHash !== computePhase11XpEdgeCaseFixtureHash(edgeCase)) {
      blockers.push(`${prefix}:fixture_hash_mismatch`);
    }
  }
  for (const result of xpResults) {
    if (!result.passed) blockers.push(`xp_case_failed:${result.caseId}:${result.errors.join("|")}`);
  }
  if (xpResults.every((result) => result.afterXp >= 0)) checks.push("xp_negative_values_clamped");
  if (xpResults.every((result) => result.afterLevel <= matrix.xpCurve.maxScaffoldLevel)) checks.push("xp_max_level_cap_enforced");
  if (xpResults.every((result) => result.levelsGained >= 0)) checks.push("xp_level_gain_non_negative");

  for (const buildCase of buildLegalityCases) {
    const prefix = `build_case:${buildCase.caseId || "missing_id"}`;
    if (!buildCase.caseId?.trim()) blockers.push(`${prefix}:case_id_missing`);
    if (!buildCase.character?.speciesId?.trim()) blockers.push(`${prefix}:character_species_missing`);
    if (!buildCase.character?.classId?.trim()) blockers.push(`${prefix}:character_class_missing`);
    if (!Number.isInteger(buildCase.character?.level) || buildCase.character.level < 1) blockers.push(`${prefix}:level_invalid`);
    if (!Array.isArray(buildCase.equipmentRefs) || buildCase.equipmentRefs.length === 0) blockers.push(`${prefix}:equipment_refs_missing`);
    if (!Array.isArray(buildCase.skillTrees) || buildCase.skillTrees.length === 0) blockers.push(`${prefix}:skill_trees_missing`);
    if (!buildCase.reviewRequirements?.includes("indexer_review_for_progression")) {
      blockers.push(`${prefix}:indexer_progression_review_missing`);
    }
    if (!buildCase.reviewRequirements?.includes("validator_review_for_rewards")) {
      blockers.push(`${prefix}:validator_reward_review_missing`);
    }
    if (!SHA256_PATTERN.test(buildCase.fixtureHash ?? "")) blockers.push(`${prefix}:fixture_hash_invalid`);
    else if (buildCase.fixtureHash !== computePhase11BuildLegalityCaseFixtureHash(buildCase)) {
      blockers.push(`${prefix}:fixture_hash_mismatch`);
    }
  }
  for (const result of buildResults) {
    if (!result.passed) blockers.push(`build_case_failed:${result.caseId}:${result.errors.join("|")}`);
  }
  if (buildResults.some((result) => result.legal)) checks.push("build_legality_allowed_case_present");
  if (buildResults.some((result) => !result.legal)) checks.push("build_legality_blocked_case_present");

  const uniqueBlockers = [...new Set(blockers)];
  return finalizePhase11ProgressionEdgeMatrixReport({
    schemaVersion: "phase11.progression_edge_matrix_check.v1",
    authority: "non_canonical_rpg_progression_edge_validator",
    canonicalAuthority: false,
    settlementAuthority: false,
    status: uniqueBlockers.length === 0 ? "passed" : "blocked",
    matrixPath,
    matrixId: matrix.matrixId,
    xpEdgeCaseCount: xpEdgeCases.length,
    buildLegalityCaseCount: buildLegalityCases.length,
    coveredXpEdgeCaseIds,
    coveredBuildCaseIds,
    missingXpEdgeCaseIds,
    missingBuildCaseIds,
    xpResults,
    buildResults,
    blockers: uniqueBlockers,
    warnings,
    checks: [...new Set(checks)],
    matrixHash: stableHash(matrix),
  });
}

export function computePhase11ProgressionEdgeMatrixReportHash(
  report:
    | Phase11ProgressionEdgeMatrixReport
    | Omit<Phase11ProgressionEdgeMatrixReport, "reportHash">,
): string {
  const payload = { ...report } as Partial<Phase11ProgressionEdgeMatrixReport>;
  delete payload.reportHash;
  return stableHash(payload);
}

function finalizePhase11ProgressionEdgeMatrixReport(
  report: Omit<Phase11ProgressionEdgeMatrixReport, "reportHash">,
): Phase11ProgressionEdgeMatrixReport {
  return {
    ...report,
    reportHash: computePhase11ProgressionEdgeMatrixReportHash(report),
  };
}

export async function runPhase11ProgressionEdgeMatrixCli(
  argv = process.argv.slice(2),
  io: {
    readText?: (path: string) => Promise<string>;
    writeText?: (path: string, text: string) => Promise<void>;
    stdout?: (text: string) => void;
    stderr?: (text: string) => void;
  } = {},
): Promise<Phase11ProgressionEdgeMatrixReport> {
  const options = parseArgs(argv);
  const matrixPath = options.matrixPath ?? PHASE11_PROGRESSION_EDGE_MATRIX_PATH;
  const readText = io.readText ?? ((path) => readFile(path, "utf8"));
  const writeText = io.writeText ?? ((path, text) => writeFile(path, text, "utf8"));
  const stdout = io.stdout ?? ((text) => process.stdout.write(text));
  const stderr = io.stderr ?? ((text) => process.stderr.write(text));
  try {
    const matrix = parsePhase11ProgressionEdgeMatrix(await readText(matrixPath));
    const report = evaluatePhase11ProgressionEdgeMatrix(matrix, matrixPath);
    const rendered = JSON.stringify(report, null, options.pretty ? 2 : 0);
    if (options.outPath) await writeText(options.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    if (report.status !== "passed") stderr(`Phase 11 progression edge matrix ${report.status}: ${report.blockers.join(", ")}\n`);
    return report;
  } catch (error) {
    const report = finalizePhase11ProgressionEdgeMatrixReport({
      schemaVersion: "phase11.progression_edge_matrix_check.v1",
      authority: "non_canonical_rpg_progression_edge_validator",
      canonicalAuthority: false,
      settlementAuthority: false,
      status: "failed",
      matrixPath,
      xpEdgeCaseCount: 0,
      buildLegalityCaseCount: 0,
      coveredXpEdgeCaseIds: [],
      coveredBuildCaseIds: [],
      missingXpEdgeCaseIds: [...REQUIRED_XP_EDGE_CASES],
      missingBuildCaseIds: [...REQUIRED_BUILD_CASES],
      xpResults: [],
      buildResults: [],
      blockers: [`progression_edge_matrix_failed:${messageFromError(error)}`],
      warnings: [],
      checks: [],
    });
    const rendered = JSON.stringify(report, null, options.pretty ? 2 : 0);
    if (options.outPath) await writeText(options.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    stderr(`Phase 11 progression edge matrix failed: ${messageFromError(error)}\n`);
    return report;
  }
}

function evaluateXpEdgeCase(edgeCase: Phase11XpEdgeCase, maxLevel: number): Phase11ProgressionEdgeCaseResult {
  const beforeLevel = levelForTotalXp(edgeCase.currentXp, maxLevel);
  const afterXp = Math.max(0, edgeCase.currentXp + edgeCase.delta);
  const afterLevel = levelForTotalXp(afterXp, maxLevel);
  const levelsGained = Math.max(0, afterLevel - beforeLevel);
  const errors: string[] = [];
  if (beforeLevel !== edgeCase.expectedBeforeLevel) errors.push(`before_level:${beforeLevel}`);
  if (afterXp !== edgeCase.expectedAfterXp) errors.push(`after_xp:${afterXp}`);
  if (afterLevel !== edgeCase.expectedAfterLevel) errors.push(`after_level:${afterLevel}`);
  if (levelsGained !== edgeCase.expectedLevelsGained) errors.push(`levels_gained:${levelsGained}`);
  return { caseId: edgeCase.caseId, beforeLevel, afterXp, afterLevel, levelsGained, passed: errors.length === 0, errors };
}

function evaluateBuildLegalityCase(buildCase: Phase11BuildLegalityCase): Phase11BuildLegalityCaseResult {
  const errors: string[] = [];
  if (buildCase.character.speciesId !== buildCase.speciesDefinition.speciesId) errors.push("species_definition_mismatch");
  if (buildCase.character.classId !== buildCase.classDefinition.classId) errors.push("class_definition_mismatch");
  for (const treeId of buildCase.skillTrees) {
    if (!buildCase.classDefinition.allowedSkillTrees.includes(treeId)) errors.push(`skill_tree_not_allowed:${treeId}`);
  }
  for (const tag of buildCase.equipmentTags) {
    if (!buildCase.speciesDefinition.allowedEquipmentTags.includes(tag)) errors.push(`equipment_tag_not_allowed:${tag}`);
  }
  const legal = errors.length === 0;
  const expectedErrors = buildCase.expectedErrors ?? [];
  const expectedErrorMissing = expectedErrors.filter((error) => !errors.includes(error));
  const unexpectedErrors = errors.filter((error) => !expectedErrors.includes(error));
  const expectedLegal = buildCase.expectedLegality === "allowed";
  const passed = legal === expectedLegal && expectedErrorMissing.length === 0 && unexpectedErrors.length === 0;
  return {
    caseId: buildCase.caseId,
    legal,
    errors: [...errors, ...expectedErrorMissing.map((error) => `expected_error_missing:${error}`), ...unexpectedErrors.map((error) => `unexpected_error:${error}`)],
    passed,
  };
}

function levelForTotalXp(totalXp: number, maxLevel: number): number {
  const safeXp = Math.max(0, totalXp);
  let level = 1;
  while (level < maxLevel && safeXp >= xpRequiredForLevel(level + 1, maxLevel)) level += 1;
  return level;
}

function xpRequiredForLevel(level: number, maxLevel: number): number {
  const safeLevel = Math.min(Math.max(level, 1), maxLevel);
  return safeLevel * safeLevel * 100;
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
      throw new Error("usage: npm run rpg:progression-edges -- --matrix <matrix.json> [--out report.json] [--pretty]");
    } else {
      throw new Error(`unknown_arg:${arg}`);
    }
  }
  return parsed;
}

export function computePhase11XpEdgeCaseFixtureHash(edgeCase: Phase11XpEdgeCase): string {
  const { fixtureHash: _fixtureHash, ...unsignedEdgeCase } = edgeCase;
  return stableHash(unsignedEdgeCase);
}

export function computePhase11BuildLegalityCaseFixtureHash(buildCase: Phase11BuildLegalityCase): string {
  const { fixtureHash: _fixtureHash, ...unsignedBuildCase } = buildCase;
  return stableHash(unsignedBuildCase);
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
  runPhase11ProgressionEdgeMatrixCli().then((report) => {
    process.exitCode = report.status === "passed" ? 0 : 2;
  });
}
