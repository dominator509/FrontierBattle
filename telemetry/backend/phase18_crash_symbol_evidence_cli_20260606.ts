import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import {
  buildPhase18TelemetryAdminDashboardView,
  computePhase18TelemetrySymbolArtifactHash,
  computePhase18TelemetrySymbolSourceMapHash,
  type Phase18GroupedCrashSummary,
  type Phase18TelemetryAdminDashboardView,
  type Phase18TelemetrySymbolArtifact,
} from "./phase18_admin_dashboard_model_20260521";
import { makeCrashGroupKey } from "./phase18_crash_grouping_service_20260521";
import {
  acceptTelemetryReport,
  validatePhase18TelemetryContextManifestHashes,
  type Phase18TelemetryReport,
} from "./phase18_telemetry_ingest_api_20260521";

export const PHASE18_CRASH_SYMBOL_EVIDENCE_PATH =
  "content/telemetry-fixtures/phase18_crash_symbol_evidence_20260606.json";

const SHA256_PATTERN = /^sha256:[a-f0-9]{64}$/;

export interface Phase18SourceMapArtifact {
  appVersion: string;
  platform: string;
  sourceMapHash: string;
  bundleHash: string;
  uploaded: boolean;
}

export interface Phase18CrashSymbolEvidenceInput {
  schemaVersion: "phase18.crash_symbol_evidence_input.v1";
  authority: "LOCAL_CRASH_SYMBOL_EVIDENCE_NOT_PRODUCTION_UPLOAD";
  canonicalAuthority: false;
  settlementAuthority: false;
  validationPolicy: {
    requiresAcceptedTelemetry: boolean;
    requiresUploadedSymbolArtifacts: boolean;
    requiresSourceMapHashes: boolean;
    clientCanSymbolicateRawStack: boolean;
  };
  crashReports: Phase18TelemetryReport[];
  symbolArtifacts: Phase18TelemetrySymbolArtifact[];
  sourceMaps: Phase18SourceMapArtifact[];
}

export interface Phase18CrashSymbolEvidenceReport {
  schemaVersion: "phase18.crash_symbol_evidence.v1";
  authority: "non_canonical_crash_symbol_evidence_validator";
  canonicalAuthority: false;
  settlementAuthority: false;
  status: "ready_for_local_symbol_review" | "blocked" | "failed";
  evidencePath?: string;
  acceptedTelemetryCount: number;
  rejectedTelemetryCount: number;
  groupedCrashCount: number;
  symbolArtifactCount: number;
  sourceMapCount: number;
  requiredTargets: string[];
  blockers: string[];
  warnings: string[];
  checks: string[];
  dashboardView?: Phase18TelemetryAdminDashboardView;
  evidenceHash?: string;
  reportHash: string;
}

export function parsePhase18CrashSymbolEvidenceInput(text: string): Phase18CrashSymbolEvidenceInput {
  const parsed = JSON.parse(text) as Phase18CrashSymbolEvidenceInput;
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("crash_symbol_evidence_json_not_object");
  }
  return parsed;
}

export function evaluatePhase18CrashSymbolEvidence(
  input: Phase18CrashSymbolEvidenceInput,
  evidencePath = PHASE18_CRASH_SYMBOL_EVIDENCE_PATH,
): Phase18CrashSymbolEvidenceReport {
  const blockers: string[] = [];
  const warnings: string[] = ["crash_symbol_evidence_is_local_only", "production_symbol_upload_service_required"];
  const checks: string[] = [];
  const crashReports = Array.isArray(input.crashReports) ? input.crashReports : [];
  const symbolArtifacts = Array.isArray(input.symbolArtifacts) ? input.symbolArtifacts : [];
  const sourceMaps = Array.isArray(input.sourceMaps) ? input.sourceMaps : [];

  if (input.schemaVersion !== "phase18.crash_symbol_evidence_input.v1") blockers.push("evidence_schema_invalid");
  else checks.push("evidence_schema_valid");
  if (input.authority !== "LOCAL_CRASH_SYMBOL_EVIDENCE_NOT_PRODUCTION_UPLOAD") blockers.push("evidence_authority_invalid");
  else checks.push("evidence_authority_non_canonical");
  if (input.canonicalAuthority !== false) blockers.push("evidence_claims_canonical_authority");
  else checks.push("evidence_non_canonical");
  if (input.settlementAuthority !== false) blockers.push("evidence_claims_settlement_authority");
  else checks.push("evidence_non_settlement");
  if (input.validationPolicy?.requiresAcceptedTelemetry !== true) blockers.push("policy_missing_accepted_telemetry");
  if (input.validationPolicy?.requiresUploadedSymbolArtifacts !== true) blockers.push("policy_missing_symbol_upload_requirement");
  if (input.validationPolicy?.requiresSourceMapHashes !== true) blockers.push("policy_missing_source_map_requirement");
  if (input.validationPolicy?.clientCanSymbolicateRawStack !== false) blockers.push("policy_allows_client_raw_stack_symbolication");

  const acceptedReports: Phase18TelemetryReport[] = [];
  let rejectedTelemetryCount = 0;
  for (const report of crashReports) {
    const accepted = acceptTelemetryReport(report);
    if (accepted.accepted) {
      const contextHashErrors = validatePhase18TelemetryContextManifestHashes(report);
      if (contextHashErrors.length > 0) {
        blockers.push(...contextHashErrors.map((error) => `telemetry_report_context_hash:${report.classification}:${error}`));
      } else {
        checks.push("telemetry_context_manifest_hashes_verified");
      }
      acceptedReports.push(report);
      continue;
    }
    rejectedTelemetryCount += 1;
    blockers.push(`telemetry_report_rejected:${report.classification || "unknown"}:${accepted.errors.join("|")}`);
  }
  if (acceptedReports.length > 0) checks.push("telemetry_reports_accepted_for_symbol_review");
  if (crashReports.length === 0) blockers.push("crash_reports_missing");

  const groups = buildGroupedCrashSummaries(acceptedReports);
  const requiredTargets = requiredSymbolTargets(acceptedReports);
  const dashboardView = buildPhase18TelemetryAdminDashboardView({
    groupedCrashes: groups,
    filter: {},
    accessPolicy: {
      viewerRole: "security_reviewer",
      allowedClassifications: [...new Set(groups.map((group) => group.classification))].sort(),
      allowRawMessages: false,
      allowAttachmentMetadata: false,
      allowPrivacyRequestActions: false,
    },
    symbolArtifacts,
    privacyRequests: [],
    accessLog: [
      {
        viewerIdHash: "localhash:crash-symbol-evidence",
        viewerRole: "security_reviewer",
        action: "review_crash_symbol_evidence",
        generatedAtUnix: 1770000900,
      },
    ],
    generatedAtUnix: 1770000900,
  });
  blockers.push(...dashboardView.blockers);
  checks.push(...dashboardView.checks);

  for (const target of requiredTargets) {
    const [appVersion, platform] = target.split("|");
    const symbol = symbolArtifacts.find((artifact) => artifact.appVersion === appVersion && artifact.platform === platform);
    if (!symbol) {
      blockers.push(`symbol_artifact_missing:${target}`);
    } else if (!symbol.uploaded) {
      blockers.push(`symbol_artifact_not_uploaded:${target}`);
    } else if (!SHA256_PATTERN.test(symbol.artifactHash) || !SHA256_PATTERN.test(symbol.sourceMapHash ?? "")) {
      blockers.push(`symbol_artifact_hash_invalid:${target}`);
    } else if (symbol.sourceMapHash !== computePhase18TelemetrySymbolSourceMapHash(symbol)) {
      blockers.push(`symbol_artifact_source_map_hash_mismatch:${target}`);
    } else if (symbol.artifactHash !== computePhase18TelemetrySymbolArtifactHash(symbol)) {
      blockers.push(`symbol_artifact_hash_mismatch:${target}`);
    } else {
      checks.push(`symbol_artifact_ready:${target}`);
    }

    const sourceMap = sourceMaps.find((artifact) => artifact.appVersion === appVersion && artifact.platform === platform);
    if (!sourceMap) {
      blockers.push(`source_map_missing:${target}`);
    } else if (!sourceMap.uploaded) {
      blockers.push(`source_map_not_uploaded:${target}`);
    } else if (!SHA256_PATTERN.test(sourceMap.sourceMapHash) || !SHA256_PATTERN.test(sourceMap.bundleHash)) {
      blockers.push(`source_map_hash_invalid:${target}`);
    } else if (
      sourceMap.sourceMapHash !==
      computePhase18TelemetrySymbolSourceMapHash({
        appVersion: sourceMap.appVersion,
        platform: sourceMap.platform,
        artifactHash: "",
        sourceMapHash: sourceMap.sourceMapHash,
        uploaded: sourceMap.uploaded,
      })
    ) {
      blockers.push(`source_map_metadata_hash_mismatch:${target}`);
    } else if (symbol?.sourceMapHash && symbol.sourceMapHash !== sourceMap.sourceMapHash) {
      blockers.push(`source_map_symbol_hash_mismatch:${target}`);
    } else if (sourceMap.bundleHash !== computePhase18CrashSymbolSourceMapBundleHash(sourceMap)) {
      blockers.push(`source_map_bundle_hash_mismatch:${target}`);
    } else {
      checks.push(`source_map_ready:${target}`);
    }
  }
  if (requiredTargets.length > 0) checks.push("source_map_symbol_targets_covered");

  const uniqueBlockers = Array.from(new Set(blockers));
  return finalizePhase18CrashSymbolEvidenceReport({
    schemaVersion: "phase18.crash_symbol_evidence.v1",
    authority: "non_canonical_crash_symbol_evidence_validator",
    canonicalAuthority: false,
    settlementAuthority: false,
    status: uniqueBlockers.length === 0 ? "ready_for_local_symbol_review" : "blocked",
    evidencePath,
    acceptedTelemetryCount: acceptedReports.length,
    rejectedTelemetryCount,
    groupedCrashCount: groups.length,
    symbolArtifactCount: symbolArtifacts.length,
    sourceMapCount: sourceMaps.length,
    requiredTargets,
    blockers: uniqueBlockers,
    warnings,
    checks: Array.from(new Set(checks)),
    dashboardView,
    evidenceHash: stableHash({ input, requiredTargets, groupedCrashCount: groups.length }),
  });
}

export async function runPhase18CrashSymbolEvidenceCli(
  argv = process.argv.slice(2),
  io: {
    readText?: (path: string) => Promise<string>;
    writeText?: (path: string, text: string) => Promise<void>;
    stdout?: (text: string) => void;
    stderr?: (text: string) => void;
  } = {},
): Promise<Phase18CrashSymbolEvidenceReport> {
  const input = parseArgs(argv);
  const evidencePath = input.evidencePath ?? PHASE18_CRASH_SYMBOL_EVIDENCE_PATH;
  const readText = io.readText ?? ((path) => readFile(path, "utf8"));
  const writeText = io.writeText ?? ((path, text) => writeFile(path, text, "utf8"));
  const stdout = io.stdout ?? ((text) => process.stdout.write(text));
  const stderr = io.stderr ?? ((text) => process.stderr.write(text));
  try {
    const evidence = parsePhase18CrashSymbolEvidenceInput(await readText(evidencePath));
    const report = evaluatePhase18CrashSymbolEvidence(evidence, evidencePath);
    const rendered = JSON.stringify(report, null, input.pretty ? 2 : 0);
    if (input.outPath) await writeText(input.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    if (report.status !== "ready_for_local_symbol_review") {
      stderr(`Phase 18 crash symbol evidence ${report.status}: ${report.blockers.join(", ")}\n`);
    }
    return report;
  } catch (error) {
    const report = finalizePhase18CrashSymbolEvidenceReport({
      schemaVersion: "phase18.crash_symbol_evidence.v1",
      authority: "non_canonical_crash_symbol_evidence_validator",
      canonicalAuthority: false,
      settlementAuthority: false,
      status: "failed",
      evidencePath,
      acceptedTelemetryCount: 0,
      rejectedTelemetryCount: 0,
      groupedCrashCount: 0,
      symbolArtifactCount: 0,
      sourceMapCount: 0,
      requiredTargets: [],
      blockers: [`crash_symbol_evidence_failed:${messageFromError(error)}`],
      warnings: [],
      checks: [],
    });
    const rendered = JSON.stringify(report, null, input.pretty ? 2 : 0);
    if (input.outPath) await writeText(input.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    stderr(`Phase 18 crash symbol evidence failed: ${messageFromError(error)}\n`);
    return report;
  }
}

export function computePhase18CrashSymbolSourceMapBundleHash(sourceMap: Phase18SourceMapArtifact): string {
  return stableHash({
    schemaVersion: "phase18.crash_symbol_source_map_bundle_ref.v1",
    appVersion: sourceMap.appVersion,
    platform: sourceMap.platform,
    sourceMapHash: sourceMap.sourceMapHash,
    uploaded: sourceMap.uploaded,
  });
}

export function computePhase18CrashSymbolEvidenceReportHash(
  report: Phase18CrashSymbolEvidenceReport | Omit<Phase18CrashSymbolEvidenceReport, "reportHash">,
): string {
  const payload = { ...report } as Partial<Phase18CrashSymbolEvidenceReport>;
  delete payload.reportHash;
  return stableHash(payload);
}

function finalizePhase18CrashSymbolEvidenceReport(
  report: Omit<Phase18CrashSymbolEvidenceReport, "reportHash">,
): Phase18CrashSymbolEvidenceReport {
  return {
    ...report,
    reportHash: computePhase18CrashSymbolEvidenceReportHash(report),
  };
}

function buildGroupedCrashSummaries(reports: readonly Phase18TelemetryReport[]): Phase18GroupedCrashSummary[] {
  const groups = new Map<string, Phase18GroupedCrashSummary>();
  for (const report of reports) {
    const context = report.context ?? {};
    const appVersion = stringContext(context, "app_version") ?? "unknown";
    const groupKey = makeCrashGroupKey({
      classification: report.classification,
      appVersion,
      canonManifestHash: stringContext(context, "canon_manifest_hash"),
      guiManifestHash: stringContext(context, "gui_manifest_hash"),
      normalizedStack: stringContext(context, "normalized_stack"),
    });
    const existing = groups.get(groupKey);
    const seenAt = numberContext(context, "created_at_unix") ?? 1770000000;
    if (existing) {
      existing.count += 1;
      existing.lastSeenUnix = Math.max(existing.lastSeenUnix, seenAt);
      existing.firstSeenUnix = Math.min(existing.firstSeenUnix, seenAt);
      if (severityRank(report.severity) > severityRank(existing.severity)) existing.severity = report.severity;
      if (!existing.affectedVersions.includes(appVersion)) existing.affectedVersions.push(appVersion);
    } else {
      groups.set(groupKey, {
        groupKey,
        count: 1,
        severity: report.severity,
        classification: report.classification,
        firstSeenUnix: seenAt,
        lastSeenUnix: seenAt,
        affectedVersions: [appVersion],
      });
    }
  }
  return [...groups.values()].map((group) => ({ ...group, affectedVersions: group.affectedVersions.sort() }));
}

function requiredSymbolTargets(reports: readonly Phase18TelemetryReport[]): string[] {
  return [
    ...new Set(
      reports.map((report) => {
        const context = report.context ?? {};
        return `${stringContext(context, "app_version") ?? "unknown"}|${stringContext(context, "platform") ?? "unknown"}`;
      }),
    ),
  ].sort();
}

function severityRank(severity: string): number {
  return { info: 0, warning: 1, error: 2, critical: 3, fatal: 4 }[severity] ?? 0;
}

function stringContext(context: Record<string, unknown>, key: string): string | undefined {
  const value = context[key];
  return typeof value === "string" && value.trim() ? value : undefined;
}

function numberContext(context: Record<string, unknown>, key: string): number | undefined {
  const value = context[key];
  return typeof value === "number" && Number.isFinite(value) ? value : undefined;
}

function parseArgs(argv: string[]): { evidencePath?: string; outPath?: string; pretty: boolean } {
  const parsed: { evidencePath?: string; outPath?: string; pretty: boolean } = { pretty: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    const value = argv[i + 1];
    if (arg === "--evidence") {
      parsed.evidencePath = value;
      i += 1;
    } else if (arg === "--out") {
      parsed.outPath = value;
      i += 1;
    } else if (arg === "--pretty") {
      parsed.pretty = true;
    } else if (arg === "--help" || arg === "-h") {
      throw new Error("usage: npm run telemetry:crash-symbols -- --evidence <evidence.json> [--out report.json] [--pretty]");
    } else {
      throw new Error(`unknown_arg:${arg}`);
    }
  }
  return parsed;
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
  runPhase18CrashSymbolEvidenceCli().then((report) => {
    process.exitCode = report.status === "ready_for_local_symbol_review" ? 0 : 2;
  });
}
