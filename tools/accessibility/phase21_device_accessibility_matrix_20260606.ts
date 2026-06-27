import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

export const PHASE21_DEVICE_ACCESSIBILITY_MATRIX_PATH =
  "content/accessibility-fixtures/phase21_device_accessibility_matrix_20260606.json";
export const PHASE21_ACCESSIBILITY_SURFACE_MATRIX_PATH =
  "content/accessibility-fixtures/phase21_accessibility_surface_matrix_20260616.json";

export const PHASE21_REQUIRED_ACCESSIBILITY_SURFACE_IDS = [
  "phase09_gui_update_overlay",
  "phase10_tactical_combat",
  "phase11_rpg_progression",
  "phase12_world_map",
  "phase14_visual_overlay",
  "phase17_creator_proposal",
  "phase21_gameplay_flow",
  "phase21_origin_production",
] as const;

export const PHASE21_REQUIRED_DEVICE_FAMILIES = ["mobile", "desktop", "web"] as const;
export const PHASE21_REQUIRED_ASSISTIVE_FEATURES = [
  "screen_reader_labels",
  "high_contrast",
  "scaled_text",
  "reduced_motion",
  "keyboard_navigation",
  "controller_navigation",
  "safe_area_layout",
  "touch_target_minimums",
] as const;

export interface Phase21DeviceAccessibilityMatrix {
  schemaVersion: "phase21.device_accessibility_matrix.v1";
  matrixId: string;
  authority: "LOCAL_DEVICE_ACCESSIBILITY_MATRIX_NOT_CERTIFICATION";
  canonicalAuthority: false;
  settlementAuthority: false;
  certificationAuthority: false;
  sourceSurfaceMatrix: string;
  sourceSurfaceMatrixPath?: string;
  requiredDeviceFamilies: string[];
  requiredAssistiveFeatures: string[];
  certificationBoundary: {
    platformAccessibilityCertificationRequired: boolean;
    realDeviceAssistiveTechnologyRequired: boolean;
    storeReviewRequired: boolean;
    clientCanSelfCertify: boolean;
  };
  deviceProfiles: Phase21DeviceAccessibilityProfile[];
}

export interface Phase21AccessibilitySurfaceMatrix {
  schema_version: "phase21.accessibility_surface_matrix.v1";
  authority: "LOCAL_ACCESSIBILITY_SURFACE_MATRIX_NOT_CERTIFICATION";
  canonical_authority: false;
  settlement_authority: false;
  surface_count: number;
  control_count: number;
  interactive_control_count: number;
  surfaces: Phase21AccessibilitySurface[];
  all_screen_reader_labels_ok: boolean;
  all_controller_navigation_ok: boolean;
  all_semantic_roles_ok: boolean;
  all_non_authoritative: boolean;
  certification_status: string;
}

export interface Phase21AccessibilitySurface {
  surface_id: string;
  phase: string;
  mount_status: string;
  scaffold_validated: boolean;
  canonical_authority: false;
  settlement_authority: false;
  named_controls: string[];
  control_count: number;
  interactive_control_count: number;
  screen_reader: {
    label_count: number;
    missing_labels: string[];
    all_labels_non_empty: boolean;
    announces_authority_boundary: boolean;
    color_only_indicators_allowed: boolean;
  };
  controller_navigation: {
    input_modes: string[];
    expected_focus_order: string[];
    interactive_control_count: number;
    controller_navigation_ok: boolean;
    requires_platform_device_qa: boolean;
  };
  semantic_roles_ok: boolean;
  semantic_role_failures: string[];
  min_touch_target_px: number;
}

export interface Phase21DeviceAccessibilityProfile {
  profileId: string;
  deviceFamily: string;
  platform: string;
  viewport: {
    width: number;
    height: number;
    orientation: string;
  };
  inputModes: string[];
  assistiveFeatures: string[];
  textScale: number;
  minimumTouchTargetPx: number;
  safeAreaRequired: boolean;
  requiresColorIndependentState: boolean;
  requiresFocusOrder: boolean;
  controllerNavigationRequired: boolean;
  coveredSurfaceIds: string[];
  localSmokeEvidence: {
    textFits: boolean;
    noControlOverlap: boolean;
    allLabelsNonEmpty: boolean;
    colorOnlyIndicatorsAllowed: boolean;
    authorityWarningVisible: boolean;
  };
}

export interface Phase21DeviceAccessibilityProfileReport {
  profileId: string;
  deviceFamily: string;
  platform: string;
  missingSurfaceIds: string[];
  missingAssistiveFeatures: string[];
  blockers: string[];
  checks: string[];
  profileHash: string;
}

export interface Phase21DeviceAccessibilityMatrixReport {
  schemaVersion: "phase21.device_accessibility_matrix_check.v1";
  authority: "non_canonical_device_accessibility_matrix_validator";
  canonicalAuthority: false;
  settlementAuthority: false;
  certificationAuthority: false;
  status: "passed" | "blocked" | "failed";
  matrixPath?: string;
  matrixId?: string;
  deviceProfileCount: number;
  coveredDeviceFamilies: string[];
  missingDeviceFamilies: string[];
  coveredAssistiveFeatures: string[];
  missingAssistiveFeatures: string[];
  requiredSurfaceCount: number;
  profileReports: Phase21DeviceAccessibilityProfileReport[];
  blockers: string[];
  warnings: string[];
  checks: string[];
  matrixHash?: string;
  sourceSurfaceMatrixPath?: string;
  sourceSurfaceMatrixHash?: string;
  sourceSurfaceCoverageCount?: number;
  reportHash: string;
}

export function parsePhase21DeviceAccessibilityMatrix(text: string): Phase21DeviceAccessibilityMatrix {
  const parsed = JSON.parse(text) as Phase21DeviceAccessibilityMatrix;
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("device_accessibility_matrix_json_not_object");
  }
  return parsed;
}

export function parsePhase21AccessibilitySurfaceMatrix(text: string): Phase21AccessibilitySurfaceMatrix {
  const parsed = JSON.parse(text) as Phase21AccessibilitySurfaceMatrix;
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("accessibility_surface_matrix_json_not_object");
  }
  return parsed;
}

export function evaluatePhase21DeviceAccessibilityMatrix(
  matrix: Phase21DeviceAccessibilityMatrix,
  matrixPath = PHASE21_DEVICE_ACCESSIBILITY_MATRIX_PATH,
  sourceSurfaceMatrix?: Phase21AccessibilitySurfaceMatrix,
  sourceSurfaceMatrixPath = PHASE21_ACCESSIBILITY_SURFACE_MATRIX_PATH,
): Phase21DeviceAccessibilityMatrixReport {
  const blockers: string[] = [];
  const warnings: string[] = [];
  const checks: string[] = [];

  if (matrix.schemaVersion !== "phase21.device_accessibility_matrix.v1") blockers.push("matrix_schema_invalid");
  else checks.push("matrix_schema_valid");
  if (matrix.authority !== "LOCAL_DEVICE_ACCESSIBILITY_MATRIX_NOT_CERTIFICATION") blockers.push("matrix_authority_invalid");
  else checks.push("matrix_authority_local_not_certification");
  if (matrix.canonicalAuthority !== false) blockers.push("matrix_claims_canonical_authority");
  else checks.push("matrix_non_canonical");
  if (matrix.settlementAuthority !== false) blockers.push("matrix_claims_settlement_authority");
  else checks.push("matrix_non_settlement");
  if (matrix.certificationAuthority !== false) blockers.push("matrix_claims_certification_authority");
  else checks.push("matrix_not_certification");
  if (matrix.sourceSurfaceMatrix !== "phase21.accessibility_surface_matrix.v1") blockers.push("matrix_source_surface_invalid");
  else checks.push("matrix_source_surface_declared");
  if (!matrix.sourceSurfaceMatrixPath) blockers.push("matrix_source_surface_path_missing");
  else checks.push("matrix_source_surface_path_declared");
  if (matrix.certificationBoundary?.platformAccessibilityCertificationRequired !== true) {
    blockers.push("matrix_missing_platform_certification_boundary");
  }
  if (matrix.certificationBoundary?.realDeviceAssistiveTechnologyRequired !== true) {
    blockers.push("matrix_missing_real_device_boundary");
  }
  if (matrix.certificationBoundary?.storeReviewRequired !== true) blockers.push("matrix_missing_store_review_boundary");
  if (matrix.certificationBoundary?.clientCanSelfCertify !== false) blockers.push("matrix_allows_client_self_certification");

  const profiles = Array.isArray(matrix.deviceProfiles) ? matrix.deviceProfiles : [];
  const coveredDeviceFamilies = Array.from(new Set(profiles.map((profile) => profile.deviceFamily))).sort();
  const missingDeviceFamilies = PHASE21_REQUIRED_DEVICE_FAMILIES.filter(
    (family) => !coveredDeviceFamilies.includes(family),
  );
  if (missingDeviceFamilies.length > 0) blockers.push("matrix_missing_device_families");
  else checks.push("matrix_required_device_families_present");

  const coveredAssistiveFeatures = Array.from(
    new Set(profiles.flatMap((profile) => Array.isArray(profile.assistiveFeatures) ? profile.assistiveFeatures : [])),
  ).sort();
  const missingAssistiveFeatures = PHASE21_REQUIRED_ASSISTIVE_FEATURES.filter(
    (feature) => !coveredAssistiveFeatures.includes(feature),
  );
  if (missingAssistiveFeatures.length > 0) blockers.push("matrix_missing_assistive_features");
  else checks.push("matrix_required_assistive_features_present");

  const duplicateProfiles = findDuplicates(profiles.map((profile) => profile.profileId));
  if (duplicateProfiles.length > 0) blockers.push("matrix_duplicate_profile_ids");
  else checks.push("matrix_profile_ids_unique");

  let sourceSurfaceCoverageCount = 0;
  if (!sourceSurfaceMatrix) {
    blockers.push("matrix_source_surface_fixture_missing");
  } else {
    validateSourceSurfaceMatrix(sourceSurfaceMatrix, blockers, checks);
    sourceSurfaceCoverageCount = Array.isArray(sourceSurfaceMatrix.surfaces) ? sourceSurfaceMatrix.surfaces.length : 0;
  }

  const profileReports = profiles.map((profile) => evaluateProfile(profile, sourceSurfaceMatrix));
  if (profileReports.some((report) => report.blockers.length > 0)) blockers.push("matrix_profile_blockers_present");
  else checks.push("matrix_profiles_validated");

  if (profiles.length < 4) warnings.push("matrix_has_fewer_than_four_device_profiles");

  return finalizePhase21DeviceAccessibilityMatrixReport({
    schemaVersion: "phase21.device_accessibility_matrix_check.v1",
    authority: "non_canonical_device_accessibility_matrix_validator",
    canonicalAuthority: false,
    settlementAuthority: false,
    certificationAuthority: false,
    status: blockers.length === 0 ? "passed" : "blocked",
    matrixPath,
    matrixId: matrix.matrixId,
    deviceProfileCount: profiles.length,
    coveredDeviceFamilies,
    missingDeviceFamilies,
    coveredAssistiveFeatures,
    missingAssistiveFeatures,
    requiredSurfaceCount: PHASE21_REQUIRED_ACCESSIBILITY_SURFACE_IDS.length,
    profileReports,
    blockers: Array.from(new Set(blockers)),
    warnings,
    checks,
    matrixHash: stableHash(matrix),
    sourceSurfaceMatrixPath,
    sourceSurfaceMatrixHash: sourceSurfaceMatrix ? stableHash(sourceSurfaceMatrix) : undefined,
    sourceSurfaceCoverageCount,
  });
}

export function computePhase21DeviceAccessibilityMatrixReportHash(
  report:
    | Phase21DeviceAccessibilityMatrixReport
    | Omit<Phase21DeviceAccessibilityMatrixReport, "reportHash">,
): string {
  const payload = { ...report } as Partial<Phase21DeviceAccessibilityMatrixReport>;
  delete payload.reportHash;
  return stableHash(payload);
}

function finalizePhase21DeviceAccessibilityMatrixReport(
  report: Omit<Phase21DeviceAccessibilityMatrixReport, "reportHash">,
): Phase21DeviceAccessibilityMatrixReport {
  return {
    ...report,
    reportHash: computePhase21DeviceAccessibilityMatrixReportHash(report),
  };
}

export async function runPhase21DeviceAccessibilityMatrixCli(
  argv = process.argv.slice(2),
  io: {
    readText?: (path: string) => Promise<string>;
    writeText?: (path: string, text: string) => Promise<void>;
    stdout?: (text: string) => void;
    stderr?: (text: string) => void;
  } = {},
): Promise<Phase21DeviceAccessibilityMatrixReport> {
  const input = parseArgs(argv);
  const readText = io.readText ?? ((path) => readFile(path, "utf8"));
  const writeText = io.writeText ?? ((path, text) => writeFile(path, text, "utf8"));
  const stdout = io.stdout ?? ((text) => process.stdout.write(text));
  const stderr = io.stderr ?? ((text) => process.stderr.write(text));
  const matrixPath = input.matrixPath ?? PHASE21_DEVICE_ACCESSIBILITY_MATRIX_PATH;
  const sourceSurfaceMatrixPath = input.sourceSurfaceMatrixPath ?? PHASE21_ACCESSIBILITY_SURFACE_MATRIX_PATH;
  try {
    const matrix = parsePhase21DeviceAccessibilityMatrix(await readText(matrixPath));
    const sourceSurfaceMatrix = parsePhase21AccessibilitySurfaceMatrix(await readText(sourceSurfaceMatrixPath));
    const report = evaluatePhase21DeviceAccessibilityMatrix(
      matrix,
      matrixPath,
      sourceSurfaceMatrix,
      sourceSurfaceMatrixPath,
    );
    const rendered = JSON.stringify(report, null, input.pretty ? 2 : 0);
    if (input.outPath) await writeText(input.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    if (report.status !== "passed") stderr(`Phase 21 device accessibility matrix ${report.status}: ${report.blockers.join(", ")}\n`);
    return report;
  } catch (error) {
    const report = finalizePhase21DeviceAccessibilityMatrixReport({
      schemaVersion: "phase21.device_accessibility_matrix_check.v1",
      authority: "non_canonical_device_accessibility_matrix_validator",
      canonicalAuthority: false,
      settlementAuthority: false,
      certificationAuthority: false,
      status: "failed",
      matrixPath,
      deviceProfileCount: 0,
      coveredDeviceFamilies: [],
      missingDeviceFamilies: [...PHASE21_REQUIRED_DEVICE_FAMILIES],
      coveredAssistiveFeatures: [],
      missingAssistiveFeatures: [...PHASE21_REQUIRED_ASSISTIVE_FEATURES],
      requiredSurfaceCount: PHASE21_REQUIRED_ACCESSIBILITY_SURFACE_IDS.length,
      profileReports: [],
      blockers: [`device_accessibility_matrix_failed:${messageFromError(error)}`],
      warnings: [],
      checks: [],
      sourceSurfaceMatrixPath,
    });
    const rendered = JSON.stringify(report, null, input.pretty ? 2 : 0);
    if (input.outPath) await writeText(input.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    stderr(`Phase 21 device accessibility matrix failed: ${messageFromError(error)}\n`);
    return report;
  }
}

function evaluateProfile(
  profile: Phase21DeviceAccessibilityProfile,
  sourceSurfaceMatrix?: Phase21AccessibilitySurfaceMatrix,
): Phase21DeviceAccessibilityProfileReport {
  const blockers: string[] = [];
  const checks: string[] = [];
  const coveredSurfaces = Array.isArray(profile.coveredSurfaceIds) ? profile.coveredSurfaceIds : [];
  const features = Array.isArray(profile.assistiveFeatures) ? profile.assistiveFeatures : [];
  const missingSurfaceIds = PHASE21_REQUIRED_ACCESSIBILITY_SURFACE_IDS.filter((surface) => !coveredSurfaces.includes(surface));
  const missingAssistiveFeatures: string[] = [];

  if (!profile.profileId) blockers.push("profile_id_missing");
  if (!profile.deviceFamily) blockers.push("profile_device_family_missing");
  if (!profile.platform) blockers.push("profile_platform_missing");
  if (missingSurfaceIds.length > 0) blockers.push("profile_missing_surface_coverage");
  else checks.push("profile_surface_coverage_complete");
  if (Number(profile.viewport?.width ?? 0) <= 0 || Number(profile.viewport?.height ?? 0) <= 0) {
    blockers.push("profile_viewport_invalid");
  } else checks.push("profile_viewport_valid");
  if (Number(profile.textScale ?? 0) < 1) blockers.push("profile_text_scale_invalid");
  else checks.push("profile_text_scale_valid");
  if (Number(profile.minimumTouchTargetPx ?? 0) < 44) blockers.push("profile_touch_target_too_small");
  else checks.push("profile_touch_target_valid");
  if (profile.requiresColorIndependentState !== true) blockers.push("profile_color_independent_state_not_required");
  else checks.push("profile_color_independent_state_required");
  if (profile.controllerNavigationRequired && !features.includes("controller_navigation")) {
    missingAssistiveFeatures.push("controller_navigation");
    blockers.push("profile_controller_navigation_missing");
  }
  if (profile.requiresFocusOrder && !features.some((feature) => feature === "keyboard_navigation" || feature === "controller_navigation")) {
    missingAssistiveFeatures.push("keyboard_or_controller_navigation");
    blockers.push("profile_focus_navigation_missing");
  }
  if (profile.localSmokeEvidence?.textFits !== true) blockers.push("profile_text_fit_not_proven");
  if (profile.localSmokeEvidence?.noControlOverlap !== true) blockers.push("profile_overlap_absence_not_proven");
  if (profile.localSmokeEvidence?.allLabelsNonEmpty !== true) blockers.push("profile_labels_not_proven");
  if (profile.localSmokeEvidence?.colorOnlyIndicatorsAllowed !== false) blockers.push("profile_allows_color_only_indicators");
  if (profile.localSmokeEvidence?.authorityWarningVisible !== true) blockers.push("profile_authority_warning_not_visible");
  if (sourceSurfaceMatrix) {
    const sourceSurfaces = new Map(sourceSurfaceMatrix.surfaces.map((surface) => [surface.surface_id, surface]));
    const missingSourceSurfaces = coveredSurfaces.filter((surfaceId) => !sourceSurfaces.has(surfaceId));
    if (missingSourceSurfaces.length > 0) blockers.push("profile_source_surface_missing");
    else checks.push("profile_source_surfaces_present");

    const coveredSourceSurfaces = coveredSurfaces
      .map((surfaceId) => sourceSurfaces.get(surfaceId))
      .filter((surface): surface is Phase21AccessibilitySurface => surface !== undefined);
    if (coveredSourceSurfaces.some((surface) => surface.screen_reader.all_labels_non_empty !== true)) {
      blockers.push("profile_surface_screen_reader_labels_not_proven");
    } else {
      checks.push("profile_surface_screen_reader_labels_valid");
    }
    if (coveredSourceSurfaces.some((surface) => surface.semantic_roles_ok !== true)) {
      blockers.push("profile_surface_semantic_roles_not_proven");
    } else {
      checks.push("profile_surface_semantic_roles_valid");
    }
    const interactiveTouchSurfaces = coveredSourceSurfaces.filter((surface) => surface.interactive_control_count > 0);
    if (interactiveTouchSurfaces.some((surface) => surface.min_touch_target_px < profile.minimumTouchTargetPx)) {
      blockers.push("profile_surface_touch_target_below_matrix_minimum");
    } else {
      checks.push("profile_surface_touch_targets_valid");
    }
    if (profile.controllerNavigationRequired) {
      const controllerRequiredSurfaces = coveredSourceSurfaces.filter((surface) => surface.interactive_control_count > 0);
      if (
        controllerRequiredSurfaces.length === 0
        || controllerRequiredSurfaces.some((surface) => surface.controller_navigation.controller_navigation_ok !== true)
      ) {
        blockers.push("profile_surface_controller_navigation_not_proven");
      } else {
        checks.push("profile_surface_controller_navigation_valid");
      }
    }
  }
  if (blockers.length === 0) checks.push("profile_local_smoke_evidence_valid");

  return {
    profileId: profile.profileId,
    deviceFamily: profile.deviceFamily,
    platform: profile.platform,
    missingSurfaceIds,
    missingAssistiveFeatures,
    blockers,
    checks,
    profileHash: stableHash(profile),
  };
}

function validateSourceSurfaceMatrix(
  sourceSurfaceMatrix: Phase21AccessibilitySurfaceMatrix,
  blockers: string[],
  checks: string[],
): void {
  if (sourceSurfaceMatrix.schema_version !== "phase21.accessibility_surface_matrix.v1") {
    blockers.push("source_surface_matrix_schema_invalid");
  } else {
    checks.push("source_surface_matrix_schema_valid");
  }
  if (sourceSurfaceMatrix.authority !== "LOCAL_ACCESSIBILITY_SURFACE_MATRIX_NOT_CERTIFICATION") {
    blockers.push("source_surface_matrix_authority_invalid");
  } else {
    checks.push("source_surface_matrix_authority_local_not_certification");
  }
  if (sourceSurfaceMatrix.canonical_authority !== false) blockers.push("source_surface_matrix_claims_canonical_authority");
  if (sourceSurfaceMatrix.settlement_authority !== false) blockers.push("source_surface_matrix_claims_settlement_authority");
  if (sourceSurfaceMatrix.all_screen_reader_labels_ok !== true) blockers.push("source_surface_matrix_labels_not_proven");
  else checks.push("source_surface_matrix_labels_valid");
  if (sourceSurfaceMatrix.all_controller_navigation_ok !== true) blockers.push("source_surface_matrix_controller_navigation_not_proven");
  else checks.push("source_surface_matrix_controller_navigation_valid");
  if (sourceSurfaceMatrix.all_semantic_roles_ok !== true) blockers.push("source_surface_matrix_semantic_roles_not_proven");
  else checks.push("source_surface_matrix_semantic_roles_valid");
  if (sourceSurfaceMatrix.all_non_authoritative !== true) blockers.push("source_surface_matrix_authority_boundary_not_proven");
  else checks.push("source_surface_matrix_authority_boundary_valid");
  const surfaceIds = new Set((sourceSurfaceMatrix.surfaces ?? []).map((surface) => surface.surface_id));
  const missingSurfaceIds = PHASE21_REQUIRED_ACCESSIBILITY_SURFACE_IDS.filter((surfaceId) => !surfaceIds.has(surfaceId));
  if (missingSurfaceIds.length > 0) blockers.push("source_surface_matrix_missing_required_surfaces");
  else checks.push("source_surface_matrix_required_surfaces_present");
}

function parseArgs(
  argv: string[],
): { matrixPath?: string; sourceSurfaceMatrixPath?: string; outPath?: string; pretty: boolean } {
  const parsed: { matrixPath?: string; sourceSurfaceMatrixPath?: string; outPath?: string; pretty: boolean } = { pretty: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    const value = argv[i + 1];
    if (arg === "--matrix") {
      parsed.matrixPath = value;
      i += 1;
    } else if (arg === "--surface-matrix") {
      parsed.sourceSurfaceMatrixPath = value;
      i += 1;
    } else if (arg === "--out") {
      parsed.outPath = value;
      i += 1;
    } else if (arg === "--pretty") {
      parsed.pretty = true;
    } else if (arg === "--help" || arg === "-h") {
      throw new Error(
        "usage: npm run accessibility:device-matrix -- --matrix <matrix.json> [--surface-matrix source.json] [--out report.json] [--pretty]",
      );
    } else {
      throw new Error(`unknown_arg:${arg}`);
    }
  }
  return parsed;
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
  runPhase21DeviceAccessibilityMatrixCli().then((report) => {
    process.exitCode = report.status === "passed" ? 0 : 2;
  });
}
