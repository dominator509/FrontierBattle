import { createHash } from "node:crypto";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

export const PHASE21_REPO_LOCALIZATION_CATALOG_PATH = "content/localization/phase21_repo_en_US_catalog_20260606.json";

export type Phase21LocalizationSurfaceId =
  | "phase09_gui"
  | "phase09_gui_manifest"
  | "phase10_combat"
  | "phase11_rpg"
  | "phase12_world"
  | "phase14_visual"
  | "phase14_icon_atlas"
  | "phase14_production_surfaces"
  | "phase17_creator"
  | "phase17_editor_fixture_library"
  | "phase21_gameplay_flow"
  | "phase21_origin"
  | "phase21_origin_local_warnings";

export interface Phase21RepoLocalizationCatalog {
  schemaVersion: "phase21.repo_localization_catalog.v1";
  catalogId: string;
  locale: string;
  authority: "CLIENT_REPO_LOCALIZATION_CATALOG_NOT_CANONICAL";
  canonicalAuthority: false;
  settlementAuthority: false;
  fallbackLocale: string;
  sourcePolicy: {
    requiresNonEmptyText: boolean;
    requiresFallbackToKey: boolean;
    requiresSourceSurfaceCoverage: boolean;
    clientCanApplyCanonicalState: boolean;
  };
  entries: Record<string, string>;
}

export interface Phase21LocalizationRequiredSurface {
  surfaceId: Phase21LocalizationSurfaceId;
  phase: string;
  sourcePath: string;
  requiredKeys: string[];
}

export const PHASE21_LOCALIZATION_CONTENT_KEYS = [
  "labelKey",
  "tooltipKey",
  "localizationKey",
  "localizationKeys",
  "titleKey",
  "title_key",
  "subtitleKey",
  "descriptionKey",
  "warningKey",
  "warning_key",
  "warningKeys",
  "warning_keys",
  "warningTextKey",
  "warning_text_key",
  "hintKey",
  "bodyKey",
  "body_key",
  "messageKey",
  "message_key",
  "highRiskWarningKey",
  "high_risk_warning_key",
] as const;

export const PHASE21_LOCALIZATION_REPO_CONTENT_FILES = [
  "content/visual-fixtures/phase14_native_icon_atlas_20260608.json",
  "content/mod-fixtures/phase17_editor_fixture_library_20260606.json",
] as const;

export const PHASE21_LOCALIZATION_SOURCE_ROOT_PATHS: readonly string[] = [
  "apps/godot-client/project/src",
];

export const PHASE21_LOCALIZATION_CONTENT_SCAN_PATHS: readonly string[] = ["content"];

export const PHASE21_LOCALIZATION_EXCLUDED_PATH_SEGMENTS = [
  ".git",
  ".serena",
  "node_modules",
  "dist",
  "build",
  "out",
  "tmp",
];

export const PHASE21_LOCALIZATION_EXCLUDED_FILES = [
  "content/localization/phase21_repo_locale_bundle_20260606.json",
  "content/localization/phase21_repo_en_US_catalog_20260606.json",
  "content/localization/phase21_repo_es_ES_catalog_20260606.json",
  "content/localization/phase21_repo_fr_FR_catalog_20260606.json",
];

export interface Phase21RepoLocalizationCatalogReport {
  schemaVersion: "phase21.repo_localization_catalog_check.v1";
  authority: "non_canonical_repo_localization_catalog_validator";
  canonicalAuthority: false;
  settlementAuthority: false;
  status: "passed" | "blocked" | "failed";
  catalogPath?: string;
  catalogId?: string;
  locale?: string;
  fallbackLocale?: string;
  requiredSurfaceCount: number;
  requiredKeyCount: number;
  discoveredExtraKeyCount: number;
  discoveredExtraKeys: string[];
  missingDiscoveredKeys: string[];
  entryCount: number;
  coveredSurfaceIds: Phase21LocalizationSurfaceId[];
  missingSurfaceIds: Phase21LocalizationSurfaceId[];
  missingKeys: string[];
  emptyKeys: string[];
  duplicateRequiredKeys: string[];
  blockers: string[];
  warnings: string[];
  checks: string[];
  catalogHash?: string;
  reportHash: string;
}

export const PHASE21_REQUIRED_LOCALIZATION_SURFACES: Phase21LocalizationRequiredSurface[] = [
  {
    surfaceId: "phase09_gui",
    phase: "09",
    sourcePath: "apps/godot-client/project/src/gui/phase09_gui_update_overlay_20260521.gd",
    requiredKeys: [
      "phase09.gui.overlay.title",
      "phase09.gui.overlay.body",
      "phase09.gui.overlay.status.healthy",
      "phase09.gui.overlay.primary.review",
      "phase09.gui.overlay.secondary.dismiss",
    ],
  },
  {
    surfaceId: "phase09_gui_manifest",
    phase: "09",
    sourcePath: "content/gui-manifests/dev_gui_manifest_phase09_20260521.json",
    requiredKeys: [
      "ui.sync.status.title",
      "warning.stale_client.title",
      "warning.stale_client.body",
      "warning.manifest_failed.title",
      "warning.manifest_failed.body",
      "warning.hostile_zone.title",
      "warning.hostile_zone.body",
      "warning.hardcore_zone.title",
      "warning.hardcore_zone.body",
      "warning.client_update_required.title",
    ],
  },
  {
    surfaceId: "phase10_combat",
    phase: "10",
    sourcePath: "apps/godot-client/project/src/combat/phase10_tactical_combat_view_20260527.gd",
    requiredKeys: [
      "phase10.combat.status.selected",
      "phase10.combat.status.moved",
      "phase10.combat.forecast.attack",
      "phase10.combat.result",
      "phase10.combat.tile.open",
      "phase10.combat.tile.blocked",
    ],
  },
  {
    surfaceId: "phase11_rpg",
    phase: "11",
    sourcePath: "apps/godot-client/project/src/rpg/phase11_progression_view_20260527.gd",
    requiredKeys: [
      "phase11.rpg.title",
      "phase11.rpg.character",
      "phase11.rpg.xp_level",
      "phase11.rpg.skill",
      "phase11.rpg.quest",
      "phase11.rpg.inventory",
      "phase11.rpg.authority",
    ],
  },
  {
    surfaceId: "phase12_world",
    phase: "12",
    sourcePath: "apps/godot-client/project/src/world/phase12_world_map_view_20260527.gd",
    requiredKeys: [
      "phase12.world.title",
      "phase12.world.chunk_zone_safety",
      "phase12.world.minimap",
      "phase12.world.travel_warnings",
      "phase12.world.encounter",
    ],
  },
  {
    surfaceId: "phase14_visual",
    phase: "14",
    sourcePath: "apps/godot-client/project/src/visual/phase14_visual_debug_overlay_20260521.gd",
    requiredKeys: [
      "phase14.visual.title",
      "phase14.visual.authority",
      "phase14.visual.warning_states",
      "phase14.visual.accessibility",
      "phase14.visual.asset_packs",
    ],
  },
  {
    surfaceId: "phase14_icon_atlas",
    phase: "14",
    sourcePath: "content/visual-fixtures/phase14_native_icon_atlas_20260608.json",
    requiredKeys: [
      "phase14.icon.safe_zone.label",
      "phase14.icon.safe_zone.tooltip",
      "phase14.icon.hostile_zone.label",
      "phase14.icon.hostile_zone.tooltip",
      "phase14.icon.hardcore_zone.label",
      "phase14.icon.hardcore_zone.tooltip",
      "phase14.icon.bounty.label",
      "phase14.icon.bounty.tooltip",
      "phase14.icon.contraband.label",
      "phase14.icon.contraband.tooltip",
      "phase14.icon.at_risk.label",
      "phase14.icon.at_risk.tooltip",
      "phase14.icon.secure_storage.label",
      "phase14.icon.secure_storage.tooltip",
      "phase14.icon.corpse_escrow.label",
      "phase14.icon.corpse_escrow.tooltip",
      "phase14.icon.ghost_guardian.label",
      "phase14.icon.ghost_guardian.tooltip",
      "phase14.icon.canonical.label",
      "phase14.icon.canonical.tooltip",
      "phase14.icon.proposal.label",
      "phase14.icon.proposal.tooltip",
    ],
  },
  {
    surfaceId: "phase14_production_surfaces",
    phase: "14",
    sourcePath: "apps/godot-client/project/src/visual/phase14_production_ui_surfaces_20260606.gd",
    requiredKeys: [
      "phase14.production_surface.minimap_legend.title",
      "phase14.production_surface.minimap_legend.symbols",
      "phase14.production_surface.minimap_legend.selected",
      "phase14.production_surface.minimap_legend.tooltips",
      "phase14.production_surface.authority.preview_only",
    ],
  },
  {
    surfaceId: "phase17_creator",
    phase: "17",
    sourcePath: "apps/godot-client/project/src/editor/phase17_creator_proposal_view_20260527.gd",
    requiredKeys: [
      "phase17.creator.title",
      "phase17.creator.readiness",
      "phase17.creator.identity",
      "phase17.creator.validation",
      "phase17.creator.workflow",
      "phase17.creator.warnings",
      "phase17.creator.blockers",
      "phase17.creator.proposal",
      "phase17.creator.authority",
      "phase17.creator.action.start_authoring",
      "phase17.creator.action.refresh_readiness",
      "phase17.creator.action.build_proposal",
    ],
  },
  {
    surfaceId: "phase17_editor_fixture_library",
    phase: "17",
    sourcePath: "content/mod-fixtures/phase17_editor_fixture_library_20260606.json",
    requiredKeys: [
      "creator.quest.dialogue_walkthrough.title",
      "creator.quest.dialogue_walkthrough.intro",
      "creator.quest.dialogue_walkthrough.choice",
      "creator.quest.reward_review.title",
      "creator.quest.reward_review.briefing",
    ],
  },
  {
    surfaceId: "phase21_gameplay_flow",
    phase: "21",
    sourcePath: "apps/godot-client/project/src/runtime/phase21_gameplay_flow_view_20260605.gd",
    requiredKeys: [
      "phase21.gameplay_flow.title",
      "phase21.gameplay_flow.authority",
      "phase21.gameplay_flow.status",
      "phase21.gameplay_flow.high_risk_warning",
      "phase21.gameplay_flow.confirm_high_risk",
      "phase21.gameplay_flow.cancel_high_risk",
      "phase21.gameplay_flow.nav.world",
      "phase21.gameplay_flow.nav.combat",
      "phase21.gameplay_flow.nav.progression",
      "phase21.gameplay_flow.nav.settlement",
      "phase21.gameplay_flow.nav.variants",
      "phase21.gameplay_flow.nav.creator",
      "phase21.gameplay_flow.nav.telemetry",
      "phase21.gameplay_flow.section.world",
      "phase21.gameplay_flow.section.combat",
      "phase21.gameplay_flow.section.progression",
      "phase21.gameplay_flow.section.settlement",
      "phase21.gameplay_flow.section.variants",
      "phase21.gameplay_flow.section.creator",
      "phase21.gameplay_flow.section.telemetry",
      "phase21.gameplay_flow.transport.status",
      "phase21.gameplay_flow.transport.review",
      "phase21.gameplay_flow.action.enter_zone",
      "phase21.gameplay_flow.action.resolve_attack",
      "phase21.gameplay_flow.action.preview_progression",
      "phase21.gameplay_flow.action.package_settlement_candidate",
      "phase21.gameplay_flow.action.review_settlement_variants",
      "phase21.gameplay_flow.action.review_creator_pipeline",
      "phase21.gameplay_flow.action.review_telemetry_admin",
      "phase21.high_risk.lootable_arena",
      "phase21.high_risk.hostile_zone_pvp",
      "phase21.high_risk.bounty_pursuit",
      "phase21.high_risk.hardcore_zone",
      "phase21.high_risk.confirmation.lootable_match",
      "phase21.high_risk.confirmation.at_risk_inventory",
      "phase21.high_risk.confirmation.hostile_zone",
      "phase21.high_risk.confirmation.corpse_ghost_risk",
      "phase21.high_risk.confirmation.bounty_exception",
      "phase21.high_risk.confirmation.pvp_exposure",
      "phase21.high_risk.confirmation.hardcore_death",
      "phase21.high_risk.confirmation.resurrection_window",
    ],
  },
  {
    surfaceId: "phase21_origin",
    phase: "21",
    sourcePath: "apps/godot-client/project/src/runtime/phase21_origin_production_view_20260606.gd",
    requiredKeys: [
      "phase21.origin.halls.title",
      "phase21.origin.party_preview",
      "phase21.origin.resolver_preview",
      "phase21.origin.starting_area_pending",
      "phase21.origin.convergence_locked",
      "phase21.origin.confirm_preview",
      "phase21.origin.start.arrival",
      "phase21.origin.start.mentor",
      "phase21.origin.start.explore",
      "phase21.origin.start.conflict",
      "phase21.origin.start.safe_return",
    ],
  },
  {
    surfaceId: "phase21_origin_local_warnings",
    phase: "21",
    sourcePath: "content/canon-packages/dev/dev_seed_universe_package.json",
    requiredKeys: [
      "origin.warning.protected_npc",
      "origin.warning.restricted_zone",
      "origin.warning.contraband_or_forbidden_power",
      "origin.warning.hostile_entry",
      "origin.warning.high_risk_combat",
    ],
  },
];

export function parsePhase21RepoLocalizationCatalog(text: string): Phase21RepoLocalizationCatalog {
  const parsed = JSON.parse(text) as Phase21RepoLocalizationCatalog;
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("localization_catalog_json_not_object");
  }
  return parsed;
}

export function evaluatePhase21RepoLocalizationCatalog(
  catalog: Phase21RepoLocalizationCatalog,
  catalogPath = PHASE21_REPO_LOCALIZATION_CATALOG_PATH,
): Phase21RepoLocalizationCatalogReport {
  const blockers: string[] = [];
  const warnings: string[] = [];
  const checks: string[] = [];
  const missingKeys: string[] = [];
  const emptyKeys: string[] = [];
  const discoveredExtraKeys = collectPhase21RepoLocalizationRequiredKeys(PHASE21_LOCALIZATION_REPO_CONTENT_FILES);
  const requiredKeys = Array.from(new Set(PHASE21_REQUIRED_LOCALIZATION_SURFACES.flatMap((surface) => surface.requiredKeys))).sort();
  const discoveredButMissingKeys = discoveredExtraKeys.filter((key) => !Object.hasOwn(catalog.entries as Record<string, string>, key));
  const allRequiredKeys = requiredKeys;
  const duplicateRequiredKeys = findDuplicates(allRequiredKeys);

  if (catalog.schemaVersion !== "phase21.repo_localization_catalog.v1") blockers.push("catalog_schema_invalid");
  else checks.push("catalog_schema_valid");
  if (catalog.authority !== "CLIENT_REPO_LOCALIZATION_CATALOG_NOT_CANONICAL") blockers.push("catalog_authority_invalid");
  else checks.push("catalog_authority_non_canonical");
  if (catalog.canonicalAuthority !== false) blockers.push("catalog_claims_canonical_authority");
  else checks.push("catalog_non_canonical");
  if (catalog.settlementAuthority !== false) blockers.push("catalog_claims_settlement_authority");
  else checks.push("catalog_non_settlement");
  if (catalog.locale !== "en_US") blockers.push("catalog_locale_not_en_US");
  else checks.push("catalog_locale_en_US");
  if (catalog.fallbackLocale !== "en_US") blockers.push("catalog_fallback_locale_not_en_US");
  else checks.push("catalog_fallback_locale_en_US");
  if (catalog.sourcePolicy?.requiresNonEmptyText !== true) blockers.push("catalog_policy_missing_non_empty_requirement");
  if (catalog.sourcePolicy?.requiresFallbackToKey !== true) blockers.push("catalog_policy_missing_fallback_requirement");
  if (catalog.sourcePolicy?.requiresSourceSurfaceCoverage !== true) blockers.push("catalog_policy_missing_surface_coverage_requirement");
  if (catalog.sourcePolicy?.clientCanApplyCanonicalState !== false) blockers.push("catalog_policy_allows_canonical_state");
  if (duplicateRequiredKeys.length > 0) blockers.push("required_key_duplicates_present");

  const entries = catalog.entries && typeof catalog.entries === "object" && !Array.isArray(catalog.entries) ? catalog.entries : {};
  for (const key of allRequiredKeys) {
    if (!Object.hasOwn(entries, key)) {
      missingKeys.push(key);
      continue;
    }
    if (String(entries[key] ?? "").trim() === "") emptyKeys.push(key);
  }
  for (const [key, value] of Object.entries(entries)) {
    if (String(value ?? "").trim() === "") emptyKeys.push(key);
  }
  if (missingKeys.length > 0) blockers.push("catalog_missing_required_keys");
  else checks.push("catalog_required_keys_present");
  if (emptyKeys.length > 0) blockers.push("catalog_empty_entries_present");
  else checks.push("catalog_entries_non_empty");

  const coveredSurfaceIds = PHASE21_REQUIRED_LOCALIZATION_SURFACES.filter((surface) =>
    surface.requiredKeys.every((key) => Object.hasOwn(entries, key) && String(entries[key] ?? "").trim() !== ""),
  ).map((surface) => surface.surfaceId);
  const missingSurfaceIds = PHASE21_REQUIRED_LOCALIZATION_SURFACES.filter(
    (surface) => !coveredSurfaceIds.includes(surface.surfaceId),
  ).map((surface) => surface.surfaceId);
  if (missingSurfaceIds.length > 0) blockers.push("catalog_missing_surface_coverage");
  else checks.push("catalog_required_surfaces_covered");

  if (Object.keys(entries).length > allRequiredKeys.length) {
    warnings.push("catalog_contains_extra_entries_for_future_surfaces");
  }
  if (discoveredButMissingKeys.length > 0) {
    blockers.push("catalog_discovered_keys_not_present");
  } else {
    checks.push("catalog_discovered_keys_fully_covered");
  }

  const status = blockers.length === 0 ? "passed" : "blocked";
  return finalizePhase21RepoLocalizationCatalogReport({
    schemaVersion: "phase21.repo_localization_catalog_check.v1",
    authority: "non_canonical_repo_localization_catalog_validator",
    canonicalAuthority: false,
    settlementAuthority: false,
    status,
    catalogPath,
    catalogId: catalog.catalogId,
    locale: catalog.locale,
    fallbackLocale: catalog.fallbackLocale,
    requiredSurfaceCount: PHASE21_REQUIRED_LOCALIZATION_SURFACES.length,
    requiredKeyCount: allRequiredKeys.length,
    discoveredExtraKeyCount: discoveredExtraKeys.length,
    discoveredExtraKeys,
    missingDiscoveredKeys: discoveredButMissingKeys,
    entryCount: Object.keys(entries).length,
    coveredSurfaceIds,
    missingSurfaceIds,
    missingKeys,
    emptyKeys,
    duplicateRequiredKeys,
    blockers: Array.from(new Set(blockers)),
    warnings,
    checks,
    catalogHash: stableHash(catalog),
  });
}

export function computePhase21RepoLocalizationCatalogReportHash(
  report:
    | Phase21RepoLocalizationCatalogReport
    | Omit<Phase21RepoLocalizationCatalogReport, "reportHash">,
): string {
  const payload = { ...report } as Partial<Phase21RepoLocalizationCatalogReport>;
  delete payload.reportHash;
  return stableHash(payload);
}

function finalizePhase21RepoLocalizationCatalogReport(
  report: Omit<Phase21RepoLocalizationCatalogReport, "reportHash">,
): Phase21RepoLocalizationCatalogReport {
  return {
    ...report,
    reportHash: computePhase21RepoLocalizationCatalogReportHash(report),
  };
}

export async function runPhase21RepoLocalizationCatalogCli(
  argv = process.argv.slice(2),
  io: {
    readText?: (path: string) => Promise<string>;
    writeText?: (path: string, text: string) => Promise<void>;
    stdout?: (text: string) => void;
    stderr?: (text: string) => void;
  } = {},
): Promise<Phase21RepoLocalizationCatalogReport> {
  const input = parseArgs(argv);
  const readText = io.readText ?? ((path) => readFile(path, "utf8"));
  const writeText = io.writeText ?? ((path, text) => writeFile(path, text, "utf8"));
  const stdout = io.stdout ?? ((text) => process.stdout.write(text));
  const stderr = io.stderr ?? ((text) => process.stderr.write(text));
  const catalogPath = input.catalogPath ?? PHASE21_REPO_LOCALIZATION_CATALOG_PATH;
  try {
    const catalog = parsePhase21RepoLocalizationCatalog(await readText(catalogPath));
    const report = evaluatePhase21RepoLocalizationCatalog(catalog, catalogPath);
    const rendered = JSON.stringify(report, null, input.pretty ? 2 : 0);
    if (input.outPath) await writeText(input.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    if (report.status !== "passed") stderr(`Phase 21 localization catalog ${report.status}: ${report.blockers.join(", ")}\n`);
    return report;
  } catch (error) {
    const discoveredExtraKeys = collectPhase21RepoLocalizationRequiredKeys(PHASE21_LOCALIZATION_REPO_CONTENT_FILES);
    const report = finalizePhase21RepoLocalizationCatalogReport({
      schemaVersion: "phase21.repo_localization_catalog_check.v1",
      authority: "non_canonical_repo_localization_catalog_validator",
      canonicalAuthority: false,
      settlementAuthority: false,
      status: "failed",
      catalogPath,
      requiredSurfaceCount: PHASE21_REQUIRED_LOCALIZATION_SURFACES.length,
      requiredKeyCount: PHASE21_REQUIRED_LOCALIZATION_SURFACES.flatMap((surface) => surface.requiredKeys).length,
      discoveredExtraKeyCount: discoveredExtraKeys.length,
      discoveredExtraKeys,
      missingDiscoveredKeys: discoveredExtraKeys,
      entryCount: 0,
      coveredSurfaceIds: [],
      missingSurfaceIds: PHASE21_REQUIRED_LOCALIZATION_SURFACES.map((surface) => surface.surfaceId),
      missingKeys: [],
      emptyKeys: [],
      duplicateRequiredKeys: [],
      blockers: [`localization_catalog_failed:${messageFromError(error)}`],
      warnings: [],
      checks: [],
    });
    const rendered = JSON.stringify(report, null, input.pretty ? 2 : 0);
    if (input.outPath) await writeText(input.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    stderr(`Phase 21 localization catalog failed: ${messageFromError(error)}\n`);
    return report;
  }
}

function parseArgs(argv: string[]): { catalogPath?: string; outPath?: string; pretty: boolean } {
  const parsed: { catalogPath?: string; outPath?: string; pretty: boolean } = { pretty: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    const value = argv[i + 1];
    if (arg === "--catalog") {
      parsed.catalogPath = value;
      i += 1;
    } else if (arg === "--out") {
      parsed.outPath = value;
      i += 1;
    } else if (arg === "--pretty") {
      parsed.pretty = true;
    } else if (arg === "--help" || arg === "-h") {
      throw new Error("usage: npm run localization:validate -- --catalog <catalog.json> [--out report.json] [--pretty]");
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

export function collectPhase21RepoLocalizationRequiredKeys(contentFiles: readonly string[] = PHASE21_LOCALIZATION_REPO_CONTENT_FILES): string[] {
  const discoveredKeys = new Set<string>();
  const scannedSourcePaths = discoverLocalizedSourceFiles(PHASE21_LOCALIZATION_SOURCE_ROOT_PATHS);
  const seenSourcePaths = new Set<string>(PHASE21_REQUIRED_LOCALIZATION_SURFACES.map((surface) => surface.sourcePath));
  for (const sourcePath of scannedSourcePaths) {
    seenSourcePaths.add(sourcePath);
  }
  for (const sourcePath of seenSourcePaths) {
    for (const key of extractLocalizationKeysFromGdSource(sourcePath)) {
      discoveredKeys.add(key);
    }
  }
  const discoveredContentFiles = discoverContentFilesWithLocalizationHeuristics(PHASE21_LOCALIZATION_CONTENT_SCAN_PATHS);
  for (const file of [...contentFiles, ...discoveredContentFiles]) {
    for (const key of collectLocalizedKeysFromFile(file)) {
      discoveredKeys.add(key);
    }
  }
  for (const surface of PHASE21_REQUIRED_LOCALIZATION_SURFACES) {
    for (const key of surface.requiredKeys) discoveredKeys.add(key);
  }
  return [...discoveredKeys]
    .filter((key) => typeof key === "string" && (key.startsWith("phase") || key.startsWith("creator.") || key.includes(".")))
    .filter(Boolean)
    .sort();
}

function extractLocalizationKeysFromGdSource(sourcePath: string): string[] {
  if (!filePathExists(sourcePath)) return [];
  const keys = new Set<string>();
  const text = readFileSync(sourcePath, "utf8");
  const regexes = [/_localized\(\s*"(.*?)"/g, /_localized\(\s*'(.*?)'/g];
  for (const regex of regexes) {
    for (const match of text.matchAll(regex)) {
      const candidate = match[1]?.trim();
      if (candidate) keys.add(candidate);
    }
  }
  return [...keys];
}

function collectLocalizedKeysFromFile(filePath: string): string[] {
  if (!filePathExists(filePath)) return [];
  if (isExcludedLocalizationContentFile(filePath)) return [];
  const text = readFileSync(filePath, "utf8");
  const fixture = JSON.parse(text) as unknown;
  const keys = new Set<string>();
  collectLocalizationKeysFromJson(fixture, PHASE21_LOCALIZATION_CONTENT_KEYS, keys);
  return [...keys];
}

function collectLocalizationKeysFromJson(value: unknown, keysOfInterest: readonly string[], output: Set<string>): void {
  if (!value || typeof value !== "object") return;
  if (Array.isArray(value)) {
    for (const entry of value) collectLocalizationKeysFromJson(entry, keysOfInterest, output);
    return;
  }
  if (value && typeof value === "object") {
    for (const [key, child] of Object.entries(value)) {
      if (keysOfInterest.includes(key)) {
        if (typeof child === "string" && isLikelyLocalizationKey(child)) output.add(child);
        if (Array.isArray(child)) {
          for (const entry of child) {
            if (typeof entry === "string" && isLikelyLocalizationKey(entry)) output.add(entry);
          }
        }
      }
      collectLocalizationKeysFromJson(child, keysOfInterest, output);
    }
  }
}

function discoverLocalizedSourceFiles(sourceRoots: readonly string[]): string[] {
  return discoverFilesInDirectory(sourceRoots, [".gd"]);
}

function discoverContentFilesWithLocalizationHeuristics(contentRoots: readonly string[]): string[] {
  const candidates = discoverFilesInDirectory(contentRoots, [".json"]);
  return candidates.filter((path) => !isExcludedLocalizationContentFile(path));
}

function discoverFilesInDirectory(rootPaths: readonly string[], extensions: readonly string[]): string[] {
  const results: string[] = [];
  const roots = [...rootPaths];
  const toVisit = [...roots];

  while (toVisit.length > 0) {
    const current = toVisit.pop();
    if (!current) continue;
    if (!filePathExists(current)) continue;

    const stats = statSync(current);
    if (stats.isDirectory()) {
      for (const entry of readdirSync(current)) {
        if (isExcludedDirectorySegment(entry)) continue;
        toVisit.push(`${current}/${entry}`);
      }
      continue;
    }

    if (!stats.isFile()) continue;
    if (extensions.includes(getFileExtension(current))) {
      results.push(current);
    }
  }
  return results.sort();
}

function getFileExtension(path: string): string {
  const lastDot = path.lastIndexOf(".");
  return lastDot >= 0 ? path.slice(lastDot) : "";
}

function isExcludedDirectorySegment(entry: string): boolean {
  return PHASE21_LOCALIZATION_EXCLUDED_PATH_SEGMENTS.includes(entry) || entry.startsWith(".");
}

function isExcludedLocalizationContentFile(path: string): boolean {
  const normalizedPath = path.replaceAll("\\", "/");
  if (PHASE21_LOCALIZATION_EXCLUDED_FILES.includes(normalizedPath)) return true;
  return false;
}

function filePathExists(path: string): boolean {
  try {
    statSync(path);
    return true;
  } catch {
    return false;
  }
}

function isLikelyLocalizationKey(value: string): boolean {
  return /^([a-z][a-z0-9_-]*\.)+[a-z0-9_-]+(?:\.[a-z0-9_-]+)*$/i.test(value);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  runPhase21RepoLocalizationCatalogCli().then((report) => {
    process.exitCode = report.status === "passed" ? 0 : 2;
  });
}
