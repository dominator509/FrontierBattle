import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

export const PHASE11_SPECIES_READINESS_MANIFEST_PATH =
  "content/rpg-fixtures/phase11_species_readiness_manifest_20260608.json";
export const PHASE06_DEV_CANON_PACKAGE_PATH = "content/canon-packages/dev/dev_seed_universe_package.json";
const SHA256_PATTERN = /^sha256:[a-f0-9]{64}$/;
const PHASE11_STAT_TENDENCY_KEYS = new Set([
  "health",
  "action_capacity",
  "movement_capacity",
  "physical_power",
  "special_power",
  "defense",
  "resistance",
  "accuracy",
  "evasion",
  "initiative",
  "focus",
]);
const PHASE11_EQUIPMENT_SLOT_IDS = new Set(["primary", "secondary", "body", "utility", "accessory"]);

export interface Phase11SpeciesReadinessManifest {
  schemaVersion: "phase11.species_readiness_manifest.v1";
  manifestId: string;
  authority: "LOCAL_SPECIES_READINESS_MANIFEST_NOT_CANONICAL";
  canonicalAuthority: false;
  settlementAuthority: false;
  sourcePhases: string[];
  canonSpeciesSource: string;
  balancePolicy: {
    requiresSidegradeBudgets: boolean;
    requiresTraitsAndDrawbacks: boolean;
    requiresAvatarRigMetadata: boolean;
    requiresEquipmentCompatibility: boolean;
    requiresEnvironmentRules: boolean;
    requiresValidatorReviewForOfficialRewards: boolean;
    clientCanApplyOfficialTraits: boolean;
    clientCanBypassEquipmentRestrictions: boolean;
    clientCanApplyOfficialEnvironmentRewards: boolean;
  };
  profiles: Phase11SpeciesReadinessProfile[];
}

export interface Phase11SpeciesReadinessProfile {
  speciesId: string;
  displayName: string;
  playable: true;
  profileKind: "physical_species" | "soul_overlay_species";
  traitIds: string[];
  drawbackIds: string[];
  traitBudget: {
    strengthTraitCount: number;
    drawbackCount: number;
    status: string;
    pointCostsProfiled: boolean;
  };
  statTendencies: Record<string, number>;
  statTendencyStatus: string;
  avatarRig: {
    rigId: string;
    bodyPlan: string;
    customizationSlots: string[];
    requiresFinalArtApproval: false;
  };
  equipmentCompatibility: {
    allowedTags: string[];
    allowedSlots: string[];
    restrictedSlots: string[];
    restrictedTags: string[];
    reviewRequiredTags: string[];
    clientCanBypassRestrictions: false;
    inheritPhysicalSpeciesCompatibility?: boolean;
  };
  environmentRules: {
    nativeEnvironmentTags: string[];
    hazardResistances: string[];
    hazardVulnerabilities: string[];
    requiresValidatorReviewForEnvironmentalRewards: true;
  };
  balanceBudget: {
    combatPower: number;
    mobility: number;
    techAffinity: number;
    psionicAffinity: number;
    magicAffinity: number;
    socialAffinity: number;
    totalBudget: number;
    sidegradeBand: "baseline" | "low" | "standard" | "high";
  };
  reviewRequirements: string[];
}

export interface Phase11SpeciesReadinessProfileResult {
  speciesId: string;
  displayName: string;
  profileKind: string;
  totalBudget: number;
  passed: boolean;
  errors: string[];
  profileHash: string;
}

export interface Phase11SpeciesReadinessReport {
  schemaVersion: "phase11.species_readiness_manifest_check.v1";
  authority: "non_canonical_species_readiness_validator";
  canonicalAuthority: false;
  settlementAuthority: false;
  status: "passed" | "blocked" | "failed";
  manifestPath?: string;
  canonPackagePath?: string;
  manifestId?: string;
  canonSpeciesCount: number;
  profileCount: number;
  coveredSpeciesIds: string[];
  missingSpeciesIds: string[];
  extraSpeciesIds: string[];
  duplicateSpeciesIds: string[];
  maxTotalBudget: number;
  profileResults: Phase11SpeciesReadinessProfileResult[];
  blockers: string[];
  warnings: string[];
  checks: string[];
  manifestHash?: string;
  reportHash: string;
}

interface CanonSpeciesRecord {
  id: string;
  display_name?: string;
  playable?: boolean;
}

export function parsePhase11SpeciesReadinessManifest(text: string): Phase11SpeciesReadinessManifest {
  const parsed = JSON.parse(text) as Phase11SpeciesReadinessManifest;
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("species_readiness_manifest_json_not_object");
  }
  return parsed;
}

export function evaluatePhase11SpeciesReadinessManifest(
  manifest: Phase11SpeciesReadinessManifest,
  canonPackage: { species?: CanonSpeciesRecord[] },
  manifestPath = PHASE11_SPECIES_READINESS_MANIFEST_PATH,
  canonPackagePath = PHASE06_DEV_CANON_PACKAGE_PATH,
): Phase11SpeciesReadinessReport {
  const blockers: string[] = [];
  const checks: string[] = [];
  const warnings = [
    "species_readiness_manifest_is_local_fixture_only_not_production_balance_or_final_art_approval",
  ];
  const profiles = Array.isArray(manifest.profiles) ? manifest.profiles : [];
  const canonSpecies = (Array.isArray(canonPackage.species) ? canonPackage.species : [])
    .filter((species) => species.playable === true && typeof species.id === "string" && species.id.trim().length > 0)
    .map((species) => species.id)
    .sort();
  const coveredSpeciesIds = profiles.map((profile) => profile.speciesId).filter(Boolean).sort();
  const missingSpeciesIds = canonSpecies.filter((speciesId) => !coveredSpeciesIds.includes(speciesId));
  const extraSpeciesIds = coveredSpeciesIds.filter((speciesId) => !canonSpecies.includes(speciesId));
  const duplicateSpeciesIds = findDuplicates(profiles.map((profile) => profile.speciesId));

  if (manifest.schemaVersion !== "phase11.species_readiness_manifest.v1") blockers.push("manifest_schema_invalid");
  else checks.push("manifest_schema_valid");
  if (manifest.authority !== "LOCAL_SPECIES_READINESS_MANIFEST_NOT_CANONICAL") blockers.push("manifest_authority_invalid");
  else checks.push("manifest_authority_non_canonical");
  if (manifest.canonicalAuthority !== false) blockers.push("manifest_claims_canonical_authority");
  else checks.push("manifest_non_canonical");
  if (manifest.settlementAuthority !== false) blockers.push("manifest_claims_settlement_authority");
  else checks.push("manifest_non_settlement");
  for (const phase of ["06", "11", "21"]) {
    if (!manifest.sourcePhases?.includes(phase)) blockers.push(`manifest_missing_source_phase:${phase}`);
  }
  if (manifest.canonSpeciesSource !== PHASE06_DEV_CANON_PACKAGE_PATH) blockers.push("manifest_canon_species_source_invalid");

  const policy = manifest.balancePolicy;
  if (policy?.requiresSidegradeBudgets !== true) blockers.push("policy_missing_sidegrade_budgets");
  if (policy?.requiresTraitsAndDrawbacks !== true) blockers.push("policy_missing_traits_drawbacks");
  if (policy?.requiresAvatarRigMetadata !== true) blockers.push("policy_missing_avatar_rig_metadata");
  if (policy?.requiresEquipmentCompatibility !== true) blockers.push("policy_missing_equipment_compatibility");
  if (policy?.requiresEnvironmentRules !== true) blockers.push("policy_missing_environment_rules");
  if (policy?.requiresValidatorReviewForOfficialRewards !== true) blockers.push("policy_missing_validator_reward_review");
  if (policy?.clientCanApplyOfficialTraits !== false) blockers.push("policy_allows_client_official_traits");
  if (policy?.clientCanBypassEquipmentRestrictions !== false) blockers.push("policy_allows_equipment_bypass");
  if (policy?.clientCanApplyOfficialEnvironmentRewards !== false) blockers.push("policy_allows_environment_rewards");

  if (missingSpeciesIds.length > 0) blockers.push("manifest_missing_canon_species_profiles");
  else checks.push("manifest_covers_all_canon_playable_species");
  if (extraSpeciesIds.length > 0) blockers.push("manifest_has_non_canon_species_profiles");
  if (duplicateSpeciesIds.length > 0) blockers.push("manifest_duplicate_species_profiles");

  const profileResults = profiles.map(evaluateProfile);
  for (const result of profileResults) {
    if (!result.passed) blockers.push(`profile_failed:${result.speciesId}:${result.errors.join("|")}`);
  }
  if (profileResults.every((result) => result.totalBudget <= 18)) checks.push("species_sidegrade_budget_caps_enforced");
  if (profileResults.length > 0 && profileResults.every((result) => isPhase11SpeciesReadinessProfileHash(result.profileHash))) {
    checks.push("species_profile_hashes_emitted");
  }
  if (
    profileResults.length > 0 &&
    profileResults.every((result) => isPhase11SpeciesReadinessProfileHash(result.profileHash)) &&
    profiles.every((profile, index) => profileResults[index]?.profileHash === computePhase11SpeciesReadinessProfileHash(profile))
  ) {
    checks.push("species_profile_hashes_verified");
  }
  if (profiles.every((profile) => profile.avatarRig?.requiresFinalArtApproval === false)) {
    checks.push("avatar_rig_metadata_does_not_claim_final_art_approval");
  }
  if (profiles.every((profile) => profile.equipmentCompatibility?.clientCanBypassRestrictions === false)) {
    checks.push("equipment_restrictions_not_client_bypassable");
  }
  if (
    profiles.every(
      (profile) => profile.environmentRules?.requiresValidatorReviewForEnvironmentalRewards === true,
    )
  ) {
    checks.push("environment_rewards_require_validator_review");
  }

  const uniqueBlockers = [...new Set(blockers)];
  return finalizePhase11SpeciesReadinessReport({
    schemaVersion: "phase11.species_readiness_manifest_check.v1",
    authority: "non_canonical_species_readiness_validator",
    canonicalAuthority: false,
    settlementAuthority: false,
    status: uniqueBlockers.length === 0 ? "passed" : "blocked",
    manifestPath,
    canonPackagePath,
    manifestId: manifest.manifestId,
    canonSpeciesCount: canonSpecies.length,
    profileCount: profiles.length,
    coveredSpeciesIds,
    missingSpeciesIds,
    extraSpeciesIds,
    duplicateSpeciesIds,
    maxTotalBudget: profileResults.reduce((max, result) => Math.max(max, result.totalBudget), 0),
    profileResults,
    blockers: uniqueBlockers,
    warnings,
    checks: [...new Set(checks)],
    manifestHash: stableHash(manifest),
  });
}

export function computePhase11SpeciesReadinessReportHash(
  report:
    | Phase11SpeciesReadinessReport
    | Omit<Phase11SpeciesReadinessReport, "reportHash">,
): string {
  const payload = { ...report } as Partial<Phase11SpeciesReadinessReport>;
  delete payload.reportHash;
  return stableHash(payload);
}

function finalizePhase11SpeciesReadinessReport(
  report: Omit<Phase11SpeciesReadinessReport, "reportHash">,
): Phase11SpeciesReadinessReport {
  return {
    ...report,
    reportHash: computePhase11SpeciesReadinessReportHash(report),
  };
}

export function computePhase11SpeciesReadinessProfileHash(profile: Phase11SpeciesReadinessProfile): string {
  return stableHash(profile);
}

export function isPhase11SpeciesReadinessProfileHash(value: string): boolean {
  return SHA256_PATTERN.test(value);
}

export async function runPhase11SpeciesReadinessManifestCli(
  argv = process.argv.slice(2),
  io: {
    readText?: (path: string) => Promise<string>;
    writeText?: (path: string, text: string) => Promise<void>;
    stdout?: (text: string) => void;
    stderr?: (text: string) => void;
  } = {},
): Promise<Phase11SpeciesReadinessReport> {
  const options = parseArgs(argv);
  const manifestPath = options.manifestPath ?? PHASE11_SPECIES_READINESS_MANIFEST_PATH;
  const canonPackagePath = options.canonPackagePath ?? PHASE06_DEV_CANON_PACKAGE_PATH;
  const readText = io.readText ?? ((path) => readFile(path, "utf8"));
  const writeText = io.writeText ?? ((path, text) => writeFile(path, text, "utf8"));
  const stdout = io.stdout ?? ((text) => process.stdout.write(text));
  const stderr = io.stderr ?? ((text) => process.stderr.write(text));
  try {
    const manifest = parsePhase11SpeciesReadinessManifest(await readText(manifestPath));
    const canonPackage = JSON.parse(await readText(canonPackagePath)) as { species?: CanonSpeciesRecord[] };
    const report = evaluatePhase11SpeciesReadinessManifest(manifest, canonPackage, manifestPath, canonPackagePath);
    const rendered = JSON.stringify(report, null, options.pretty ? 2 : 0);
    if (options.outPath) await writeText(options.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    if (report.status !== "passed") stderr(`Phase 11 species readiness ${report.status}: ${report.blockers.join(", ")}\n`);
    return report;
  } catch (error) {
    const report = finalizePhase11SpeciesReadinessReport({
      schemaVersion: "phase11.species_readiness_manifest_check.v1",
      authority: "non_canonical_species_readiness_validator",
      canonicalAuthority: false,
      settlementAuthority: false,
      status: "failed",
      manifestPath,
      canonPackagePath,
      canonSpeciesCount: 0,
      profileCount: 0,
      coveredSpeciesIds: [],
      missingSpeciesIds: [],
      extraSpeciesIds: [],
      duplicateSpeciesIds: [],
      maxTotalBudget: 0,
      profileResults: [],
      blockers: [`phase11_species_readiness_failed:${messageFromError(error)}`],
      warnings: [],
      checks: [],
    });
    const rendered = JSON.stringify(report, null, options.pretty ? 2 : 0);
    if (options.outPath) await writeText(options.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    stderr(`Phase 11 species readiness failed: ${messageFromError(error)}\n`);
    return report;
  }
}

function evaluateProfile(profile: Phase11SpeciesReadinessProfile): Phase11SpeciesReadinessProfileResult {
  const errors: string[] = [];
  const budget = profile.balanceBudget;
  const totalBudget =
    (budget?.combatPower ?? 0) +
    (budget?.mobility ?? 0) +
    (budget?.techAffinity ?? 0) +
    (budget?.psionicAffinity ?? 0) +
    (budget?.magicAffinity ?? 0) +
    (budget?.socialAffinity ?? 0);

  if (!profile.speciesId?.trim()) errors.push("species_id_missing");
  if (!profile.displayName?.trim()) errors.push("display_name_missing");
  if (profile.playable !== true) errors.push("playable_flag_missing");
  if (profile.profileKind !== "physical_species" && profile.profileKind !== "soul_overlay_species") {
    errors.push("profile_kind_invalid");
  }
  if (!Array.isArray(profile.traitIds) || profile.traitIds.length < 2) errors.push("traits_incomplete");
  if (!Array.isArray(profile.drawbackIds) || profile.drawbackIds.length < 1) errors.push("drawbacks_missing");
  const traitBudget = profile.traitBudget;
  if (!Number.isInteger(traitBudget?.strengthTraitCount) || traitBudget.strengthTraitCount < 0) {
    errors.push("trait_budget_strength_count_invalid");
  } else if (Array.isArray(profile.traitIds) && traitBudget.strengthTraitCount !== profile.traitIds.length) {
    errors.push("trait_budget_strength_count_mismatch");
  }
  if (!Number.isInteger(traitBudget?.drawbackCount) || traitBudget.drawbackCount < 0) {
    errors.push("trait_budget_drawback_count_invalid");
  } else if (Array.isArray(profile.drawbackIds) && traitBudget.drawbackCount !== profile.drawbackIds.length) {
    errors.push("trait_budget_drawback_count_mismatch");
  }
  if (typeof traitBudget?.status !== "string" || !traitBudget.status.trim()) errors.push("trait_budget_status_missing");
  if (typeof traitBudget?.pointCostsProfiled !== "boolean") errors.push("trait_budget_point_cost_profile_status_missing");
  const tendencies = profile.statTendencies as Record<string, unknown> | undefined;
  if (!tendencies || typeof tendencies !== "object" || Array.isArray(tendencies)) {
    errors.push("stat_tendencies_missing");
  } else {
    const tendencyEntries = Object.entries(tendencies);
    let positiveWeight = false;
    if (tendencyEntries.length === 0) errors.push("stat_tendencies_empty");
    for (const [statId, weight] of tendencyEntries) {
      if (!PHASE11_STAT_TENDENCY_KEYS.has(statId)) errors.push(`stat_tendency_unknown:${statId}`);
      if (typeof weight !== "number" || !Number.isFinite(weight) || weight < 0) {
        errors.push(`stat_tendency_weight_invalid:${statId}`);
      } else if (weight > 0) {
        positiveWeight = true;
      }
    }
    if (!positiveWeight) errors.push("stat_tendencies_have_no_positive_weight");
  }
  if (typeof profile.statTendencyStatus !== "string" || !profile.statTendencyStatus.trim()) {
    errors.push("stat_tendency_status_missing");
  }
  if (!profile.avatarRig?.rigId?.trim()) errors.push("avatar_rig_missing");
  if (!profile.avatarRig?.bodyPlan?.trim()) errors.push("avatar_body_plan_missing");
  if (!Array.isArray(profile.avatarRig?.customizationSlots) || profile.avatarRig.customizationSlots.length < 3) {
    errors.push("avatar_customization_slots_incomplete");
  }
  if (profile.avatarRig?.requiresFinalArtApproval !== false) errors.push("avatar_claims_final_art_approval");
  if (!Array.isArray(profile.equipmentCompatibility?.allowedTags) || profile.equipmentCompatibility.allowedTags.length < 2) {
    errors.push("equipment_allowed_tags_incomplete");
  }
  const allowedSlots = profile.equipmentCompatibility?.allowedSlots;
  const restrictedSlots = profile.equipmentCompatibility?.restrictedSlots;
  if (!Array.isArray(allowedSlots) || allowedSlots.length === 0) errors.push("equipment_allowed_slots_missing");
  if (!Array.isArray(restrictedSlots)) errors.push("equipment_restricted_slots_missing");
  for (const slot of [...(Array.isArray(allowedSlots) ? allowedSlots : []), ...(Array.isArray(restrictedSlots) ? restrictedSlots : [])]) {
    if (typeof slot !== "string" || !PHASE11_EQUIPMENT_SLOT_IDS.has(slot)) errors.push(`equipment_slot_unknown:${String(slot)}`);
  }
  if (Array.isArray(allowedSlots) && Array.isArray(restrictedSlots) && allowedSlots.some((slot) => restrictedSlots.includes(slot))) {
    errors.push("equipment_slot_compatibility_conflict");
  }
  const inheritsPhysicalCompatibility = profile.equipmentCompatibility?.inheritPhysicalSpeciesCompatibility;
  if (inheritsPhysicalCompatibility !== undefined && typeof inheritsPhysicalCompatibility !== "boolean") {
    errors.push("equipment_physical_compatibility_inheritance_invalid");
  }
  if (profile.profileKind === "soul_overlay_species" && inheritsPhysicalCompatibility !== true) {
    errors.push("overlay_physical_equipment_compatibility_missing");
  }
  if (profile.profileKind === "physical_species" && inheritsPhysicalCompatibility === true) {
    errors.push("physical_species_cannot_inherit_overlay_compatibility");
  }
  if (!Array.isArray(profile.equipmentCompatibility?.restrictedTags)) errors.push("equipment_restricted_tags_missing");
  if (!Array.isArray(profile.equipmentCompatibility?.reviewRequiredTags)) errors.push("equipment_review_tags_missing");
  if (profile.equipmentCompatibility?.clientCanBypassRestrictions !== false) errors.push("equipment_bypass_boundary_missing");
  if (!Array.isArray(profile.environmentRules?.nativeEnvironmentTags) || profile.environmentRules.nativeEnvironmentTags.length < 1) {
    errors.push("native_environment_tags_missing");
  }
  if (!Array.isArray(profile.environmentRules?.hazardResistances)) errors.push("hazard_resistances_missing");
  if (!Array.isArray(profile.environmentRules?.hazardVulnerabilities)) errors.push("hazard_vulnerabilities_missing");
  if (profile.environmentRules?.requiresValidatorReviewForEnvironmentalRewards !== true) {
    errors.push("environment_reward_review_missing");
  }
  for (const key of ["combatPower", "mobility", "techAffinity", "psionicAffinity", "magicAffinity", "socialAffinity"] as const) {
    if (!Number.isInteger(budget?.[key]) || budget[key] < 0 || budget[key] > 5) errors.push(`budget_${key}_invalid`);
  }
  if (budget?.totalBudget !== totalBudget) errors.push("budget_total_mismatch");
  if (totalBudget > 18) errors.push("budget_cap_exceeded");
  if (!["baseline", "low", "standard", "high"].includes(budget?.sidegradeBand ?? "")) errors.push("sidegrade_band_invalid");
  for (const requirement of [
    "balance_review_required",
    "validator_review_for_official_rewards",
    "indexer_review_for_progression",
    "final_art_review_external",
  ]) {
    if (!profile.reviewRequirements?.includes(requirement)) errors.push(`review_requirement_missing:${requirement}`);
  }
  if (profile.profileKind === "soul_overlay_species" && !profile.reviewRequirements?.includes("physical_species_resolves_start")) {
    errors.push("overlay_physical_species_resolution_missing");
  }

  return {
    speciesId: profile.speciesId,
    displayName: profile.displayName,
    profileKind: profile.profileKind,
    totalBudget,
    passed: errors.length === 0,
    errors,
    profileHash: computePhase11SpeciesReadinessProfileHash(profile),
  };
}

function parseArgs(argv: string[]): { manifestPath?: string; canonPackagePath?: string; outPath?: string; pretty: boolean } {
  const input: { manifestPath?: string; canonPackagePath?: string; outPath?: string; pretty: boolean } = { pretty: false };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--manifest") input.manifestPath = requireValue(argv, ++index, arg);
    else if (arg === "--canon-package") input.canonPackagePath = requireValue(argv, ++index, arg);
    else if (arg === "--out") input.outPath = requireValue(argv, ++index, arg);
    else if (arg === "--pretty") input.pretty = true;
    else if (arg === "--help" || arg === "-h") {
      throw new Error(
        "usage: npm run rpg:species-readiness -- [--manifest manifest.json] [--canon-package package.json] [--out report.json] [--pretty]",
      );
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
    if (!value) continue;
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
  runPhase11SpeciesReadinessManifestCli().then((report) => {
    process.exitCode = report.status === "passed" ? 0 : 2;
  });
}
