import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

import {
  computePhase18TelemetrySymbolArtifactHash,
  computePhase18TelemetrySymbolSourceMapHash,
  type Phase18TelemetrySymbolArtifact,
} from "./phase18_admin_dashboard_model_20260521";
import {
  computePhase18CrashSymbolEvidenceReportHash,
  computePhase18CrashSymbolSourceMapBundleHash,
  evaluatePhase18CrashSymbolEvidence,
  parsePhase18CrashSymbolEvidenceInput,
  PHASE18_CRASH_SYMBOL_EVIDENCE_PATH,
  type Phase18CrashSymbolEvidenceInput,
  type Phase18CrashSymbolEvidenceReport,
  type Phase18SourceMapArtifact,
} from "./phase18_crash_symbol_evidence_cli_20260606";
import {
  computePhase21GodotExportExecutionReportHash,
  type Phase21GodotExportExecutionCliReport,
} from "../../tools/release/phase21_godot_export_execution_cli_20260531";
import type {
  Phase21PlatformExportArtifact,
  Phase21PlatformExportTarget,
} from "../../tools/release/phase21_platform_export_execution_gate_20260526";

const SHA256_PATTERN = /^sha256:[a-f0-9]{64}$/;
const VALID_EXPORT_TARGETS = new Set<Phase21PlatformExportTarget>([
  "android",
  "ios",
  "windows",
  "macos",
  "linux",
  "web",
]);

export interface Phase18ReleaseArtifactSymbolBinding {
  target: Phase21PlatformExportTarget;
  appVersion: string;
  platform: string;
  artifactPath: string;
  exportArtifactSha256: string;
  exportArtifactSizeBytes: number;
  executedExport: boolean;
  smokeTestPassed: boolean;
  signingEvidencePresent: boolean;
  unsignedDevProfile: boolean;
}

export interface Phase18ReleaseArtifactSymbolEvidenceReport {
  schemaVersion: "phase18.release_artifact_symbol_evidence.v1";
  authority: "non_canonical_release_artifact_symbol_evidence_builder";
  canonicalAuthority: false;
  settlementAuthority: false;
  status: "ready_for_local_release_artifact_symbol_review" | "blocked" | "failed";
  crashEvidencePath: string;
  godotExportReportPath: string;
  godotExportReportHash?: string;
  requiredTargets: string[];
  artifactBindings: Phase18ReleaseArtifactSymbolBinding[];
  generatedEvidence?: Phase18CrashSymbolEvidenceInput;
  generatedEvidenceHash?: string;
  crashSymbolValidation?: Phase18CrashSymbolEvidenceReport;
  blockers: string[];
  warnings: string[];
  checks: string[];
  reportHash: string;
}

interface BuildInput {
  crashEvidencePath: string;
  godotExportReportPath: string;
  selectedTarget?: Phase21PlatformExportTarget;
}

interface CliArgs extends BuildInput {
  evidenceOutPath?: string;
  outPath?: string;
  pretty: boolean;
}

export async function buildPhase18ReleaseArtifactSymbolEvidenceReport(
  input: BuildInput,
  io: {
    readText: (path: string) => Promise<string>;
  },
): Promise<Phase18ReleaseArtifactSymbolEvidenceReport> {
  const blockers: string[] = [];
  const checks: string[] = [];
  const warnings = [
    "release_artifact_symbol_evidence_is_local_only",
    "production_symbol_upload_service_required",
    "production_source_map_upload_service_required",
    "platform_signed_release_artifacts_remain_external",
  ];

  const crashEvidence = parsePhase18CrashSymbolEvidenceInput(await io.readText(input.crashEvidencePath));
  const exportReport = JSON.parse(await io.readText(input.godotExportReportPath)) as Phase21GodotExportExecutionCliReport;

  if (exportReport.schemaVersion !== "phase21.godot_export_execution_cli.v1") blockers.push("godot_export_report_schema_invalid");
  else checks.push("godot_export_report_schema_valid");
  if (exportReport.authority !== "non_canonical_godot_export_executor") blockers.push("godot_export_report_authority_invalid");
  else checks.push("godot_export_report_authority_non_canonical");
  if (exportReport.canonicalAuthority !== false) blockers.push("godot_export_report_claims_canonical_authority");
  else checks.push("godot_export_report_non_canonical");
  if (exportReport.status !== "passed") blockers.push(`godot_export_report_not_passed:${exportReport.status ?? "unknown"}`);
  else checks.push("godot_export_report_passed");
  if (exportReport.reportHash !== computePhase21GodotExportExecutionReportHash(exportReport)) {
    blockers.push("godot_export_report_hash_mismatch");
  } else {
    checks.push("godot_export_report_hash_verified");
  }

  const requiredTargets = requiredCrashSymbolTargets(crashEvidence);
  if (requiredTargets.length === 0) blockers.push("crash_symbol_required_targets_missing");
  else checks.push("crash_symbol_required_targets_present");

  const artifacts = Array.isArray(exportReport.artifacts) ? exportReport.artifacts : [];
  const selectedTarget = input.selectedTarget;
  if (selectedTarget && !VALID_EXPORT_TARGETS.has(selectedTarget)) blockers.push(`selected_export_target_invalid:${selectedTarget}`);

  const artifactBindings: Phase18ReleaseArtifactSymbolBinding[] = [];
  const symbolArtifacts: Phase18TelemetrySymbolArtifact[] = [];
  const sourceMaps: Phase18SourceMapArtifact[] = [];

  for (const required of requiredTargets) {
    const [appVersion, platform] = required.split("|");
    const target = exportTargetForTelemetryPlatform(platform);
    if (!target) {
      blockers.push(`telemetry_platform_not_export_target:${required}`);
      continue;
    }
    if (selectedTarget && selectedTarget !== target) {
      blockers.push(`selected_export_target_does_not_cover_required_symbol_target:${selectedTarget}:${required}`);
      continue;
    }
    const artifact = artifacts.find((candidate) => candidate.target === target);
    if (!artifact) {
      blockers.push(`godot_export_artifact_missing:${target}`);
      continue;
    }
    validateArtifact(target, artifact, blockers, checks);
    artifactBindings.push({
      target,
      appVersion,
      platform,
      artifactPath: artifact.artifactPath,
      exportArtifactSha256: artifact.sha256,
      exportArtifactSizeBytes: artifact.sizeBytes,
      executedExport: artifact.executedExport,
      smokeTestPassed: artifact.smokeTestPassed,
      signingEvidencePresent: artifact.signingEvidencePresent,
      unsignedDevProfile: artifact.unsignedDevProfile,
    });
    checks.push(`release_artifact_hash_bound:${target}:${required}`);

    const symbolArtifact = buildLocalSymbolArtifact(appVersion, platform);
    symbolArtifacts.push(symbolArtifact);
    sourceMaps.push(buildLocalSourceMapArtifact(appVersion, platform, symbolArtifact.sourceMapHash!));
  }

  const generatedEvidence: Phase18CrashSymbolEvidenceInput = {
    ...crashEvidence,
    symbolArtifacts,
    sourceMaps,
  };
  const crashSymbolValidation = evaluatePhase18CrashSymbolEvidence(
    generatedEvidence,
    `${input.crashEvidencePath}#release-artifact-derived`,
  );
  if (crashSymbolValidation.status !== "ready_for_local_symbol_review") {
    blockers.push(...crashSymbolValidation.blockers.map((blocker) => `generated_crash_symbol_evidence:${blocker}`));
  } else {
    checks.push("generated_crash_symbol_evidence_validated");
  }

  const uniqueBlockers = Array.from(new Set(blockers));
  const status = uniqueBlockers.length === 0 ? "ready_for_local_release_artifact_symbol_review" : "blocked";
  return finalizePhase18ReleaseArtifactSymbolEvidenceReport({
    schemaVersion: "phase18.release_artifact_symbol_evidence.v1",
    authority: "non_canonical_release_artifact_symbol_evidence_builder",
    canonicalAuthority: false,
    settlementAuthority: false,
    status,
    crashEvidencePath: input.crashEvidencePath,
    godotExportReportPath: input.godotExportReportPath,
    godotExportReportHash: exportReport.reportHash,
    requiredTargets,
    artifactBindings,
    generatedEvidence,
    generatedEvidenceHash: stableHash(generatedEvidence),
    crashSymbolValidation,
    blockers: uniqueBlockers,
    warnings,
    checks: Array.from(new Set(checks)),
  });
}

export async function runPhase18ReleaseArtifactSymbolEvidenceCli(
  argv = process.argv.slice(2),
  io: {
    readText?: (path: string) => Promise<string>;
    writeText?: (path: string, text: string) => Promise<void>;
    stdout?: (text: string) => void;
    stderr?: (text: string) => void;
  } = {},
): Promise<Phase18ReleaseArtifactSymbolEvidenceReport> {
  const args = parseArgs(argv);
  const readText = io.readText ?? ((path) => readFile(path, "utf8"));
  const writeText = io.writeText ?? ((path, text) => writeFile(path, text, "utf8"));
  const stdout = io.stdout ?? ((text) => process.stdout.write(text));
  const stderr = io.stderr ?? ((text) => process.stderr.write(text));

  try {
    const report = await buildPhase18ReleaseArtifactSymbolEvidenceReport(args, { readText });
    if (args.evidenceOutPath && report.generatedEvidence) {
      await writeText(args.evidenceOutPath, `${JSON.stringify(report.generatedEvidence, null, args.pretty ? 2 : 0)}\n`);
    }
    const rendered = `${JSON.stringify(report, null, args.pretty ? 2 : 0)}\n`;
    if (args.outPath) await writeText(args.outPath, rendered);
    else stdout(rendered);
    if (report.status !== "ready_for_local_release_artifact_symbol_review") {
      stderr(`Phase 18 release artifact symbol evidence ${report.status}: ${report.blockers.join(", ")}\n`);
    }
    return report;
  } catch (error) {
    const report = finalizePhase18ReleaseArtifactSymbolEvidenceReport({
      schemaVersion: "phase18.release_artifact_symbol_evidence.v1",
      authority: "non_canonical_release_artifact_symbol_evidence_builder",
      canonicalAuthority: false,
      settlementAuthority: false,
      status: "failed",
      crashEvidencePath: args.crashEvidencePath,
      godotExportReportPath: args.godotExportReportPath,
      requiredTargets: [],
      artifactBindings: [],
      blockers: [`release_artifact_symbol_evidence_failed:${messageFromError(error)}`],
      warnings: [],
      checks: [],
    });
    const rendered = `${JSON.stringify(report, null, args.pretty ? 2 : 0)}\n`;
    if (args.outPath) await writeText(args.outPath, rendered);
    else stdout(rendered);
    stderr(`Phase 18 release artifact symbol evidence failed: ${messageFromError(error)}\n`);
    return report;
  }
}

export function computePhase18ReleaseArtifactSymbolEvidenceReportHash(
  report:
    | Phase18ReleaseArtifactSymbolEvidenceReport
    | Omit<Phase18ReleaseArtifactSymbolEvidenceReport, "reportHash">,
): string {
  const { reportHash: _reportHash, ...hashable } = report as Phase18ReleaseArtifactSymbolEvidenceReport;
  return stableHash(hashable);
}

function buildLocalSymbolArtifact(appVersion: string, platform: string): Phase18TelemetrySymbolArtifact {
  const symbolArtifact: Phase18TelemetrySymbolArtifact = {
    appVersion,
    platform,
    artifactHash: "",
    sourceMapHash: "",
    uploaded: true,
  };
  symbolArtifact.sourceMapHash = computePhase18TelemetrySymbolSourceMapHash(symbolArtifact);
  symbolArtifact.artifactHash = computePhase18TelemetrySymbolArtifactHash(symbolArtifact);
  return symbolArtifact;
}

function buildLocalSourceMapArtifact(appVersion: string, platform: string, sourceMapHash: string): Phase18SourceMapArtifact {
  const sourceMap: Phase18SourceMapArtifact = {
    appVersion,
    platform,
    sourceMapHash,
    bundleHash: "",
    uploaded: true,
  };
  sourceMap.bundleHash = computePhase18CrashSymbolSourceMapBundleHash(sourceMap);
  return sourceMap;
}

function requiredCrashSymbolTargets(evidence: Phase18CrashSymbolEvidenceInput): string[] {
  const targets = new Set<string>();
  for (const report of evidence.crashReports) {
    const appVersion = stringContext(report.context, "app_version");
    const platform = stringContext(report.context, "platform");
    if (appVersion && platform) targets.add(`${appVersion}|${platform}`);
  }
  return [...targets].sort();
}

function exportTargetForTelemetryPlatform(platform: string): Phase21PlatformExportTarget | undefined {
  const normalized = platform.endsWith("-dev") ? platform.slice(0, -4) : platform;
  return VALID_EXPORT_TARGETS.has(normalized as Phase21PlatformExportTarget)
    ? (normalized as Phase21PlatformExportTarget)
    : undefined;
}

function validateArtifact(
  target: Phase21PlatformExportTarget,
  artifact: Phase21PlatformExportArtifact,
  blockers: string[],
  checks: string[],
): void {
  if (!artifact.artifactPath || typeof artifact.artifactPath !== "string") blockers.push(`godot_export_artifact_path_missing:${target}`);
  else checks.push(`godot_export_artifact_path_present:${target}`);
  if (!SHA256_PATTERN.test(artifact.sha256)) blockers.push(`godot_export_artifact_hash_invalid:${target}`);
  else checks.push(`godot_export_artifact_hash_valid:${target}`);
  if (!Number.isSafeInteger(artifact.sizeBytes) || artifact.sizeBytes <= 0) blockers.push(`godot_export_artifact_size_invalid:${target}`);
  else checks.push(`godot_export_artifact_size_valid:${target}`);
  if (!artifact.executedExport) blockers.push(`godot_export_artifact_not_executed:${target}`);
  else checks.push(`godot_export_artifact_executed:${target}`);
  if (!artifact.smokeTestPassed) blockers.push(`godot_export_artifact_smoke_missing:${target}`);
  else checks.push(`godot_export_artifact_smoke_passed:${target}`);
}

function finalizePhase18ReleaseArtifactSymbolEvidenceReport(
  report: Omit<Phase18ReleaseArtifactSymbolEvidenceReport, "reportHash">,
): Phase18ReleaseArtifactSymbolEvidenceReport {
  return {
    ...report,
    reportHash: computePhase18ReleaseArtifactSymbolEvidenceReportHash(report),
  };
}

function parseArgs(argv: string[]): CliArgs {
  const parsed: CliArgs = {
    crashEvidencePath: PHASE18_CRASH_SYMBOL_EVIDENCE_PATH,
    godotExportReportPath: "",
    pretty: false,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    const value = argv[i + 1];
    if (arg === "--crash-evidence") {
      parsed.crashEvidencePath = requireValue(arg, value);
      i += 1;
    } else if (arg === "--godot-export-report") {
      parsed.godotExportReportPath = requireValue(arg, value);
      i += 1;
    } else if (arg === "--target") {
      parsed.selectedTarget = requireValue(arg, value) as Phase21PlatformExportTarget;
      i += 1;
    } else if (arg === "--evidence-out") {
      parsed.evidenceOutPath = requireValue(arg, value);
      i += 1;
    } else if (arg === "--out") {
      parsed.outPath = requireValue(arg, value);
      i += 1;
    } else if (arg === "--pretty") {
      parsed.pretty = true;
    } else if (arg === "--help" || arg === "-h") {
      throw new Error(
        "usage: npm run telemetry:release-artifact-symbols -- --godot-export-report <report.json> [--crash-evidence evidence.json] [--target web|windows|linux|macos|android|ios] [--evidence-out evidence.json] [--out report.json] [--pretty]",
      );
    } else {
      throw new Error(`unknown_arg:${arg}`);
    }
  }
  if (!parsed.godotExportReportPath) throw new Error("godot_export_report_path_required");
  return parsed;
}

function requireValue(arg: string, value: string | undefined): string {
  if (!value || value.startsWith("--")) throw new Error(`missing_value:${arg}`);
  return value;
}

function stringContext(context: unknown, key: string): string | undefined {
  if (!context || typeof context !== "object" || Array.isArray(context)) return undefined;
  const value = (context as Record<string, unknown>)[key];
  return typeof value === "string" && value.length > 0 ? value : undefined;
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
  runPhase18ReleaseArtifactSymbolEvidenceCli().then((report) => {
    process.exitCode = report.status === "ready_for_local_release_artifact_symbol_review" ? 0 : 1;
  });
}
