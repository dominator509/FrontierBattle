import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

export const PHASE10_ENCOUNTER_ARCHETYPE_MATRIX_PATH =
  "content/combat-fixtures/phase10_encounter_archetype_matrix_20260606.json";

const SHA256_PATTERN = /^sha256:[a-f0-9]{64}$/;

export const PHASE10_REQUIRED_ARCHETYPES = [
  "ranged",
  "melee",
  "blocked_terrain",
  "status_effects",
  "multi_objective",
  "retreat_failure",
  "nonlethal_resolution",
] as const;

export interface Phase10EncounterArchetypeMatrix {
  schemaVersion: "phase10.encounter_archetype_matrix.v1";
  matrixId: string;
  authority: "LOCAL_COMBAT_ARCHETYPE_FIXTURES_NOT_CANONICAL";
  canonicalAuthority: false;
  settlementAuthority: false;
  sourcePhase: "10";
  fixtureRef: string;
  validationPolicy: {
    requiresDeterministicHashes: boolean;
    requiresValidatorReviewForRewards: boolean;
    requiresAntiCheatReplay: boolean;
    clientCanApplyOfficialRewards: boolean;
    clientCanSettleCombat: boolean;
  };
  requiredArchetypes: string[];
  cases: Phase10EncounterArchetypeCase[];
}

export interface Phase10EncounterArchetypeCase {
  caseId: string;
  archetypes: string[];
  board: {
    width: number;
    height: number;
    blockedCells: string[];
  };
  actors: Array<{
    unitId: string;
    teamId: string;
    role: string;
    range: number;
  }>;
  commands: string[];
  expectedOutcome: string;
  objectiveTypes: string[];
  statusEffects: string[];
  failureMode: string;
  resolutionMode: string;
  reviewRequirements: string[];
  riskFlags: string[];
  caseHash: string;
}

export function computePhase10EncounterArchetypeCaseHash(item: Phase10EncounterArchetypeCase): string {
  const { caseHash: _ignored, ...unsignedCase } = item;
  return stableHash(unsignedCase);
}

export interface Phase10EncounterArchetypeMatrixReport {
  schemaVersion: "phase10.encounter_archetype_matrix_check.v1";
  authority: "non_canonical_phase10_encounter_archetype_validator";
  canonicalAuthority: false;
  settlementAuthority: false;
  status: "passed" | "blocked" | "failed";
  matrixPath?: string;
  matrixId?: string;
  fixtureRef?: string;
  caseCount: number;
  coveredArchetypes: string[];
  missingArchetypes: string[];
  duplicateCaseIds: string[];
  blockers: string[];
  warnings: string[];
  checks: string[];
  matrixHash?: string;
  reportHash: string;
}

export function parsePhase10EncounterArchetypeMatrix(text: string): Phase10EncounterArchetypeMatrix {
  const parsed = JSON.parse(text) as Phase10EncounterArchetypeMatrix;
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("phase10_encounter_archetype_matrix_json_not_object");
  }
  return parsed;
}

export function evaluatePhase10EncounterArchetypeMatrix(
  matrix: Phase10EncounterArchetypeMatrix,
  matrixPath = PHASE10_ENCOUNTER_ARCHETYPE_MATRIX_PATH,
): Phase10EncounterArchetypeMatrixReport {
  const blockers: string[] = [];
  const warnings: string[] = [];
  const checks: string[] = [];
  const cases = Array.isArray(matrix.cases) ? matrix.cases : [];

  if (matrix.schemaVersion !== "phase10.encounter_archetype_matrix.v1") blockers.push("matrix_schema_invalid");
  else checks.push("matrix_schema_valid");
  if (matrix.authority !== "LOCAL_COMBAT_ARCHETYPE_FIXTURES_NOT_CANONICAL") blockers.push("matrix_authority_invalid");
  else checks.push("matrix_authority_non_canonical");
  if (matrix.canonicalAuthority !== false) blockers.push("matrix_claims_canonical_authority");
  else checks.push("matrix_non_canonical");
  if (matrix.settlementAuthority !== false) blockers.push("matrix_claims_settlement_authority");
  else checks.push("matrix_non_settlement");
  if (matrix.sourcePhase !== "10") blockers.push("matrix_source_phase_invalid");
  else checks.push("matrix_source_phase_10");
  if (!matrix.fixtureRef?.trim()) blockers.push("matrix_fixture_ref_missing");

  if (matrix.validationPolicy?.requiresDeterministicHashes !== true) {
    blockers.push("matrix_policy_missing_deterministic_hashes");
  }
  if (matrix.validationPolicy?.requiresValidatorReviewForRewards !== true) {
    blockers.push("matrix_policy_missing_validator_reward_review");
  }
  if (matrix.validationPolicy?.requiresAntiCheatReplay !== true) blockers.push("matrix_policy_missing_anti_cheat_replay");
  if (matrix.validationPolicy?.clientCanApplyOfficialRewards !== false) {
    blockers.push("matrix_policy_allows_client_rewards");
  }
  if (matrix.validationPolicy?.clientCanSettleCombat !== false) blockers.push("matrix_policy_allows_client_settlement");

  const requiredSet = new Set(PHASE10_REQUIRED_ARCHETYPES);
  const declaredRequired = Array.isArray(matrix.requiredArchetypes) ? matrix.requiredArchetypes : [];
  const missingDeclaredArchetypes = PHASE10_REQUIRED_ARCHETYPES.filter((item) => !declaredRequired.includes(item));
  if (missingDeclaredArchetypes.length > 0) blockers.push("matrix_missing_required_archetype_declarations");
  else checks.push("matrix_required_archetypes_declared");

  const duplicateCaseIds = findDuplicates(cases.map((item) => item.caseId));
  if (duplicateCaseIds.length > 0) blockers.push("matrix_duplicate_case_ids");

  const coveredArchetypes = Array.from(
    new Set(cases.flatMap((item) => (Array.isArray(item.archetypes) ? item.archetypes : []))),
  ).sort();
  const missingArchetypes = PHASE10_REQUIRED_ARCHETYPES.filter((item) => !coveredArchetypes.includes(item));
  if (missingArchetypes.length > 0) blockers.push("matrix_missing_required_archetype_cases");
  else checks.push("matrix_required_archetype_cases_present");

  for (const item of cases) {
    const prefix = `encounter_case:${item.caseId || "missing_id"}`;
    if (!item.caseId?.trim()) blockers.push(`${prefix}:case_id_missing`);
    if (!Array.isArray(item.archetypes) || item.archetypes.length === 0) blockers.push(`${prefix}:archetypes_missing`);
    for (const archetype of item.archetypes ?? []) {
      if (!requiredSet.has(archetype as (typeof PHASE10_REQUIRED_ARCHETYPES)[number])) {
        blockers.push(`${prefix}:unknown_archetype:${archetype}`);
      }
    }
    if (!Number.isInteger(item.board?.width) || item.board.width <= 0) blockers.push(`${prefix}:board_width_invalid`);
    if (!Number.isInteger(item.board?.height) || item.board.height <= 0) blockers.push(`${prefix}:board_height_invalid`);
    if (!Array.isArray(item.board?.blockedCells)) blockers.push(`${prefix}:blocked_cells_missing`);
    if (!Array.isArray(item.actors) || item.actors.length < 2) blockers.push(`${prefix}:actors_missing`);
    const teams = new Set((item.actors ?? []).map((actor) => actor.teamId).filter(Boolean));
    if (teams.size < 2) blockers.push(`${prefix}:opposing_teams_missing`);
    for (const actor of item.actors ?? []) {
      if (!actor.unitId?.trim()) blockers.push(`${prefix}:actor_unit_id_missing`);
      if (!actor.role?.trim()) blockers.push(`${prefix}:actor_role_missing`);
      if (!Number.isInteger(actor.range) || actor.range <= 0) blockers.push(`${prefix}:actor_range_invalid`);
    }
    if (item.archetypes?.includes("ranged") && !(item.actors ?? []).some((actor) => actor.range > 1)) {
      blockers.push(`${prefix}:ranged_actor_missing`);
    }
    if (item.archetypes?.includes("melee") && !(item.actors ?? []).some((actor) => actor.range === 1)) {
      blockers.push(`${prefix}:melee_actor_missing`);
    }
    if (item.archetypes?.includes("blocked_terrain") && (item.board?.blockedCells?.length ?? 0) === 0) {
      blockers.push(`${prefix}:blocked_terrain_missing`);
    }
    if (item.archetypes?.includes("status_effects") && (item.statusEffects?.length ?? 0) === 0) {
      blockers.push(`${prefix}:status_effects_missing`);
    }
    if (item.archetypes?.includes("multi_objective") && (item.objectiveTypes?.length ?? 0) < 2) {
      blockers.push(`${prefix}:multi_objective_missing`);
    }
    if (item.archetypes?.includes("retreat_failure") && item.failureMode === "none") {
      blockers.push(`${prefix}:retreat_failure_mode_missing`);
    }
    if (item.archetypes?.includes("nonlethal_resolution") && item.resolutionMode !== "nonlethal_capture") {
      blockers.push(`${prefix}:nonlethal_resolution_mode_missing`);
    }
    if (!Array.isArray(item.commands) || item.commands.length === 0) blockers.push(`${prefix}:commands_missing`);
    if (!item.expectedOutcome?.trim()) blockers.push(`${prefix}:expected_outcome_missing`);
    if (!Array.isArray(item.objectiveTypes) || item.objectiveTypes.length === 0) blockers.push(`${prefix}:objectives_missing`);
    if (!item.reviewRequirements?.includes("anti_cheat_replay_required")) {
      blockers.push(`${prefix}:anti_cheat_replay_review_missing`);
    }
    if (!item.reviewRequirements?.includes("validator_review_for_rewards")) {
      blockers.push(`${prefix}:validator_reward_review_missing`);
    }
    if (!item.riskFlags?.includes("no_settlement")) blockers.push(`${prefix}:no_settlement_flag_missing`);
    if (!item.riskFlags?.includes("validator_required_for_rewards")) {
      blockers.push(`${prefix}:validator_reward_flag_missing`);
    }
    if (!SHA256_PATTERN.test(item.caseHash ?? "")) blockers.push(`${prefix}:case_hash_invalid`);
    else if (matrix.validationPolicy?.requiresDeterministicHashes === true) {
      const expectedCaseHash = computePhase10EncounterArchetypeCaseHash(item);
      if (item.caseHash !== expectedCaseHash) blockers.push(`${prefix}:case_hash_mismatch`);
    }
  }

  if (cases.length > PHASE10_REQUIRED_ARCHETYPES.length) warnings.push("matrix_contains_extra_phase10_cases");

  return finalizePhase10EncounterArchetypeMatrixReport({
    schemaVersion: "phase10.encounter_archetype_matrix_check.v1",
    authority: "non_canonical_phase10_encounter_archetype_validator",
    canonicalAuthority: false,
    settlementAuthority: false,
    status: blockers.length === 0 ? "passed" : "blocked",
    matrixPath,
    matrixId: matrix.matrixId,
    fixtureRef: matrix.fixtureRef,
    caseCount: cases.length,
    coveredArchetypes,
    missingArchetypes,
    duplicateCaseIds,
    blockers: Array.from(new Set(blockers)),
    warnings,
    checks,
    matrixHash: stableHash(matrix),
  });
}

export function computePhase10EncounterArchetypeMatrixReportHash(
  report:
    | Phase10EncounterArchetypeMatrixReport
    | Omit<Phase10EncounterArchetypeMatrixReport, "reportHash">,
): string {
  const payload = { ...report } as Partial<Phase10EncounterArchetypeMatrixReport>;
  delete payload.reportHash;
  return stableHash(payload);
}

function finalizePhase10EncounterArchetypeMatrixReport(
  report: Omit<Phase10EncounterArchetypeMatrixReport, "reportHash">,
): Phase10EncounterArchetypeMatrixReport {
  return {
    ...report,
    reportHash: computePhase10EncounterArchetypeMatrixReportHash(report),
  };
}

export async function runPhase10EncounterArchetypeMatrixCli(
  argv = process.argv.slice(2),
  io: {
    readText?: (path: string) => Promise<string>;
    writeText?: (path: string, text: string) => Promise<void>;
    stdout?: (text: string) => void;
    stderr?: (text: string) => void;
  } = {},
): Promise<Phase10EncounterArchetypeMatrixReport> {
  const input = parseArgs(argv);
  const readText = io.readText ?? ((path) => readFile(path, "utf8"));
  const writeText = io.writeText ?? ((path, text) => writeFile(path, text, "utf8"));
  const stdout = io.stdout ?? ((text) => process.stdout.write(text));
  const stderr = io.stderr ?? ((text) => process.stderr.write(text));
  const matrixPath = input.matrixPath ?? PHASE10_ENCOUNTER_ARCHETYPE_MATRIX_PATH;
  try {
    const matrix = parsePhase10EncounterArchetypeMatrix(await readText(matrixPath));
    const report = evaluatePhase10EncounterArchetypeMatrix(matrix, matrixPath);
    const rendered = JSON.stringify(report, null, input.pretty ? 2 : 0);
    if (input.outPath) await writeText(input.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    if (report.status !== "passed") {
      stderr(`Phase 10 encounter archetype matrix ${report.status}: ${report.blockers.join(", ")}\n`);
    }
    return report;
  } catch (error) {
    const report = finalizePhase10EncounterArchetypeMatrixReport({
      schemaVersion: "phase10.encounter_archetype_matrix_check.v1",
      authority: "non_canonical_phase10_encounter_archetype_validator",
      canonicalAuthority: false,
      settlementAuthority: false,
      status: "failed",
      matrixPath,
      caseCount: 0,
      coveredArchetypes: [],
      missingArchetypes: [...PHASE10_REQUIRED_ARCHETYPES],
      duplicateCaseIds: [],
      blockers: [`phase10_encounter_archetype_matrix_failed:${messageFromError(error)}`],
      warnings: [],
      checks: [],
    });
    const rendered = JSON.stringify(report, null, input.pretty ? 2 : 0);
    if (input.outPath) await writeText(input.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    stderr(`Phase 10 encounter archetype matrix failed: ${messageFromError(error)}\n`);
    return report;
  }
}

function parseArgs(argv: string[]): { matrixPath?: string; outPath?: string; pretty: boolean } {
  const input: { matrixPath?: string; outPath?: string; pretty: boolean } = { pretty: false };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--matrix") input.matrixPath = requireValue(argv, ++index, arg);
    else if (arg === "--out") input.outPath = requireValue(argv, ++index, arg);
    else if (arg === "--pretty") input.pretty = true;
    else if (arg === "--help" || arg === "-h") {
      throw new Error("usage: npm run combat:encounter-archetypes -- [--matrix matrix.json] [--out report.json] [--pretty]");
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
  runPhase10EncounterArchetypeMatrixCli().then((report) => {
    process.exitCode = report.status === "passed" ? 0 : 2;
  });
}
