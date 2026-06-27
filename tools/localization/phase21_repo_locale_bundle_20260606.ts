import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import {
  parsePhase21RepoLocalizationCatalog,
  PHASE21_REQUIRED_LOCALIZATION_SURFACES,
  type Phase21RepoLocalizationCatalog,
} from "./phase21_repo_localization_catalog_20260606";

export const PHASE21_REPO_LOCALE_BUNDLE_PATH = "content/localization/phase21_repo_locale_bundle_20260606.json";

export interface Phase21RepoLocaleBundle {
  schemaVersion: "phase21.repo_locale_bundle.v1";
  bundleId: string;
  authority: "CLIENT_REPO_LOCALE_BUNDLE_NOT_CANONICAL";
  canonicalAuthority: false;
  settlementAuthority: false;
  baseLocale: string;
  requiredLocales: string[];
  fallbackPolicy: {
    fallbackLocale: string;
    allowMissingOptionalKeys: boolean;
    clientCanSettleLocale: boolean;
    clientCanApplyCanonicalState: boolean;
  };
  catalogRefs: Phase21RepoLocaleCatalogRef[];
}

export interface Phase21RepoLocaleCatalogRef {
  locale: string;
  catalogPath: string;
}

export interface Phase21RepoLocaleCatalogCheck {
  locale: string;
  catalogPath: string;
  catalogId?: string;
  entryCount: number;
  missingKeys: string[];
  emptyKeys: string[];
  blockers: string[];
  checks: string[];
  catalogHash?: string;
}

export interface Phase21RepoLocaleBundleReport {
  schemaVersion: "phase21.repo_locale_bundle_check.v1";
  authority: "non_canonical_repo_locale_bundle_validator";
  canonicalAuthority: false;
  settlementAuthority: false;
  status: "passed" | "blocked" | "failed";
  bundlePath?: string;
  bundleId?: string;
  baseLocale?: string;
  requiredLocales: string[];
  catalogLocales: string[];
  requiredSurfaceCount: number;
  requiredKeyCount: number;
  missingRequiredLocales: string[];
  duplicateCatalogLocales: string[];
  missingRequiredKeysByLocale: Record<string, string[]>;
  emptyKeysByLocale: Record<string, string[]>;
  localeReports: Phase21RepoLocaleCatalogCheck[];
  blockers: string[];
  warnings: string[];
  checks: string[];
  bundleHash?: string;
  reportHash: string;
}

export function parsePhase21RepoLocaleBundle(text: string): Phase21RepoLocaleBundle {
  const parsed = JSON.parse(text) as Phase21RepoLocaleBundle;
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("locale_bundle_json_not_object");
  }
  return parsed;
}

export async function evaluatePhase21RepoLocaleBundle(
  bundle: Phase21RepoLocaleBundle,
  options: {
    bundlePath?: string;
    readText?: (path: string) => Promise<string>;
  } = {},
): Promise<Phase21RepoLocaleBundleReport> {
  const readText = options.readText ?? ((path) => readFile(path, "utf8"));
  const blockers: string[] = [];
  const warnings: string[] = [];
  const checks: string[] = [];
  const requiredKeys = Array.from(
    new Set(PHASE21_REQUIRED_LOCALIZATION_SURFACES.flatMap((surface) => surface.requiredKeys)),
  ).sort();

  if (bundle.schemaVersion !== "phase21.repo_locale_bundle.v1") blockers.push("bundle_schema_invalid");
  else checks.push("bundle_schema_valid");
  if (bundle.authority !== "CLIENT_REPO_LOCALE_BUNDLE_NOT_CANONICAL") blockers.push("bundle_authority_invalid");
  else checks.push("bundle_authority_non_canonical");
  if (bundle.canonicalAuthority !== false) blockers.push("bundle_claims_canonical_authority");
  else checks.push("bundle_non_canonical");
  if (bundle.settlementAuthority !== false) blockers.push("bundle_claims_settlement_authority");
  else checks.push("bundle_non_settlement");
  if (bundle.baseLocale !== "en_US") blockers.push("bundle_base_locale_not_en_US");
  else checks.push("bundle_base_locale_en_US");
  if (bundle.fallbackPolicy?.fallbackLocale !== "en_US") blockers.push("bundle_fallback_locale_not_en_US");
  else checks.push("bundle_fallback_locale_en_US");
  if (bundle.fallbackPolicy?.allowMissingOptionalKeys !== false) blockers.push("bundle_policy_allows_missing_optional_keys");
  if (bundle.fallbackPolicy?.clientCanSettleLocale !== false) blockers.push("bundle_policy_allows_client_settlement");
  if (bundle.fallbackPolicy?.clientCanApplyCanonicalState !== false) blockers.push("bundle_policy_allows_canonical_state");

  const requiredLocales = Array.isArray(bundle.requiredLocales) ? bundle.requiredLocales : [];
  const catalogRefs = Array.isArray(bundle.catalogRefs) ? bundle.catalogRefs : [];
  const catalogLocales = catalogRefs.map((ref) => ref.locale);
  const duplicateCatalogLocales = findDuplicates(catalogLocales);
  const missingRequiredLocales = requiredLocales.filter((locale) => !catalogLocales.includes(locale));
  if (requiredLocales.length < 3 || !requiredLocales.includes("en_US") || !requiredLocales.includes("es_ES") || !requiredLocales.includes("fr_FR")) {
    blockers.push("bundle_required_locale_set_incomplete");
  } else checks.push("bundle_required_locale_set_present");
  if (missingRequiredLocales.length > 0) blockers.push("bundle_missing_required_locales");
  else checks.push("bundle_required_locales_present");
  if (duplicateCatalogLocales.length > 0) blockers.push("bundle_duplicate_catalog_locales");
  else checks.push("bundle_catalog_locales_unique");

  const localeReports: Phase21RepoLocaleCatalogCheck[] = [];
  const missingRequiredKeysByLocale: Record<string, string[]> = {};
  const emptyKeysByLocale: Record<string, string[]> = {};

  for (const ref of catalogRefs) {
    const localeBlockers: string[] = [];
    const localeChecks: string[] = [];
    let catalog: Phase21RepoLocalizationCatalog | undefined;
    try {
      catalog = parsePhase21RepoLocalizationCatalog(await readText(ref.catalogPath));
    } catch (error) {
      localeBlockers.push(`locale_catalog_read_failed:${messageFromError(error)}`);
    }

    const entries = catalog?.entries && typeof catalog.entries === "object" && !Array.isArray(catalog.entries)
      ? catalog.entries
      : {};
    if (catalog) {
      if (catalog.schemaVersion !== "phase21.repo_localization_catalog.v1") localeBlockers.push("locale_catalog_schema_invalid");
      else localeChecks.push("locale_catalog_schema_valid");
      if (catalog.authority !== "CLIENT_REPO_LOCALIZATION_CATALOG_NOT_CANONICAL") localeBlockers.push("locale_catalog_authority_invalid");
      else localeChecks.push("locale_catalog_authority_non_canonical");
      if (catalog.canonicalAuthority !== false) localeBlockers.push("locale_catalog_claims_canonical_authority");
      else localeChecks.push("locale_catalog_non_canonical");
      if (catalog.settlementAuthority !== false) localeBlockers.push("locale_catalog_claims_settlement_authority");
      else localeChecks.push("locale_catalog_non_settlement");
      if (catalog.locale !== ref.locale) localeBlockers.push("locale_catalog_ref_mismatch");
      else localeChecks.push("locale_catalog_ref_matches");
      if (catalog.fallbackLocale !== "en_US") localeBlockers.push("locale_catalog_fallback_not_en_US");
      else localeChecks.push("locale_catalog_fallback_en_US");
      if (catalog.sourcePolicy?.requiresNonEmptyText !== true) localeBlockers.push("locale_catalog_missing_non_empty_policy");
      if (catalog.sourcePolicy?.requiresFallbackToKey !== true) localeBlockers.push("locale_catalog_missing_fallback_policy");
      if (catalog.sourcePolicy?.requiresSourceSurfaceCoverage !== true) localeBlockers.push("locale_catalog_missing_surface_policy");
      if (catalog.sourcePolicy?.clientCanApplyCanonicalState !== false) localeBlockers.push("locale_catalog_allows_canonical_state");
    }

    const missingKeys = requiredKeys.filter((key) => !Object.hasOwn(entries, key));
    const emptyKeys = Object.entries(entries)
      .filter(([, value]) => String(value ?? "").trim() === "")
      .map(([key]) => key)
      .sort();
    if (missingKeys.length > 0) localeBlockers.push("locale_missing_required_keys");
    else localeChecks.push("locale_required_keys_present");
    if (emptyKeys.length > 0) localeBlockers.push("locale_empty_entries_present");
    else localeChecks.push("locale_entries_non_empty");

    if (missingKeys.length > 0) missingRequiredKeysByLocale[ref.locale] = missingKeys;
    if (emptyKeys.length > 0) emptyKeysByLocale[ref.locale] = emptyKeys;
    localeReports.push({
      locale: ref.locale,
      catalogPath: ref.catalogPath,
      catalogId: catalog?.catalogId,
      entryCount: Object.keys(entries).length,
      missingKeys,
      emptyKeys,
      blockers: Array.from(new Set(localeBlockers)),
      checks: localeChecks,
      catalogHash: catalog ? stableHash(catalog) : undefined,
    });
  }

  if (localeReports.some((report) => report.blockers.length > 0)) blockers.push("locale_catalogs_invalid");
  else checks.push("locale_catalogs_validated");

  const baseReport = localeReports.find((report) => report.locale === bundle.baseLocale);
  if (!baseReport) blockers.push("bundle_base_catalog_missing");
  else if (baseReport.missingKeys.length === 0 && baseReport.emptyKeys.length === 0) checks.push("bundle_base_catalog_complete");

  for (const report of localeReports) {
    if (report.entryCount > requiredKeys.length) warnings.push(`locale_contains_extra_entries:${report.locale}`);
  }

  const status = blockers.length === 0 ? "passed" : "blocked";
  return finalizePhase21RepoLocaleBundleReport({
    schemaVersion: "phase21.repo_locale_bundle_check.v1",
    authority: "non_canonical_repo_locale_bundle_validator",
    canonicalAuthority: false,
    settlementAuthority: false,
    status,
    bundlePath: options.bundlePath ?? PHASE21_REPO_LOCALE_BUNDLE_PATH,
    bundleId: bundle.bundleId,
    baseLocale: bundle.baseLocale,
    requiredLocales,
    catalogLocales,
    requiredSurfaceCount: PHASE21_REQUIRED_LOCALIZATION_SURFACES.length,
    requiredKeyCount: requiredKeys.length,
    missingRequiredLocales,
    duplicateCatalogLocales,
    missingRequiredKeysByLocale,
    emptyKeysByLocale,
    localeReports,
    blockers: Array.from(new Set(blockers)),
    warnings,
    checks,
    bundleHash: stableHash(bundle),
  });
}

export function computePhase21RepoLocaleBundleReportHash(
  report: Phase21RepoLocaleBundleReport | Omit<Phase21RepoLocaleBundleReport, "reportHash">,
): string {
  const payload = { ...report } as Partial<Phase21RepoLocaleBundleReport>;
  delete payload.reportHash;
  return stableHash(payload);
}

function finalizePhase21RepoLocaleBundleReport(
  report: Omit<Phase21RepoLocaleBundleReport, "reportHash">,
): Phase21RepoLocaleBundleReport {
  return {
    ...report,
    reportHash: computePhase21RepoLocaleBundleReportHash(report),
  };
}

export async function runPhase21RepoLocaleBundleCli(
  argv = process.argv.slice(2),
  io: {
    readText?: (path: string) => Promise<string>;
    writeText?: (path: string, text: string) => Promise<void>;
    stdout?: (text: string) => void;
    stderr?: (text: string) => void;
  } = {},
): Promise<Phase21RepoLocaleBundleReport> {
  const input = parseArgs(argv);
  const readText = io.readText ?? ((path) => readFile(path, "utf8"));
  const writeText = io.writeText ?? ((path, text) => writeFile(path, text, "utf8"));
  const stdout = io.stdout ?? ((text) => process.stdout.write(text));
  const stderr = io.stderr ?? ((text) => process.stderr.write(text));
  const bundlePath = input.bundlePath ?? PHASE21_REPO_LOCALE_BUNDLE_PATH;
  try {
    const bundle = parsePhase21RepoLocaleBundle(await readText(bundlePath));
    const report = await evaluatePhase21RepoLocaleBundle(bundle, { bundlePath, readText });
    const rendered = JSON.stringify(report, null, input.pretty ? 2 : 0);
    if (input.outPath) await writeText(input.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    if (report.status !== "passed") stderr(`Phase 21 locale bundle ${report.status}: ${report.blockers.join(", ")}\n`);
    return report;
  } catch (error) {
    const report = finalizePhase21RepoLocaleBundleReport({
      schemaVersion: "phase21.repo_locale_bundle_check.v1",
      authority: "non_canonical_repo_locale_bundle_validator",
      canonicalAuthority: false,
      settlementAuthority: false,
      status: "failed",
      bundlePath,
      requiredLocales: [],
      catalogLocales: [],
      requiredSurfaceCount: PHASE21_REQUIRED_LOCALIZATION_SURFACES.length,
      requiredKeyCount: PHASE21_REQUIRED_LOCALIZATION_SURFACES.flatMap((surface) => surface.requiredKeys).length,
      missingRequiredLocales: [],
      duplicateCatalogLocales: [],
      missingRequiredKeysByLocale: {},
      emptyKeysByLocale: {},
      localeReports: [],
      blockers: [`locale_bundle_failed:${messageFromError(error)}`],
      warnings: [],
      checks: [],
    });
    const rendered = JSON.stringify(report, null, input.pretty ? 2 : 0);
    if (input.outPath) await writeText(input.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    stderr(`Phase 21 locale bundle failed: ${messageFromError(error)}\n`);
    return report;
  }
}

function parseArgs(argv: string[]): { bundlePath?: string; outPath?: string; pretty: boolean } {
  const parsed: { bundlePath?: string; outPath?: string; pretty: boolean } = { pretty: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    const value = argv[i + 1];
    if (arg === "--bundle") {
      parsed.bundlePath = value;
      i += 1;
    } else if (arg === "--out") {
      parsed.outPath = value;
      i += 1;
    } else if (arg === "--pretty") {
      parsed.pretty = true;
    } else if (arg === "--help" || arg === "-h") {
      throw new Error("usage: npm run localization:bundle -- --bundle <bundle.json> [--out report.json] [--pretty]");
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
  runPhase21RepoLocaleBundleCli().then((report) => {
    process.exitCode = report.status === "passed" ? 0 : 2;
  });
}
