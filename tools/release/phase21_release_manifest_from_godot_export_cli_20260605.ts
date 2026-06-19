import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import {
  buildPhase21ReleaseExportManifest,
  type Phase21ReleaseChannel,
  type Phase21ReleaseExportArtifact,
  type Phase21ReleaseExportManifest,
  type Phase21ReleaseExportTarget,
} from "./phase21_release_export_signing_20260531";
import {
  evaluatePhase21GodotRuntimeDependencyEvidence,
  type Phase21GodotExportExecutionCliReport,
} from "./phase21_godot_export_execution_cli_20260531";
import type { Phase21GodotWebExportSmokeReport } from "./phase21_godot_web_export_smoke_cli_20260605";
import type { Phase21OnChainSettlementPackage } from "../settlement/phase21_on_chain_settlement_package_20260531";
import {
  evaluatePhase19LocalSecurityEvidencePackage,
  parsePhase19LocalSecurityEvidencePackage,
} from "../security/phase19_local_security_evidence_package_20260606";

export interface Phase21ReleaseManifestFromGodotExportReport {
  schemaVersion: "phase21.release_manifest_from_godot_export_cli.v1";
  authority: "non_canonical_release_manifest_from_godot_export";
  canonicalAuthority: false;
  status: "ready_for_signature" | "blocked" | "failed";
  godotExportReportPath?: string;
  godotWebSmokeReportPath?: string;
  settlementPackagePath?: string;
  securityEvidencePackagePath?: string;
  manifestOut?: string;
  releaseId?: string;
  version?: string;
  channel?: Phase21ReleaseChannel;
  buildRef?: string;
  chainId?: number;
  artifactCount: number;
  signedTargets: Phase21ReleaseExportTarget[];
  manifestHash?: string;
  manifest?: Phase21ReleaseExportManifest;
  checks: string[];
  blockers: string[];
  warnings: string[];
  reportHash: string;
}

export interface Phase21ReleaseManifestFromGodotExportIo {
  readText(path: string): Promise<string>;
  writeText(path: string, text: string): Promise<void>;
  stdout(text: string): void;
  stderr(text: string): void;
  env: Record<string, string | undefined>;
}

interface ParsedArgs {
  godotExportReportPath?: string;
  godotWebSmokeReportPath?: string;
  settlementPackagePath?: string;
  securityEvidencePackagePath?: string;
  manifestOut?: string;
  reportOut?: string;
  releaseId?: string;
  version?: string;
  channel?: Phase21ReleaseChannel;
  buildRef?: string;
  chainId?: number;
  settlementRegistry?: string;
  titleRegistry?: string;
  signedTargets: Phase21ReleaseExportTarget[];
  pretty: boolean;
}

const TARGETS: Phase21ReleaseExportTarget[] = ["android", "ios", "windows", "macos", "linux", "web"];
const CHANNELS: Phase21ReleaseChannel[] = ["dev", "internal", "alpha", "beta", "release-candidate", "production"];
const USAGE = [
  "Usage: npm run release:manifest-from-godot-export -- --godot-export-report <godot-export.json> [--godot-web-smoke-report <web-smoke.json>] --settlement-package <package.json> --release-id <id> --version <version> --channel <channel> --build-ref <sha> --chain-id <id> --settlement-registry <address> --manifest-out <manifest.json> [--title-registry <address>] [--signed-target <target>] [--out <report.json>] [--pretty]",
  "Optional: --security-evidence-package <phase19-local-security-evidence.json> binds local security evidence into the release manifest.",
  "",
  "Targets: android, ios, windows, macos, linux, web.",
  "Channels: dev, internal, alpha, beta, release-candidate, production.",
  "Environment fallbacks: GODOT_EXPORT_REPORT_JSON, GODOT_WEB_SMOKE_REPORT_JSON, SETTLEMENT_PACKAGE_JSON, PHASE19_SECURITY_EVIDENCE_PACKAGE_JSON, RELEASE_ID, RELEASE_VERSION, RELEASE_CHANNEL, RELEASE_BUILD_REF, RELEASE_CHAIN_ID, SETTLEMENT_REGISTRY_ADDRESS, TITLE_REGISTRY_ADDRESS.",
].join("\n");

export async function runPhase21ReleaseManifestFromGodotExportCli(
  args: readonly string[],
  io: Phase21ReleaseManifestFromGodotExportIo = nodeIo,
): Promise<Phase21ReleaseManifestFromGodotExportReport> {
  const parsed = parseArgs(args, io.env);
  const report = await buildPhase21ReleaseManifestFromGodotExportReport(parsed, io);
  const json = `${JSON.stringify(report, null, parsed.pretty ? 2 : 0)}\n`;
  if (parsed.reportOut) await io.writeText(parsed.reportOut, json);
  else io.stdout(json);
  if (report.status !== "ready_for_signature") {
    io.stderr(`Phase 21 release manifest from Godot export ${report.status}: ${report.blockers.join(", ")}\n`);
  }
  return report;
}

export async function buildPhase21ReleaseManifestFromGodotExportReport(
  input: {
    godotExportReportPath?: string;
    godotWebSmokeReportPath?: string;
    settlementPackagePath?: string;
    securityEvidencePackagePath?: string;
    manifestOut?: string;
    releaseId?: string;
    version?: string;
    channel?: Phase21ReleaseChannel;
    buildRef?: string;
    chainId?: number;
    settlementRegistry?: string;
    titleRegistry?: string;
    signedTargets?: readonly Phase21ReleaseExportTarget[];
  },
  io: Pick<Phase21ReleaseManifestFromGodotExportIo, "readText" | "writeText">,
): Promise<Phase21ReleaseManifestFromGodotExportReport> {
  const checks: string[] = [];
  const blockers: string[] = [];
  const warnings = [
    "release_manifest_from_godot_export_is_not_signing_or_platform_approval",
    "unsigned_or_missing_targets_keep_manifest_blocked_until_external_signing_export_evidence_exists",
  ];

  if (!input.godotExportReportPath) blockers.push("godot_export_report_path_missing");
  if (!input.settlementPackagePath) blockers.push("settlement_package_path_missing");
  if (!input.manifestOut) blockers.push("manifest_output_missing");
  if (!input.releaseId) blockers.push("release_id_missing");
  if (!input.version) blockers.push("release_version_missing");
  if (!input.channel) blockers.push("release_channel_missing");
  if (!input.buildRef) blockers.push("build_ref_missing");
  if (!input.chainId) blockers.push("chain_id_missing");
  if (!input.settlementRegistry) blockers.push("settlement_registry_missing");
  if (blockers.length > 0) return baseReport(input, "blocked", checks, blockers, warnings, [], undefined);

  try {
    const [godotExportText, settlementPackageText, godotWebSmokeText, securityEvidenceText] = await Promise.all([
      io.readText(input.godotExportReportPath as string),
      io.readText(input.settlementPackagePath as string),
      input.godotWebSmokeReportPath ? io.readText(input.godotWebSmokeReportPath) : Promise.resolve(undefined),
      input.securityEvidencePackagePath ? io.readText(input.securityEvidencePackagePath) : Promise.resolve(undefined),
    ]);
    checks.push("godot_export_report_loaded", "settlement_package_loaded");
    if (godotWebSmokeText) checks.push("godot_web_smoke_report_loaded");
    if (securityEvidenceText) checks.push("phase19_security_evidence_package_loaded");
    const godotExportReport = JSON.parse(godotExportText) as Phase21GodotExportExecutionCliReport;
    const godotWebSmokeReport = godotWebSmokeText
      ? (JSON.parse(godotWebSmokeText) as Phase21GodotWebExportSmokeReport)
      : undefined;
    const settlementPackage = JSON.parse(settlementPackageText) as Phase21OnChainSettlementPackage;
    validateGodotExportReport(godotExportReport, blockers, checks);
    validateGodotWebSmokeForManifest(godotExportReport, godotWebSmokeReport, blockers, checks);
    const artifacts = buildReleaseArtifactsFromGodotExport(godotExportReport, new Set(input.signedTargets ?? []), blockers, checks);
    const releaseEvidenceArtifacts = securityEvidenceText
      ? [
          buildSecurityEvidenceArtifact(
            securityEvidenceText,
            input.securityEvidencePackagePath as string,
            blockers,
            checks,
          ),
        ]
      : [];
    const manifest = buildPhase21ReleaseExportManifest({
      releaseId: input.releaseId as string,
      version: input.version as string,
      channel: input.channel as Phase21ReleaseChannel,
      buildRef: input.buildRef as string,
      generatedAtIso: new Date(0).toISOString(),
      chainId: input.chainId as number,
      contractAddresses: {
        settlementRegistry: input.settlementRegistry as string,
        titleRegistry: input.titleRegistry,
      },
      artifacts,
      settlementPackage,
      releaseEvidenceArtifacts,
    });
    blockers.push(...manifest.blockers.map((blocker) => `manifest:${blocker}`));
    if (manifest.blockers.length === 0) checks.push("release_manifest_ready_for_signature_from_godot_export");
    if (input.manifestOut) {
      await io.writeText(input.manifestOut, `${JSON.stringify(manifest, null, 2)}\n`);
      checks.push("release_manifest_from_godot_export_written");
    }
    return baseReport(
      input,
      blockers.length === 0 ? "ready_for_signature" : "blocked",
      checks,
      [...new Set(blockers)].sort(),
      warnings,
      artifacts,
      manifest,
    );
  } catch (error) {
    blockers.push(`release_manifest_from_godot_export_failed:${messageFromError(error)}`);
    return baseReport(input, "failed", checks, blockers, warnings, [], undefined);
  }
}

export function computePhase21ReleaseManifestFromGodotExportReportHash(
  report:
    | Phase21ReleaseManifestFromGodotExportReport
    | Omit<Phase21ReleaseManifestFromGodotExportReport, "reportHash">,
): string {
  const payload = { ...report } as Record<string, unknown>;
  delete payload.reportHash;
  return sha256Text(stableJson(payload));
}

function validateGodotExportReport(
  report: Phase21GodotExportExecutionCliReport,
  blockers: string[],
  checks: string[],
): void {
  if (report.schemaVersion !== "phase21.godot_export_execution_cli.v1") blockers.push("godot_export_report_schema_invalid");
  if (report.canonicalAuthority !== false) blockers.push("godot_export_report_claims_canonical_authority");
  if (report.status !== "passed") blockers.push(`godot_export_report_not_passed:${report.status}`);
  if (report.blockers.length > 0) blockers.push("godot_export_report_has_blockers");
  if (report.productionSceneEvidence?.blockers.length) blockers.push("godot_export_production_scene_evidence_has_blockers");
  if (!report.productionSceneEvidence?.contentManifestSha256) blockers.push("godot_export_production_scene_manifest_hash_missing");
  else checks.push("godot_export_production_scene_manifest_hash_bound");
  const runtimeDependencyEvaluation = evaluatePhase21GodotRuntimeDependencyEvidence(report.productionSceneEvidence?.runtimeDependencies);
  blockers.push(...runtimeDependencyEvaluation.blockers);
  checks.push(...runtimeDependencyEvaluation.checks);
  if (!report.preExportSmoke || report.preExportSmoke.blockers.length > 0) blockers.push("godot_export_pre_export_smoke_missing_or_blocked");
  else checks.push("godot_export_pre_export_smoke_bound");
}

function validateGodotWebSmokeForManifest(
  godotExportReport: Phase21GodotExportExecutionCliReport,
  godotWebSmokeReport: Phase21GodotWebExportSmokeReport | undefined,
  blockers: string[],
  checks: string[],
): void {
  const webArtifact = godotExportReport.artifacts.find((artifact) => artifact.target === "web");
  if (!webArtifact) return;
  if (!godotWebSmokeReport) {
    blockers.push("godot_web_smoke_report_required_for_web_artifact");
    return;
  }
  if (godotWebSmokeReport.schemaVersion !== "phase21.godot_web_export_smoke.v1") {
    blockers.push("godot_web_smoke_report_schema_invalid");
  }
  if (godotWebSmokeReport.canonicalAuthority !== false) blockers.push("godot_web_smoke_report_claims_canonical_authority");
  if (godotWebSmokeReport.status !== "passed") blockers.push(`godot_web_smoke_report_not_passed:${godotWebSmokeReport.status}`);
  if (godotWebSmokeReport.blockers.length > 0) blockers.push("godot_web_smoke_report_has_blockers");
  if (godotWebSmokeReport.probes.length < 9) blockers.push("godot_web_smoke_probe_count_incomplete");
  if (godotWebSmokeReport.probes.some((probe) => !probe.passed)) blockers.push("godot_web_smoke_probe_failed");
  if (!godotWebSmokeReport.probes.some((probe) => probe.path === "/index.html" && probe.passed)) {
    blockers.push("godot_web_smoke_index_html_probe_missing");
  }
  if (!godotWebSmokeReport.probes.some((probe) => probe.path === "/index.wasm" && probe.passed)) {
    blockers.push("godot_web_smoke_wasm_probe_missing");
  }
  const smokeIndexHtmlPath = `${godotWebSmokeReport.webRoot ?? ""}/index.html`.replace(/\\/g, "/");
  if (!smokeIndexHtmlPath.endsWith(webArtifact.artifactPath.replace(/\\/g, "/"))) {
    blockers.push("godot_web_smoke_root_does_not_match_export_artifact");
  }
  if (!blockers.some((blocker) => blocker.startsWith("godot_web_smoke_"))) {
    checks.push("godot_web_smoke_bound_to_release_manifest");
  }
}

function buildReleaseArtifactsFromGodotExport(
  report: Phase21GodotExportExecutionCliReport,
  signedTargets: ReadonlySet<Phase21ReleaseExportTarget>,
  blockers: string[],
  checks: string[],
): Phase21ReleaseExportArtifact[] {
  const artifacts: Phase21ReleaseExportArtifact[] = [];
  for (const artifact of report.artifacts) {
    if (!TARGETS.includes(artifact.target)) continue;
    if (!Number.isSafeInteger(artifact.sizeBytes) || artifact.sizeBytes <= 0) {
      blockers.push(`godot_export_artifact_size_invalid:${artifact.target}`);
    }
    artifacts.push({
      target: artifact.target,
      artifactPath: artifact.artifactPath,
      sha256: artifact.sha256,
      sizeBytes: artifact.sizeBytes,
      signed: signedTargets.has(artifact.target),
    });
  }
  if (artifacts.length > 0) checks.push("godot_export_artifacts_mapped_to_release_manifest");
  return artifacts;
}

function buildSecurityEvidenceArtifact(
  securityEvidenceText: string,
  securityEvidencePackagePath: string,
  blockers: string[],
  checks: string[],
) {
  const parsed = parsePhase19LocalSecurityEvidencePackage(securityEvidenceText);
  const report = evaluatePhase19LocalSecurityEvidencePackage(parsed, securityEvidencePackagePath);
  if (report.status !== "passed") blockers.push(`phase19_security_evidence_package_not_passed:${report.status}`);
  if (report.blockers.length > 0) blockers.push("phase19_security_evidence_package_has_blockers");
  if (report.canonicalAuthority !== false) blockers.push("phase19_security_evidence_claims_canonical_authority");
  if (report.settlementAuthority !== false) blockers.push("phase19_security_evidence_claims_settlement_authority");
  if (report.auditAuthority !== false) blockers.push("phase19_security_evidence_claims_audit_authority");
  if (report.releaseApprovalAuthority !== false) blockers.push("phase19_security_evidence_claims_release_approval");
  if (!report.coveredEvidenceCategories.includes("chunk_streaming_telemetry_stress")) {
    blockers.push("phase19_security_evidence_missing_chunk_telemetry_stress");
  }
  if (!report.coveredEvidenceCategories.includes("minimap_render_telemetry")) {
    blockers.push("phase19_security_evidence_missing_minimap_render_telemetry");
  }
  if (!report.coveredEvidenceCategories.includes("visual_surface_telemetry")) {
    blockers.push("phase19_security_evidence_missing_visual_surface_telemetry");
  }
  if (!report.coveredEvidenceCategories.includes("host_abuse_reputation_rehearsal")) {
    blockers.push("phase19_security_evidence_missing_host_abuse_reputation_rehearsal");
  }
  if (!blockers.some((blocker) => blocker.startsWith("phase19_security_evidence"))) {
    checks.push("phase19_security_evidence_package_validated_for_release_manifest");
  }
  return {
    artifactId: report.packageId ?? "phase19-local-security-evidence",
    artifactKind: "phase19_local_security_evidence" as const,
    artifactPath: securityEvidencePackagePath.replace(/\\/g, "/"),
    sha256: report.packageHash ?? `sha256:${"0".repeat(64)}`,
    authority: "release_evidence_not_release_approval" as const,
  };
}

function baseReport(
  input: {
    godotExportReportPath?: string;
    godotWebSmokeReportPath?: string;
    settlementPackagePath?: string;
    securityEvidencePackagePath?: string;
    manifestOut?: string;
    releaseId?: string;
    version?: string;
    channel?: Phase21ReleaseChannel;
    buildRef?: string;
    chainId?: number;
    signedTargets?: readonly Phase21ReleaseExportTarget[];
  },
  status: Phase21ReleaseManifestFromGodotExportReport["status"],
  checks: string[],
  blockers: string[],
  warnings: string[],
  artifacts: readonly Phase21ReleaseExportArtifact[],
  manifest?: Phase21ReleaseExportManifest,
): Phase21ReleaseManifestFromGodotExportReport {
  return finalizeReport({
    schemaVersion: "phase21.release_manifest_from_godot_export_cli.v1",
    authority: "non_canonical_release_manifest_from_godot_export",
    canonicalAuthority: false,
    status,
    godotExportReportPath: input.godotExportReportPath,
    godotWebSmokeReportPath: input.godotWebSmokeReportPath,
    settlementPackagePath: input.settlementPackagePath,
    securityEvidencePackagePath: input.securityEvidencePackagePath,
    manifestOut: input.manifestOut,
    releaseId: input.releaseId,
    version: input.version,
    channel: input.channel,
    buildRef: input.buildRef,
    chainId: input.chainId,
    artifactCount: artifacts.length,
    signedTargets: [...(input.signedTargets ?? [])],
    manifestHash: manifest?.manifestHash,
    manifest,
    checks,
    blockers,
    warnings,
  });
}

function finalizeReport(
  report: Omit<Phase21ReleaseManifestFromGodotExportReport, "reportHash">,
): Phase21ReleaseManifestFromGodotExportReport {
  return {
    ...report,
    reportHash: computePhase21ReleaseManifestFromGodotExportReportHash(report),
  };
}

function parseArgs(args: readonly string[], env: Record<string, string | undefined>): ParsedArgs {
  const parsed: ParsedArgs = {
    godotExportReportPath: env.GODOT_EXPORT_REPORT_JSON,
    godotWebSmokeReportPath: env.GODOT_WEB_SMOKE_REPORT_JSON,
    settlementPackagePath: env.SETTLEMENT_PACKAGE_JSON,
    securityEvidencePackagePath: env.PHASE19_SECURITY_EVIDENCE_PACKAGE_JSON,
    releaseId: env.RELEASE_ID,
    version: env.RELEASE_VERSION,
    channel: parseOptionalChannel(env.RELEASE_CHANNEL),
    buildRef: env.RELEASE_BUILD_REF,
    chainId: env.RELEASE_CHAIN_ID ? Number(env.RELEASE_CHAIN_ID) : undefined,
    settlementRegistry: env.SETTLEMENT_REGISTRY_ADDRESS,
    titleRegistry: env.TITLE_REGISTRY_ADDRESS,
    signedTargets: [],
    pretty: false,
  };
  for (let index = 0; index < args.length; index++) {
    const arg = args[index];
    if (arg === "--help" || arg === "-h") throw new CliUsageError(USAGE);
    if (arg === "--pretty") {
      parsed.pretty = true;
      continue;
    }
    const value = args[index + 1];
    if (!value || value.startsWith("--")) throw new CliUsageError(`Missing value for ${arg}\n\n${USAGE}`);
    if (arg === "--godot-export-report") parsed.godotExportReportPath = value;
    else if (arg === "--godot-web-smoke-report") parsed.godotWebSmokeReportPath = value;
    else if (arg === "--settlement-package") parsed.settlementPackagePath = value;
    else if (arg === "--security-evidence-package") parsed.securityEvidencePackagePath = value;
    else if (arg === "--release-id") parsed.releaseId = value;
    else if (arg === "--version") parsed.version = value;
    else if (arg === "--channel") parsed.channel = parseChannel(value);
    else if (arg === "--build-ref") parsed.buildRef = value;
    else if (arg === "--chain-id") parsed.chainId = Number(value);
    else if (arg === "--settlement-registry") parsed.settlementRegistry = value;
    else if (arg === "--title-registry") parsed.titleRegistry = value;
    else if (arg === "--signed-target") parsed.signedTargets.push(parseTarget(value));
    else if (arg === "--manifest-out") parsed.manifestOut = value;
    else if (arg === "--out") parsed.reportOut = value;
    else throw new CliUsageError(`Unknown argument: ${arg}\n\n${USAGE}`);
    index++;
  }
  return parsed;
}

function parseOptionalChannel(value: string | undefined): Phase21ReleaseChannel | undefined {
  return value ? parseChannel(value) : undefined;
}

function parseChannel(value: string): Phase21ReleaseChannel {
  if (CHANNELS.includes(value as Phase21ReleaseChannel)) return value as Phase21ReleaseChannel;
  throw new CliUsageError(`Unknown release channel: ${value}`);
}

function parseTarget(value: string): Phase21ReleaseExportTarget {
  if (TARGETS.includes(value as Phase21ReleaseExportTarget)) return value as Phase21ReleaseExportTarget;
  throw new CliUsageError(`Unknown signed target: ${value}`);
}

function messageFromError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function sha256Text(text: string): string {
  return `sha256:${createHash("sha256").update(text).digest("hex")}`;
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

class CliUsageError extends Error {}

const nodeIo: Phase21ReleaseManifestFromGodotExportIo = {
  readText: (path) => readFile(path, "utf8"),
  writeText: (path, text) => writeFile(path, text, "utf8"),
  stdout: (text) => process.stdout.write(text),
  stderr: (text) => process.stderr.write(text),
  env: process.env,
};

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  runPhase21ReleaseManifestFromGodotExportCli(process.argv.slice(2)).then(
    (report) => {
      process.exitCode = report.status === "ready_for_signature" ? 0 : 2;
    },
    (error) => {
      process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
      process.exitCode = error instanceof CliUsageError ? 2 : 1;
    },
  );
}
