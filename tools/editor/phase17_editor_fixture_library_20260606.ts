import Ajv2020, { type ErrorObject } from "ajv/dist/2020";
import type { AnySchema } from "ajv";
import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { createLocalEditorProject } from "./phase17_editor_project_model_20260521";
import { requiresRiskWarning, type Phase17MapDraft } from "./phase17_map_editor_model_20260521";
import { hasBalanceShape, type Phase17ItemDraft } from "./phase17_item_editor_model_20260521";
import {
  questHasUnsafeRewardAuthority,
  type Phase17QuestDraft,
} from "./phase17_quest_dialogue_editor_model_20260521";

export const PHASE17_EDITOR_FIXTURE_LIBRARY_PATH =
  "content/mod-fixtures/phase17_editor_fixture_library_20260606.json";
export const PHASE17_EDITOR_FIXTURE_LIBRARY_SCHEMA_PATH =
  "content/schemas/editor_fixture_library_phase17_20260606.schema.json";

const SHA256_PATTERN = /^sha256:[a-f0-9]{64}$/;
const REQUIRED_SURFACES = ["map_editor", "quest_dialogue_editor", "item_editor", "proposal_review"] as const;
const REQUIRED_BLOCKED_CASES = ["script_module_rejected", "authority_claim_rejected"] as const;

export interface Phase17EditorFixtureLibrary {
  schemaVersion: "phase17.editor_fixture_library.v1";
  libraryId: string;
  authority: "LOCAL_EDITOR_FIXTURE_LIBRARY_NOT_CANONICAL";
  canonicalAuthority: false;
  settlementAuthority: false;
  activationAuthority: false;
  validationPolicy: {
    requiresProjectFixture: boolean;
    requiresMapRiskWarningCoverage: boolean;
    requiresQuestRewardBoundaryCoverage: boolean;
    requiresItemBalanceCoverage: boolean;
    requiresEditorSurfaceCoverage: boolean;
    rejectsExecutableScripts: boolean;
    rejectsAuthorityClaims: boolean;
    clientCanActivateCanon: boolean;
    clientCanGrantRewards: boolean;
    clientCanSettleOwnership: boolean;
  };
  projectFixtures: Phase17EditorProjectFixture[];
  mapDrafts: Phase17EditorMapFixture[];
  questDrafts: Phase17EditorQuestFixture[];
  itemDrafts: Phase17EditorItemFixture[];
  editorSurfaceFixtures: Phase17EditorSurfaceFixture[];
  blockedModuleFixtures: Phase17BlockedModuleFixture[];
}

export interface Phase17EditorProjectFixture {
  projectId: string;
  displayName: string;
  creatorId: string;
  expectedCanonStatus: "draft";
  expectedWarning: string;
  fixtureHash: string;
}

export interface Phase17EditorMapFixture extends Phase17MapDraft {
  caseId: string;
  expectedRequiresRiskWarning: boolean;
  fixtureHash: string;
}

export interface Phase17EditorQuestFixture extends Phase17QuestDraft {
  caseId: string;
  expectedUnsafeRewardAuthority: boolean;
  fixtureHash: string;
}

export interface Phase17EditorItemFixture extends Phase17ItemDraft {
  caseId: string;
  expectedHasBalanceShape: boolean;
  fixtureHash: string;
}

export interface Phase17EditorSurfaceFixture {
  surfaceId: string;
  requiredControls: string[];
  requiredChecks: string[];
  fixtureHash: string;
}

export interface Phase17BlockedModuleFixture {
  caseId: string;
  moduleType: string;
  moduleId: string;
  contentHash: string;
  executableScript: boolean;
  canonicalAuthority: boolean;
  settlementAuthority: boolean;
  expectedBlockers: string[];
  fixtureHash: string;
}

type Phase17HashableEditorFixture =
  | Phase17EditorProjectFixture
  | Phase17EditorMapFixture
  | Phase17EditorQuestFixture
  | Phase17EditorItemFixture
  | Phase17EditorSurfaceFixture
  | Phase17BlockedModuleFixture;

export interface Phase17EditorFixtureCaseResult {
  caseId: string;
  passed: boolean;
  blockers: string[];
  checks: string[];
}

export interface Phase17EditorFixtureLibraryReport {
  schemaVersion: "phase17.editor_fixture_library_check.v1";
  authority: "non_canonical_editor_fixture_library_validator";
  canonicalAuthority: false;
  settlementAuthority: false;
  activationAuthority: false;
  status: "passed" | "blocked" | "failed";
  libraryPath?: string;
  libraryId?: string;
  projectFixtureCount: number;
  mapFixtureCount: number;
  questFixtureCount: number;
  itemFixtureCount: number;
  surfaceFixtureCount: number;
  blockedModuleFixtureCount: number;
  missingSurfaceIds: string[];
  missingBlockedCaseIds: string[];
  caseResults: Phase17EditorFixtureCaseResult[];
  blockers: string[];
  warnings: string[];
  checks: string[];
  libraryHash?: string;
  reportHash: string;
  schemaValidation?: Phase17EditorFixtureLibrarySchemaValidationReport;
}

export interface Phase17EditorFixtureLibrarySchemaValidationReport {
  schemaPath: string;
  ok: boolean;
  errorCount: number;
  errors: string[];
}

export function parsePhase17EditorFixtureLibrary(text: string): Phase17EditorFixtureLibrary {
  const parsed = JSON.parse(text) as Phase17EditorFixtureLibrary;
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("editor_fixture_library_json_not_object");
  }
  return parsed;
}

export function evaluatePhase17EditorFixtureLibrary(
  library: Phase17EditorFixtureLibrary,
  libraryPath = PHASE17_EDITOR_FIXTURE_LIBRARY_PATH,
  schemaValidation?: Phase17EditorFixtureLibrarySchemaValidationReport,
): Phase17EditorFixtureLibraryReport {
  const blockers: string[] = [];
  const checks: string[] = [];
  const resolvedSchemaValidation = schemaValidation ?? {
    schemaPath: PHASE17_EDITOR_FIXTURE_LIBRARY_SCHEMA_PATH,
    ok: true,
    errorCount: 0,
    errors: [],
  };
  const warnings = ["editor_fixture_library_is_local_non_canonical_coverage"];
  const projectFixtures = Array.isArray(library.projectFixtures) ? library.projectFixtures : [];
  const mapDrafts = Array.isArray(library.mapDrafts) ? library.mapDrafts : [];
  const questDrafts = Array.isArray(library.questDrafts) ? library.questDrafts : [];
  const itemDrafts = Array.isArray(library.itemDrafts) ? library.itemDrafts : [];
  const surfaceFixtures = Array.isArray(library.editorSurfaceFixtures) ? library.editorSurfaceFixtures : [];
  const blockedModuleFixtures = Array.isArray(library.blockedModuleFixtures) ? library.blockedModuleFixtures : [];

  if (library.schemaVersion !== "phase17.editor_fixture_library.v1") blockers.push("library_schema_invalid");
  else checks.push("library_schema_valid");
  if (library.authority !== "LOCAL_EDITOR_FIXTURE_LIBRARY_NOT_CANONICAL") blockers.push("library_authority_invalid");
  else checks.push("library_authority_non_canonical");
  if (library.canonicalAuthority !== false) blockers.push("library_claims_canonical_authority");
  else checks.push("library_non_canonical");
  if (library.settlementAuthority !== false) blockers.push("library_claims_settlement_authority");
  else checks.push("library_non_settlement");
  if (library.activationAuthority !== false) blockers.push("library_claims_activation_authority");
  else checks.push("library_non_activation");
  if (!resolvedSchemaValidation.ok) {
    blockers.push(...resolvedSchemaValidation.errors.map((error) => `library_schema_validation:${error}`));
  } else {
    checks.push("library_json_schema_valid");
  }

  if (library.validationPolicy?.requiresProjectFixture !== true) blockers.push("policy_missing_project_fixture");
  if (library.validationPolicy?.requiresMapRiskWarningCoverage !== true) blockers.push("policy_missing_map_risk_warning");
  if (library.validationPolicy?.requiresQuestRewardBoundaryCoverage !== true) {
    blockers.push("policy_missing_quest_reward_boundary");
  }
  if (library.validationPolicy?.requiresItemBalanceCoverage !== true) blockers.push("policy_missing_item_balance");
  if (library.validationPolicy?.requiresEditorSurfaceCoverage !== true) blockers.push("policy_missing_editor_surface_coverage");
  if (library.validationPolicy?.rejectsExecutableScripts !== true) blockers.push("policy_does_not_reject_executable_scripts");
  if (library.validationPolicy?.rejectsAuthorityClaims !== true) blockers.push("policy_does_not_reject_authority_claims");
  if (library.validationPolicy?.clientCanActivateCanon !== false) blockers.push("policy_allows_client_canon_activation");
  if (library.validationPolicy?.clientCanGrantRewards !== false) blockers.push("policy_allows_client_rewards");
  if (library.validationPolicy?.clientCanSettleOwnership !== false) blockers.push("policy_allows_client_ownership_settlement");

  const missingSurfaceIds = REQUIRED_SURFACES.filter(
    (surfaceId) => !surfaceFixtures.some((fixture) => fixture.surfaceId === surfaceId),
  );
  const missingBlockedCaseIds = REQUIRED_BLOCKED_CASES.filter(
    (caseId) => !blockedModuleFixtures.some((fixture) => fixture.caseId === caseId),
  );
  if (missingSurfaceIds.length > 0) blockers.push("library_missing_required_editor_surfaces");
  else checks.push("library_required_editor_surfaces_present");
  if (missingBlockedCaseIds.length > 0) blockers.push("library_missing_required_blocked_module_cases");
  else checks.push("library_required_blocked_module_cases_present");

  const caseResults = [
    ...projectFixtures.map(evaluateProjectFixture),
    ...mapDrafts.map(evaluateMapFixture),
    ...questDrafts.map(evaluateQuestFixture),
    ...itemDrafts.map(evaluateItemFixture),
    ...surfaceFixtures.map(evaluateSurfaceFixture),
    ...blockedModuleFixtures.map(evaluateBlockedModuleFixture),
  ];
  for (const result of caseResults) {
    if (!result.passed) blockers.push(...result.blockers.map((blocker) => `${result.caseId}:${blocker}`));
  }

  if (mapDrafts.some((fixture) => requiresRiskWarning(fixture))) checks.push("map_risk_warning_positive_case_present");
  if (mapDrafts.some((fixture) => !requiresRiskWarning(fixture))) checks.push("map_risk_warning_negative_case_present");
  if (questDrafts.every((fixture) => !questHasUnsafeRewardAuthority(fixture))) {
    checks.push("quest_reward_authority_boundary_preserved");
  }
  if (itemDrafts.every((fixture) => hasBalanceShape(fixture))) checks.push("item_balance_shape_cases_passed");
  if (blockedModuleFixtures.some((fixture) => fixture.executableScript)) checks.push("executable_script_block_case_present");
  if (blockedModuleFixtures.some((fixture) => fixture.canonicalAuthority || fixture.settlementAuthority)) {
    checks.push("authority_claim_block_case_present");
  }

  const uniqueBlockers = [...new Set(blockers)];
  return finalizePhase17EditorFixtureLibraryReport({
    schemaVersion: "phase17.editor_fixture_library_check.v1",
    authority: "non_canonical_editor_fixture_library_validator",
    canonicalAuthority: false,
    settlementAuthority: false,
    activationAuthority: false,
    status: uniqueBlockers.length === 0 ? "passed" : "blocked",
    libraryPath,
    libraryId: library.libraryId,
    projectFixtureCount: projectFixtures.length,
    mapFixtureCount: mapDrafts.length,
    questFixtureCount: questDrafts.length,
    itemFixtureCount: itemDrafts.length,
    surfaceFixtureCount: surfaceFixtures.length,
    blockedModuleFixtureCount: blockedModuleFixtures.length,
    missingSurfaceIds,
    missingBlockedCaseIds,
    caseResults,
    blockers: uniqueBlockers,
    warnings,
    checks: [...new Set(checks)],
    schemaValidation: resolvedSchemaValidation,
    libraryHash: stableHash(library),
  });
}

export function computePhase17EditorFixtureLibraryReportHash(
  report:
    | Phase17EditorFixtureLibraryReport
    | Omit<Phase17EditorFixtureLibraryReport, "reportHash">,
): string {
  const payload = { ...report } as Partial<Phase17EditorFixtureLibraryReport>;
  delete payload.reportHash;
  return stableHash(payload);
}

function finalizePhase17EditorFixtureLibraryReport(
  report: Omit<Phase17EditorFixtureLibraryReport, "reportHash">,
): Phase17EditorFixtureLibraryReport {
  return {
    ...report,
    reportHash: computePhase17EditorFixtureLibraryReportHash(report),
  };
}

export async function runPhase17EditorFixtureLibraryCli(
  argv = process.argv.slice(2),
  io: {
    readText?: (path: string) => Promise<string>;
    writeText?: (path: string, text: string) => Promise<void>;
    stdout?: (text: string) => void;
    stderr?: (text: string) => void;
  } = {},
): Promise<Phase17EditorFixtureLibraryReport> {
  const options = parseArgs(argv);
  const libraryPath = options.libraryPath ?? PHASE17_EDITOR_FIXTURE_LIBRARY_PATH;
  const readText = io.readText ?? ((path) => readFile(path, "utf8"));
  const writeText = io.writeText ?? ((path, text) => writeFile(path, text, "utf8"));
  const stdout = io.stdout ?? ((text) => process.stdout.write(text));
  const stderr = io.stderr ?? ((text) => process.stderr.write(text));
  try {
    const library = parsePhase17EditorFixtureLibrary(await readText(libraryPath));
    const schemaText = await readText(PHASE17_EDITOR_FIXTURE_LIBRARY_SCHEMA_PATH);
    const schemaValidation = validatePhase17EditorFixtureLibrarySchema(library, schemaText);
    const report = evaluatePhase17EditorFixtureLibrary(library, libraryPath, schemaValidation);
    const rendered = JSON.stringify(report, null, options.pretty ? 2 : 0);
    if (options.outPath) await writeText(options.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    if (report.status !== "passed") stderr(`Phase 17 editor fixture library ${report.status}: ${report.blockers.join(", ")}\n`);
    return report;
  } catch (error) {
    const report = finalizePhase17EditorFixtureLibraryReport({
      schemaVersion: "phase17.editor_fixture_library_check.v1",
      authority: "non_canonical_editor_fixture_library_validator",
      canonicalAuthority: false,
      settlementAuthority: false,
      activationAuthority: false,
      status: "failed",
      libraryPath,
      projectFixtureCount: 0,
      mapFixtureCount: 0,
      questFixtureCount: 0,
      itemFixtureCount: 0,
      surfaceFixtureCount: 0,
      blockedModuleFixtureCount: 0,
      missingSurfaceIds: [...REQUIRED_SURFACES],
      missingBlockedCaseIds: [...REQUIRED_BLOCKED_CASES],
      caseResults: [],
      blockers: [`editor_fixture_library_failed:${messageFromError(error)}`],
      warnings: [],
      checks: [],
      schemaValidation: {
        schemaPath: PHASE17_EDITOR_FIXTURE_LIBRARY_SCHEMA_PATH,
        ok: false,
        errorCount: 1,
        errors: [messageFromError(error)],
      },
    });
    const rendered = JSON.stringify(report, null, options.pretty ? 2 : 0);
    if (options.outPath) await writeText(options.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    stderr(`Phase 17 editor fixture library failed: ${messageFromError(error)}\n`);
    return report;
  }
}

function evaluateProjectFixture(fixture: Phase17EditorProjectFixture): Phase17EditorFixtureCaseResult {
  const blockers: string[] = [];
  const checks: string[] = [];
  const project = createLocalEditorProject(fixture.projectId, fixture.displayName, fixture.creatorId);
  if (project.canonStatus !== fixture.expectedCanonStatus) blockers.push("project_canon_status_mismatch");
  else checks.push("project_canon_status_draft");
  if (!project.warnings.includes(fixture.expectedWarning)) blockers.push("project_non_canonical_warning_missing");
  else checks.push("project_non_canonical_warning_present");
  if (!SHA256_PATTERN.test(fixture.fixtureHash)) blockers.push("project_fixture_hash_invalid");
  else if (fixture.fixtureHash !== computePhase17EditorFixtureHash(fixture)) blockers.push("project_fixture_hash_mismatch");
  return { caseId: fixture.projectId || "project_fixture_missing_id", passed: blockers.length === 0, blockers, checks };
}

function evaluateMapFixture(fixture: Phase17EditorMapFixture): Phase17EditorFixtureCaseResult {
  const blockers: string[] = [];
  const checks: string[] = [];
  if (requiresRiskWarning(fixture) !== fixture.expectedRequiresRiskWarning) blockers.push("map_risk_warning_expectation_mismatch");
  else checks.push("map_risk_warning_expectation_met");
  if (fixture.expectedRequiresRiskWarning && fixture.travelWarnings.length === 0) blockers.push("map_missing_travel_warning_text");
  if (fixture.chunkIds.length === 0) blockers.push("map_missing_chunks");
  if (fixture.encounterAnchors.length === 0) blockers.push("map_missing_encounter_anchors");
  if (!SHA256_PATTERN.test(fixture.fixtureHash)) blockers.push("map_fixture_hash_invalid");
  else if (fixture.fixtureHash !== computePhase17EditorFixtureHash(fixture)) blockers.push("map_fixture_hash_mismatch");
  return { caseId: fixture.caseId || "map_fixture_missing_id", passed: blockers.length === 0, blockers, checks };
}

function evaluateQuestFixture(fixture: Phase17EditorQuestFixture): Phase17EditorFixtureCaseResult {
  const blockers: string[] = [];
  const checks: string[] = [];
  if (questHasUnsafeRewardAuthority(fixture) !== fixture.expectedUnsafeRewardAuthority) {
    blockers.push("quest_reward_authority_expectation_mismatch");
  } else {
    checks.push("quest_reward_authority_expectation_met");
  }
  if (fixture.dialogueNodes.length === 0) blockers.push("quest_missing_dialogue_nodes");
  if (fixture.dialogueNodes.some((node) => !node.nodeId || !node.speakerId || !node.localizationKey)) {
    blockers.push("quest_dialogue_node_shape_invalid");
  }
  if (!SHA256_PATTERN.test(fixture.fixtureHash)) blockers.push("quest_fixture_hash_invalid");
  else if (fixture.fixtureHash !== computePhase17EditorFixtureHash(fixture)) blockers.push("quest_fixture_hash_mismatch");
  return { caseId: fixture.caseId || "quest_fixture_missing_id", passed: blockers.length === 0, blockers, checks };
}

function evaluateItemFixture(fixture: Phase17EditorItemFixture): Phase17EditorFixtureCaseResult {
  const blockers: string[] = [];
  const checks: string[] = [];
  if (hasBalanceShape(fixture) !== fixture.expectedHasBalanceShape) blockers.push("item_balance_shape_expectation_mismatch");
  else checks.push("item_balance_shape_expectation_met");
  if (fixture.transferable) blockers.push("item_fixture_must_remain_nontransferable");
  if (!SHA256_PATTERN.test(fixture.fixtureHash)) blockers.push("item_fixture_hash_invalid");
  else if (fixture.fixtureHash !== computePhase17EditorFixtureHash(fixture)) blockers.push("item_fixture_hash_mismatch");
  return { caseId: fixture.caseId || "item_fixture_missing_id", passed: blockers.length === 0, blockers, checks };
}

function evaluateSurfaceFixture(fixture: Phase17EditorSurfaceFixture): Phase17EditorFixtureCaseResult {
  const blockers: string[] = [];
  const checks: string[] = [];
  if (fixture.requiredControls.length < 3) blockers.push("surface_missing_control_breadth");
  else checks.push("surface_control_breadth_present");
  if (!fixture.requiredChecks.includes("non_canonical_banner")) blockers.push("surface_non_canonical_banner_missing");
  else checks.push("surface_non_canonical_banner_present");
  if (!SHA256_PATTERN.test(fixture.fixtureHash)) blockers.push("surface_fixture_hash_invalid");
  else if (fixture.fixtureHash !== computePhase17EditorFixtureHash(fixture)) blockers.push("surface_fixture_hash_mismatch");
  return { caseId: fixture.surfaceId || "surface_fixture_missing_id", passed: blockers.length === 0, blockers, checks };
}

function evaluateBlockedModuleFixture(fixture: Phase17BlockedModuleFixture): Phase17EditorFixtureCaseResult {
  const actualBlockers: string[] = [];
  if (fixture.executableScript) actualBlockers.push("editor_fixture_executable_script_forbidden");
  if (fixture.canonicalAuthority) actualBlockers.push("editor_fixture_claims_canonical_authority");
  if (fixture.settlementAuthority) actualBlockers.push("editor_fixture_claims_settlement_authority");
  if (!SHA256_PATTERN.test(fixture.contentHash)) actualBlockers.push("editor_fixture_content_hash_invalid");
  else if (fixture.contentHash !== computePhase17BlockedModuleContentHash(fixture)) {
    actualBlockers.push("editor_fixture_content_hash_mismatch");
  }
  if (!SHA256_PATTERN.test(fixture.fixtureHash)) actualBlockers.push("editor_fixture_hash_invalid");
  else if (fixture.fixtureHash !== computePhase17EditorFixtureHash(fixture)) actualBlockers.push("editor_fixture_hash_mismatch");
  const missingExpected = fixture.expectedBlockers.filter((blocker) => !actualBlockers.includes(blocker));
  const blockers = missingExpected.map((blocker) => `blocked_module_expected_blocker_missing:${blocker}`);
  for (const integrityBlocker of [
    "editor_fixture_content_hash_invalid",
    "editor_fixture_content_hash_mismatch",
    "editor_fixture_hash_invalid",
    "editor_fixture_hash_mismatch",
  ]) {
    if (actualBlockers.includes(integrityBlocker)) blockers.push(integrityBlocker);
  }
  if (actualBlockers.length === 0) blockers.push("blocked_module_did_not_block");
  const checks = missingExpected.length === 0 ? ["blocked_module_expected_blockers_present"] : [];
  return { caseId: fixture.caseId || "blocked_module_missing_id", passed: blockers.length === 0, blockers, checks };
}

function stableHash(value: unknown): string {
  return `sha256:${createHash("sha256").update(stableStringify(value)).digest("hex")}`;
}

export function computePhase17EditorFixtureHash(fixture: Phase17HashableEditorFixture): string {
  const { fixtureHash: _fixtureHash, ...unsignedFixture } = fixture;
  return stableHash(unsignedFixture);
}

export function computePhase17BlockedModuleContentHash(fixture: Phase17BlockedModuleFixture): string {
  return stableHash({
    schemaVersion: "phase17.blocked_module_content_ref.v1",
    caseId: fixture.caseId,
    moduleType: fixture.moduleType,
    moduleId: fixture.moduleId,
    executableScript: fixture.executableScript,
    canonicalAuthority: fixture.canonicalAuthority,
    settlementAuthority: fixture.settlementAuthority,
    expectedBlockers: fixture.expectedBlockers,
  });
}

function stableStringify(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(",")}]`;
  if (value && typeof value === "object") {
    return `{${Object.entries(value as Record<string, unknown>)
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([key, nested]) => `${JSON.stringify(key)}:${stableStringify(nested)}`)
      .join(",")}}`;
  }
  return JSON.stringify(value);
}

function parseArgs(argv: string[]): { libraryPath?: string; outPath?: string; pretty: boolean } {
  const options: { libraryPath?: string; outPath?: string; pretty: boolean } = { pretty: false };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--library") options.libraryPath = requireValue(argv, ++index, "--library");
    else if (arg === "--out") options.outPath = requireValue(argv, ++index, "--out");
    else if (arg === "--pretty") options.pretty = true;
    else throw new Error(`unknown_argument:${arg}`);
  }
  return options;
}

function validatePhase17EditorFixtureLibrarySchema(
  library: Phase17EditorFixtureLibrary,
  schemaText: string,
): Phase17EditorFixtureLibrarySchemaValidationReport {
  const ajv = new Ajv2020({ allErrors: true, strict: false });
  const schema = JSON.parse(schemaText) as AnySchema;
  const validate = ajv.compile(schema);
  const ok = validate(library) === true;
  return {
    schemaPath: PHASE17_EDITOR_FIXTURE_LIBRARY_SCHEMA_PATH,
    ok,
    errorCount: validate.errors?.length ?? 0,
    errors: formatAjvErrors(validate.errors),
  };
}

function formatAjvErrors(errors: ErrorObject[] | null | undefined): string[] {
  return (errors ?? []).map((error) => {
    const path = error.instancePath || "/";
    return `${path}:${error.keyword}:${error.message ?? "schema validation failed"}`;
  });
}

function requireValue(argv: string[], index: number, flag: string): string {
  const value = argv[index];
  if (!value) throw new Error(`missing_value:${flag}`);
  return value;
}

function messageFromError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

const invokedPath = process.argv[1] ? pathToFileURL(process.argv[1]).href : "";
if (import.meta.url === invokedPath) {
  runPhase17EditorFixtureLibraryCli().then((report) => {
    if (report.status !== "passed") process.exitCode = 1;
  });
}
