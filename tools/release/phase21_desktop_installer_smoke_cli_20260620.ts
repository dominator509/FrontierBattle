import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import type { Phase21GodotExportExecutionCliReport } from "./phase21_godot_export_execution_cli_20260531";
import type { Phase21PlatformExportTarget } from "./phase21_platform_export_execution_gate_20260526";

export type Phase21DesktopInstallerSmokeTarget = Extract<Phase21PlatformExportTarget, "windows" | "macos" | "linux">;

export interface Phase21DesktopInstallerSmokeReport {
  schemaVersion: "phase21.desktop_installer_smoke.v1";
  authority: "non_canonical_desktop_installer_smoke";
  canonicalAuthority: false;
  settlementAuthority: false;
  releaseApprovalAuthority: false;
  status: "passed" | "blocked";
  exportReportPath: string;
  exportReportHash?: string;
  selectedDesktopTargets: Phase21DesktopInstallerSmokeTarget[];
  coveredDesktopTargets: Phase21DesktopInstallerSmokeTarget[];
  missingDesktopTargets: Phase21DesktopInstallerSmokeTarget[];
  packageCount: number;
  packages: Phase21DesktopInstallerSmokePackage[];
  checks: string[];
  blockers: string[];
  warnings: string[];
  externalEvidenceRequired: string[];
  smokeHash: string;
  reportHash: string;
}

export interface Phase21DesktopInstallerSmokePackage {
  target: Phase21DesktopInstallerSmokeTarget;
  artifactPath: string;
  sha256: string;
  sizeBytes: number;
  packageKind: "windows_export_package" | "macos_export_package" | "linux_export_package";
  unsignedDevProfile: boolean;
  executedExport: boolean;
  smokeTestPassed: boolean;
  localInstallSimulation: "metadata_only_no_os_install";
}

export interface Phase21DesktopInstallerSmokeIo {
  readText(path: string): Promise<string>;
  writeText(path: string, text: string): Promise<void>;
  stdout(text: string): void;
  stderr(text: string): void;
}

interface ParsedArgs {
  exportReportPath?: string;
  outputPath?: string;
  pretty: boolean;
}

const DESKTOP_TARGETS: Phase21DesktopInstallerSmokeTarget[] = ["windows", "macos", "linux"];
const SHA256_PATTERN = /^sha256:[a-f0-9]{64}$/;
const ARTIFACT_PATH_PATTERN = /^build\/exports\/(windows|macos|linux)\/[a-z0-9._/-]+$/;
const USAGE = [
  "Usage: npm run release:desktop-installer-smoke -- --export-report <godot-export.json> [--out <desktop-installer-smoke.json>] [--pretty]",
  "",
  "Builds local desktop installer/package smoke evidence from executed Godot Windows/macOS/Linux export reports.",
].join("\n");

const EXTERNAL_EVIDENCE_REQUIRED = [
  "signed_windows_installer_or_distribution_artifact",
  "signed_macos_artifact_and_notarization",
  "signed_linux_distribution_artifact_if_required_by_channel",
  "real_os_install_launch_uninstall_smoke",
  "store_or_distribution_platform_approval",
] as const;

export async function runPhase21DesktopInstallerSmokeCli(
  args: readonly string[],
  io: Phase21DesktopInstallerSmokeIo = nodeIo,
): Promise<Phase21DesktopInstallerSmokeReport> {
  const parsed = parseArgs(args);
  const report = await buildPhase21DesktopInstallerSmokeReport({ exportReportPath: parsed.exportReportPath }, io);
  const json = `${JSON.stringify(report, null, parsed.pretty ? 2 : 0)}\n`;
  if (parsed.outputPath) await io.writeText(parsed.outputPath, json);
  else io.stdout(json);
  if (report.status !== "passed") {
    io.stderr(`Phase 21 desktop installer smoke blocked: ${report.blockers.join(", ")}\n`);
  }
  return report;
}

export async function buildPhase21DesktopInstallerSmokeReport(
  input: { exportReportPath?: string },
  io: Pick<Phase21DesktopInstallerSmokeIo, "readText">,
): Promise<Phase21DesktopInstallerSmokeReport> {
  const exportReportPath = normalizePath(input.exportReportPath ?? "");
  const checks: string[] = [];
  const blockers: string[] = [];
  const warnings = [
    "desktop_installer_smoke_is_local_metadata_probe_not_os_install_notarization_or_platform_approval",
    "signed_desktop_installers_real_os_smoke_and_distribution_approval_remain_external",
  ];

  if (!exportReportPath) {
    blockers.push("godot_export_report_path_missing");
    return finalizeReport({ exportReportPath, checks, blockers, warnings });
  }

  let exportReportText = "";
  let exportReport: Phase21GodotExportExecutionCliReport | undefined;
  try {
    exportReportText = await io.readText(exportReportPath);
    exportReport = JSON.parse(exportReportText) as Phase21GodotExportExecutionCliReport;
    checks.push("godot_export_report_loaded");
  } catch (error) {
    blockers.push(`godot_export_report_unreadable:${messageFromError(error)}`);
  }

  let selectedDesktopTargets: Phase21DesktopInstallerSmokeTarget[] = [];
  let packages: Phase21DesktopInstallerSmokePackage[] = [];
  if (exportReport) {
    validateExportReport(exportReport, checks, blockers);
    selectedDesktopTargets = DESKTOP_TARGETS.filter((target) => exportReport.selectedTargets.includes(target));
    if (selectedDesktopTargets.length === 0) blockers.push("desktop_export_targets_missing");
    packages = exportReport.artifacts
      .filter((artifact) => DESKTOP_TARGETS.includes(artifact.target as Phase21DesktopInstallerSmokeTarget))
      .map((artifact) => ({
        target: artifact.target as Phase21DesktopInstallerSmokeTarget,
        artifactPath: normalizePath(artifact.artifactPath),
        sha256: artifact.sha256,
        sizeBytes: artifact.sizeBytes,
        packageKind: packageKindForTarget(artifact.target as Phase21DesktopInstallerSmokeTarget),
        unsignedDevProfile: artifact.unsignedDevProfile,
        executedExport: artifact.executedExport,
        smokeTestPassed: artifact.smokeTestPassed,
        localInstallSimulation: "metadata_only_no_os_install" as const,
      }));
    validatePackages(packages, checks, blockers);
  }

  const coveredDesktopTargets = DESKTOP_TARGETS.filter((target) => packages.some((entry) => entry.target === target));
  const missingDesktopTargets = selectedDesktopTargets.filter((target) => !coveredDesktopTargets.includes(target));
  for (const target of missingDesktopTargets) blockers.push(`desktop_installer_package_missing:${target}`);
  if (missingDesktopTargets.length === 0 && selectedDesktopTargets.length > 0) {
    checks.push("desktop_installer_selected_targets_covered");
  }

  return finalizeReport({
    exportReportPath,
    exportReportHash: exportReportText ? sha256Text(exportReportText) : undefined,
    selectedDesktopTargets,
    coveredDesktopTargets,
    missingDesktopTargets,
    packageCount: packages.length,
    packages,
    checks,
    blockers,
    warnings,
  });
}

export function computePhase21DesktopInstallerSmokeHash(
  report:
    | Phase21DesktopInstallerSmokeReport
    | Omit<Phase21DesktopInstallerSmokeReport, "smokeHash" | "reportHash">,
): string {
  const payload = { ...report } as Record<string, unknown>;
  delete payload.smokeHash;
  delete payload.reportHash;
  return sha256Text(stableJson(payload));
}

export function computePhase21DesktopInstallerSmokeReportHash(
  report: Phase21DesktopInstallerSmokeReport | Omit<Phase21DesktopInstallerSmokeReport, "reportHash">,
): string {
  const payload = { ...report } as Record<string, unknown>;
  delete payload.reportHash;
  return sha256Text(stableJson(payload));
}

function validateExportReport(report: Phase21GodotExportExecutionCliReport, checks: string[], blockers: string[]): void {
  if (report.schemaVersion !== "phase21.godot_export_execution_cli.v1") blockers.push("godot_export_report_schema_invalid");
  else checks.push("godot_export_report_schema_valid");
  if (report.authority !== "non_canonical_godot_export_executor") blockers.push("godot_export_report_authority_invalid");
  else checks.push("godot_export_report_authority_bound");
  if (report.canonicalAuthority !== false) blockers.push("godot_export_report_claims_canonical_authority");
  if (report.status !== "passed") blockers.push(`godot_export_report_not_passed:${report.status}`);
  else checks.push("godot_export_report_passed");
  if (report.blockers.length > 0) blockers.push("godot_export_report_has_blockers");
}

function validatePackages(packages: readonly Phase21DesktopInstallerSmokePackage[], checks: string[], blockers: string[]): void {
  if (packages.length === 0) {
    blockers.push("desktop_installer_packages_missing");
    return;
  }
  checks.push("desktop_installer_packages_present");
  for (const item of packages) {
    const prefix = `desktop_installer_package:${item.target}`;
    if (!ARTIFACT_PATH_PATTERN.test(item.artifactPath)) blockers.push(`${prefix}:path_invalid`);
    if (!SHA256_PATTERN.test(item.sha256)) blockers.push(`${prefix}:hash_invalid`);
    if (!Number.isSafeInteger(item.sizeBytes) || item.sizeBytes <= 0) blockers.push(`${prefix}:size_invalid`);
    if (!item.executedExport) blockers.push(`${prefix}:export_not_executed`);
    if (!item.smokeTestPassed) blockers.push(`${prefix}:export_smoke_missing`);
    if (item.executedExport && item.smokeTestPassed && SHA256_PATTERN.test(item.sha256)) {
      checks.push(`desktop_installer_package_bound:${item.target}`);
    }
  }
}

function packageKindForTarget(target: Phase21DesktopInstallerSmokeTarget): Phase21DesktopInstallerSmokePackage["packageKind"] {
  if (target === "windows") return "windows_export_package";
  if (target === "macos") return "macos_export_package";
  return "linux_export_package";
}

function finalizeReport(
  input: Partial<Omit<Phase21DesktopInstallerSmokeReport, "schemaVersion" | "authority" | "canonicalAuthority" | "settlementAuthority" | "releaseApprovalAuthority" | "status" | "externalEvidenceRequired" | "smokeHash" | "reportHash">> & {
    exportReportPath: string;
    checks: string[];
    blockers: string[];
    warnings: string[];
  },
): Phase21DesktopInstallerSmokeReport {
  const withoutHashes = {
    schemaVersion: "phase21.desktop_installer_smoke.v1" as const,
    authority: "non_canonical_desktop_installer_smoke" as const,
    canonicalAuthority: false as const,
    settlementAuthority: false as const,
    releaseApprovalAuthority: false as const,
    status: input.blockers.length === 0 ? "passed" as const : "blocked" as const,
    exportReportPath: input.exportReportPath,
    exportReportHash: input.exportReportHash,
    selectedDesktopTargets: input.selectedDesktopTargets ?? [],
    coveredDesktopTargets: input.coveredDesktopTargets ?? [],
    missingDesktopTargets: input.missingDesktopTargets ?? [],
    packageCount: input.packageCount ?? 0,
    packages: input.packages ?? [],
    checks: input.checks,
    blockers: [...new Set(input.blockers)].sort(),
    warnings: input.warnings,
    externalEvidenceRequired: [...EXTERNAL_EVIDENCE_REQUIRED],
  };
  const smokeHash = computePhase21DesktopInstallerSmokeHash(withoutHashes);
  const withSmokeHash = { ...withoutHashes, smokeHash };
  return {
    ...withSmokeHash,
    reportHash: computePhase21DesktopInstallerSmokeReportHash(withSmokeHash),
  };
}

function parseArgs(args: readonly string[]): ParsedArgs {
  const parsed: ParsedArgs = { pretty: false };
  for (let index = 0; index < args.length; index++) {
    const arg = args[index];
    if (arg === "--help" || arg === "-h") throw new CliUsageError(USAGE);
    if (arg === "--pretty") {
      parsed.pretty = true;
      continue;
    }
    const value = args[index + 1];
    if (!value || value.startsWith("--")) throw new CliUsageError(`Missing value for ${arg}\n\n${USAGE}`);
    if (arg === "--export-report") parsed.exportReportPath = value;
    else if (arg === "--out") parsed.outputPath = value;
    else throw new CliUsageError(`Unknown argument: ${arg}\n\n${USAGE}`);
    index++;
  }
  return parsed;
}

function stableJson(value: unknown): string {
  return JSON.stringify(canonicalizeJson(value));
}

function canonicalizeJson(value: unknown): unknown {
  if (Array.isArray(value)) return value.map((entry) => canonicalizeJson(entry));
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>)
        .filter(([, entry]) => entry !== undefined)
        .sort(([left], [right]) => left.localeCompare(right))
        .map(([key, entry]) => [key, canonicalizeJson(entry)]),
    );
  }
  return value;
}

function sha256Text(text: string): string {
  return `sha256:${createHash("sha256").update(text).digest("hex")}`;
}

function normalizePath(path: string): string {
  return path.replace(/\\/g, "/");
}

function messageFromError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

class CliUsageError extends Error {}

const nodeIo: Phase21DesktopInstallerSmokeIo = {
  readText: (path) => readFile(path, "utf8"),
  writeText: (path, text) => writeFile(path, text, "utf8"),
  stdout: (text) => process.stdout.write(text),
  stderr: (text) => process.stderr.write(text),
};

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  runPhase21DesktopInstallerSmokeCli(process.argv.slice(2)).then(
    (report) => {
      process.exitCode = report.status === "passed" ? 0 : 2;
    },
    (error) => {
      process.stderr.write(`${messageFromError(error)}\n`);
      process.exitCode = error instanceof CliUsageError ? 2 : 1;
    },
  );
}
