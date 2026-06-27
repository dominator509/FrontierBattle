import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

export const PHASE21_ORIGIN_CANON_PACKAGE_PATH = "content/canon-packages/dev/dev_seed_universe_package.json";

const SHA256_PATTERN = /^sha256:[a-f0-9]{64}$/;

export const PHASE21_REQUIRED_ORIGIN_TUTORIAL_STEPS = [
  "arrival_briefing",
  "mentor_contact",
  "explore_origin_poi",
  "resolve_first_conflict",
  "safe_return_confirmed",
] as const;

export const PHASE21_REQUIRED_ORIGIN_TUTORIAL_ACTIONS = [
  "acknowledge_arrival",
  "speak_to_mentor",
  "inspect_safe_return",
  "resolve_tutorial_conflict",
  "confirm_safe_return_anchor",
] as const;

export const PHASE21_REQUIRED_ORIGIN_ENCOUNTER_ACTIONS = ["guard", "basic_attack", "nonlethal_finish"] as const;

export interface Phase21OriginStartTutorialReport {
  schemaVersion: "phase21.origin_start_tutorial_validation.v1";
  authority: "non_canonical_origin_start_tutorial_validator";
  canonicalAuthority: false;
  settlementAuthority: false;
  status: "passed" | "blocked" | "failed";
  packagePath?: string;
  packageId?: string;
  requiredOriginAreaCount: number;
  tutorialScriptCount: number;
  validatedTutorialCount: number;
  requiredOriginAreaIds: string[];
  coveredAreaIds: string[];
  missingTutorialAreaIds: string[];
  duplicateTutorialAreaIds: string[];
  blockedTutorialIds: string[];
  tutorialReports: Phase21OriginStartTutorialCaseReport[];
  blockers: string[];
  warnings: string[];
  checks: string[];
  packageHash?: string;
  tutorialMatrixHash?: string;
  reportHash: string;
}

export function computePhase21OriginStartTutorialReportHash(
  report: Phase21OriginStartTutorialReport | Omit<Phase21OriginStartTutorialReport, "reportHash">,
): string {
  const unsigned = { ...report } as Partial<Phase21OriginStartTutorialReport>;
  delete unsigned.reportHash;
  return stableHash(unsigned);
}

export interface Phase21OriginStartTutorialCaseReport {
  scriptId: string;
  areaId: string;
  worldId: string;
  stepCount: number;
  encounterActionCount: number;
  lawWarningActionCount: number;
  lawHostileActionCount: number;
  hasAreaMap: boolean;
  hasActIQuest: boolean;
  hasLocalLaw: boolean;
  hasPresentationProfile: boolean;
  canApplyRewardsLocally: boolean;
  canApplyReputationLocally: boolean;
  canApplyWorldStateLocally: boolean;
  blockers: string[];
  checks: string[];
  tutorialHash: string;
}

export function parsePhase21OriginCanonPackage(text: string): Record<string, unknown> {
  const parsed = JSON.parse(text) as Record<string, unknown>;
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("phase21_origin_canon_package_json_not_object");
  }
  return parsed;
}

export function evaluatePhase21OriginStartTutorials(
  canonPackage: Record<string, unknown>,
  packagePath = PHASE21_ORIGIN_CANON_PACKAGE_PATH,
): Phase21OriginStartTutorialReport {
  const blockers: string[] = [];
  const warnings = [
    "origin_start_tutorial_validation_is_local_content_evidence_not_final_art_or_platform_approval",
    "origin_start_tutorial_validation_cannot_apply_rewards_reputation_or_world_state",
  ];
  const checks: string[] = [];

  const startingAreas = arrayOfRecords(canonPackage.starting_areas);
  const maps = arrayOfRecords(canonPackage.starting_area_maps);
  const quests = arrayOfRecords(canonPackage.act_i_origin_quests);
  const laws = arrayOfRecords(canonPackage.origin_local_laws);
  const tutorials = arrayOfRecords(canonPackage.origin_start_tutorial_scripts);
  const presentations = arrayOfRecords(canonPackage.origin_start_presentation_profiles);

  const packageId = stringField(canonPackage, "package_id");
  if (!packageId) blockers.push("origin_package_id_missing");
  else checks.push("origin_package_id_present");

  const requiredOriginAreaIds = quests.map((quest) => stringField(quest, "starting_area_id")).filter(Boolean).sort();
  if (requiredOriginAreaIds.length !== 16) blockers.push("origin_act_i_required_area_count_invalid");
  else checks.push("origin_act_i_required_area_count_present");

  const firstHallArea = startingAreas.find((area) => stringField(area, "id") === "halls_first_hall");
  if (!firstHallArea) blockers.push("halls_of_the_creator_first_hall_missing");
  else checks.push("halls_of_the_creator_first_hall_excluded_from_origin_tutorials");

  const coveredAreaIds = tutorials.map((tutorial) => stringField(tutorial, "area_id")).filter(Boolean).sort();
  const missingTutorialAreaIds = requiredOriginAreaIds.filter((areaId) => !coveredAreaIds.includes(areaId));
  const duplicateTutorialAreaIds = findDuplicates(coveredAreaIds);
  if (missingTutorialAreaIds.length > 0) blockers.push("origin_tutorial_missing_required_areas");
  else checks.push("origin_tutorial_required_areas_present");
  if (duplicateTutorialAreaIds.length > 0) blockers.push("origin_tutorial_duplicate_area_ids");
  else checks.push("origin_tutorial_area_ids_unique");

  const tutorialReports = tutorials.map((tutorial) =>
    evaluateTutorial(tutorial, {
      requiredOriginAreaIds,
      maps,
      quests,
      laws,
      presentations,
    }),
  );
  const blockedTutorialIds = tutorialReports.filter((report) => report.blockers.length > 0).map((report) => report.scriptId);
  if (blockedTutorialIds.length === 0) checks.push("origin_tutorial_scripts_playable_preview_ready");
  else blockers.push("origin_tutorial_script_validation_failed");

  const allTutorialsNonCanonical = tutorialReports.every(
    (report) =>
      report.canApplyRewardsLocally === false &&
      report.canApplyReputationLocally === false &&
      report.canApplyWorldStateLocally === false,
  );
  if (allTutorialsNonCanonical) checks.push("origin_tutorials_preserve_client_authority_boundaries");
  else blockers.push("origin_tutorial_authority_boundary_failed");

  const matrixHash = stableHash({
    requiredOriginAreaIds,
    tutorialReports: tutorialReports.map((report) => ({
      scriptId: report.scriptId,
      areaId: report.areaId,
      tutorialHash: report.tutorialHash,
      blockers: report.blockers,
    })),
  });

  return finalizePhase21OriginStartTutorialReport({
    schemaVersion: "phase21.origin_start_tutorial_validation.v1",
    authority: "non_canonical_origin_start_tutorial_validator",
    canonicalAuthority: false,
    settlementAuthority: false,
    status: blockers.length === 0 ? "passed" : "blocked",
    packagePath,
    packageId,
    requiredOriginAreaCount: requiredOriginAreaIds.length,
    tutorialScriptCount: tutorials.length,
    validatedTutorialCount: tutorialReports.filter((report) => report.blockers.length === 0).length,
    requiredOriginAreaIds,
    coveredAreaIds,
    missingTutorialAreaIds,
    duplicateTutorialAreaIds,
    blockedTutorialIds,
    tutorialReports,
    blockers: Array.from(new Set(blockers)),
    warnings,
    checks,
    packageHash: stableHash(canonPackage),
    tutorialMatrixHash: matrixHash,
  });
}

function evaluateTutorial(
  tutorial: Record<string, unknown>,
  context: {
    requiredOriginAreaIds: string[];
    maps: Record<string, unknown>[];
    quests: Record<string, unknown>[];
    laws: Record<string, unknown>[];
    presentations: Record<string, unknown>[];
  },
): Phase21OriginStartTutorialCaseReport {
  const blockers: string[] = [];
  const checks: string[] = [];
  const scriptId = stringField(tutorial, "script_id");
  const areaId = stringField(tutorial, "area_id");
  const worldId = stringField(tutorial, "world_id");
  const steps = arrayOfRecords(tutorial.tutorial_steps);
  const encounter = recordField(tutorial, "encounter_script");
  const lawBindings = recordField(tutorial, "local_law_preview_bindings");
  const previewOutcomes = recordField(tutorial, "preview_outcomes");
  const encounterActions = arrayOfStrings(encounter.tutorial_actions);
  const warningActions = arrayOfStrings(lawBindings.warning_actions);
  const hostileActions = arrayOfStrings(lawBindings.hostile_actions);

  if (!scriptId) blockers.push("script_id_missing");
  if (!areaId) blockers.push("area_id_missing");
  if (!worldId) blockers.push("world_id_missing");
  if (!context.requiredOriginAreaIds.includes(areaId)) blockers.push("area_id_not_required_origin_start");
  if (tutorial.schema_version !== "phase21.origin_start_tutorial_script.v1") blockers.push("schema_version_invalid");
  else checks.push("tutorial_schema_valid");
  if (tutorial.canonical_authority !== false) blockers.push("claims_canonical_authority");
  else checks.push("tutorial_non_canonical");
  if (tutorial.settlement_authority !== false) blockers.push("claims_settlement_authority");
  else checks.push("tutorial_non_settlement");
  if (tutorial.renderer_scene_id !== "phase21_reusable_origin_start_renderer") blockers.push("renderer_scene_id_invalid");
  if (tutorial.renderer_scene_path !== "res://src/runtime/phase21_origin_production_view_20260606.gd") {
    blockers.push("renderer_scene_path_invalid");
  }

  const stepIds = steps.map((step) => stringField(step, "step_id"));
  const stepActions = steps.map((step) => stringField(step, "required_action"));
  const missingSteps = PHASE21_REQUIRED_ORIGIN_TUTORIAL_STEPS.filter((stepId) => !stepIds.includes(stepId));
  const missingActions = PHASE21_REQUIRED_ORIGIN_TUTORIAL_ACTIONS.filter((action) => !stepActions.includes(action));
  if (missingSteps.length > 0) blockers.push("required_tutorial_steps_missing");
  else checks.push("required_tutorial_steps_present");
  if (missingActions.length > 0) blockers.push("required_tutorial_actions_missing");
  else checks.push("required_tutorial_actions_present");
  if (findDuplicates(stepIds).length > 0) blockers.push("duplicate_tutorial_step_ids");
  for (const step of steps) {
    const stepId = stringField(step, "step_id") || "missing_step";
    if (!stringField(step, "anchor_id")) blockers.push(`step:${stepId}:anchor_missing`);
    if (!stringField(step, "ui_control_id").startsWith("OriginStart")) blockers.push(`step:${stepId}:ui_control_invalid`);
    if (!stringField(step, "preview_state_key")) blockers.push(`step:${stepId}:preview_state_key_missing`);
  }

  const missingEncounterActions = PHASE21_REQUIRED_ORIGIN_ENCOUNTER_ACTIONS.filter(
    (action) => !encounterActions.includes(action),
  );
  if (encounter.encounter_type !== "first_origin_combat_tutorial") blockers.push("encounter_type_invalid");
  else checks.push("first_origin_combat_tutorial_present");
  if (encounter.objective_id !== "resolve_first_conflict") blockers.push("encounter_objective_invalid");
  if (!stringField(encounter, "high_risk_warning_key")) blockers.push("encounter_high_risk_warning_missing");
  if (arrayOfStrings(encounter.law_warning_keys).length < 2) blockers.push("encounter_law_warning_keys_missing");
  if (missingEncounterActions.length > 0) blockers.push("encounter_required_actions_missing");
  else checks.push("encounter_required_actions_present");
  if (!stringField(encounter, "failure_state") || !stringField(encounter, "completion_state")) {
    blockers.push("encounter_state_markers_missing");
  }

  if (arrayOfStrings(lawBindings.safe_actions).length < 3) blockers.push("local_law_safe_actions_missing");
  if (warningActions.length < 3) blockers.push("local_law_warning_actions_missing");
  if (hostileActions.length < 2) blockers.push("local_law_hostile_actions_missing");
  if (lawBindings.phase15_confirmation_required !== true) blockers.push("phase15_confirmation_requirement_missing");
  else checks.push("phase15_confirmation_required_for_tutorial_conflict");

  if (previewOutcomes.can_apply_rewards_locally !== false) blockers.push("preview_allows_local_rewards");
  if (previewOutcomes.can_apply_reputation_locally !== false) blockers.push("preview_allows_local_reputation");
  if (previewOutcomes.can_apply_world_state_locally !== false) blockers.push("preview_allows_local_world_state");
  if (previewOutcomes.reward_authority !== "preview_only_validator_required") {
    blockers.push("preview_reward_authority_invalid");
  }
  if (arrayOfRecords(previewOutcomes.reputation_preview).some((entry) => entry.authority !== "preview_requires_validation")) {
    blockers.push("reputation_preview_authority_invalid");
  }
  if (!stringField(previewOutcomes, "completion_flag") || !stringField(previewOutcomes, "act_i_completion_flag")) {
    blockers.push("preview_completion_flags_missing");
  }

  const hasAreaMap = context.maps.some((map) => stringField(map, "area_id") === areaId);
  const hasActIQuest = context.quests.some((quest) => stringField(quest, "starting_area_id") === areaId);
  const hasLocalLaw = context.laws.some((law) => stringField(law, "area_id") === areaId);
  const hasPresentationProfile = context.presentations.some((profile) => stringField(profile, "area_id") === areaId);
  if (!hasAreaMap) blockers.push("starting_area_map_missing");
  else checks.push("starting_area_map_bound");
  if (!hasActIQuest) blockers.push("act_i_quest_missing");
  else checks.push("act_i_quest_bound");
  if (!hasLocalLaw) blockers.push("local_law_missing");
  else checks.push("local_law_bound");
  if (!hasPresentationProfile) blockers.push("presentation_profile_missing");
  else checks.push("presentation_profile_bound");

  const tutorialHash = stableHash({
    scriptId,
    areaId,
    worldId,
    steps,
    encounter,
    lawBindings,
    previewOutcomes,
    blockers,
  });
  if (!SHA256_PATTERN.test(tutorialHash)) blockers.push("tutorial_hash_invalid");

  return {
    scriptId,
    areaId,
    worldId,
    stepCount: steps.length,
    encounterActionCount: encounterActions.length,
    lawWarningActionCount: warningActions.length,
    lawHostileActionCount: hostileActions.length,
    hasAreaMap,
    hasActIQuest,
    hasLocalLaw,
    hasPresentationProfile,
    canApplyRewardsLocally: previewOutcomes.can_apply_rewards_locally === true,
    canApplyReputationLocally: previewOutcomes.can_apply_reputation_locally === true,
    canApplyWorldStateLocally: previewOutcomes.can_apply_world_state_locally === true,
    blockers,
    checks,
    tutorialHash,
  };
}

export async function runPhase21OriginStartTutorialValidatorCli(
  argv = process.argv.slice(2),
  io: {
    readText?: (path: string) => Promise<string>;
    writeText?: (path: string, text: string) => Promise<void>;
    stdout?: (text: string) => void;
    stderr?: (text: string) => void;
  } = {},
): Promise<Phase21OriginStartTutorialReport> {
  const input = parseArgs(argv);
  const readText = io.readText ?? ((path) => readFile(path, "utf8"));
  const writeText = io.writeText ?? ((path, text) => writeFile(path, text, "utf8"));
  const stdout = io.stdout ?? ((text) => process.stdout.write(text));
  const stderr = io.stderr ?? ((text) => process.stderr.write(text));
  const packagePath = input.packagePath ?? PHASE21_ORIGIN_CANON_PACKAGE_PATH;

  try {
    const canonPackage = parsePhase21OriginCanonPackage(await readText(packagePath));
    const report = evaluatePhase21OriginStartTutorials(canonPackage, packagePath);
    const output = JSON.stringify(report, null, input.pretty ? 2 : 0);
    if (input.out) await writeText(input.out, `${output}\n`);
    else stdout(`${output}\n`);
    if (report.status !== "passed") process.exitCode = 2;
    return report;
  } catch (error) {
    const message = messageFromError(error);
    const report = finalizePhase21OriginStartTutorialReport({
      schemaVersion: "phase21.origin_start_tutorial_validation.v1",
      authority: "non_canonical_origin_start_tutorial_validator",
      canonicalAuthority: false,
      settlementAuthority: false,
      status: "failed",
      packagePath,
      requiredOriginAreaCount: 0,
      tutorialScriptCount: 0,
      validatedTutorialCount: 0,
      requiredOriginAreaIds: [],
      coveredAreaIds: [],
      missingTutorialAreaIds: [],
      duplicateTutorialAreaIds: [],
      blockedTutorialIds: [],
      tutorialReports: [],
      blockers: [`phase21_origin_start_tutorial_validation_failed:${message}`],
      warnings: ["origin_start_tutorial_validation_cannot_apply_rewards_reputation_or_world_state"],
      checks: [],
    });
    stderr(`${JSON.stringify(report, null, input.pretty ? 2 : 0)}\n`);
    process.exitCode = 1;
    return report;
  }
}

function finalizePhase21OriginStartTutorialReport(
  report: Omit<Phase21OriginStartTutorialReport, "reportHash">,
): Phase21OriginStartTutorialReport {
  return {
    ...report,
    reportHash: computePhase21OriginStartTutorialReportHash(report),
  };
}

function parseArgs(argv: string[]): { packagePath?: string; out?: string; pretty: boolean } {
  const parsed: { packagePath?: string; out?: string; pretty: boolean } = { pretty: false };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    const value = argv[index + 1];
    if (arg === "--package") {
      parsed.packagePath = requireValue(arg, value);
      index += 1;
    } else if (arg === "--out") {
      parsed.out = requireValue(arg, value);
      index += 1;
    } else if (arg === "--pretty") {
      parsed.pretty = true;
    } else if (arg === "--help" || arg === "-h") {
      throw new Error(
        "usage: npm run origin:tutorials -- [--package content/canon-packages/dev/dev_seed_universe_package.json] [--out report.json] [--pretty]",
      );
    } else {
      throw new Error(`unknown argument: ${arg}`);
    }
  }
  return parsed;
}

function requireValue(arg: string, value: string | undefined): string {
  if (!value || value.startsWith("--")) throw new Error(`missing value for ${arg}`);
  return value;
}

function arrayOfRecords(value: unknown): Record<string, unknown>[] {
  return Array.isArray(value) ? (value.filter((item) => item && typeof item === "object") as Record<string, unknown>[]) : [];
}

function arrayOfStrings(value: unknown): string[] {
  return Array.isArray(value) ? value.map((item) => String(item)).filter(Boolean) : [];
}

function recordField(value: Record<string, unknown>, field: string): Record<string, unknown> {
  const child = value[field];
  return child && typeof child === "object" && !Array.isArray(child) ? (child as Record<string, unknown>) : {};
}

function stringField(value: Record<string, unknown>, field: string): string {
  const fieldValue = value[field];
  return typeof fieldValue === "string" ? fieldValue.trim() : "";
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
  return `sha256:${createHash("sha256").update(stableStringify(value)).digest("hex")}`;
}

function stableStringify(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map((entry) => stableStringify(entry)).join(",")}]`;
  if (value && typeof value === "object") {
    const record = value as Record<string, unknown>;
    return `{${Object.keys(record)
      .sort()
      .map((key) => `${JSON.stringify(key)}:${stableStringify(record[key])}`)
      .join(",")}}`;
  }
  return JSON.stringify(value);
}

function messageFromError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  await runPhase21OriginStartTutorialValidatorCli();
}
