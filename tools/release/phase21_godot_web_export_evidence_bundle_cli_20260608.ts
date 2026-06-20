import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import type {
  Phase21GodotExportExecutionCliReport,
  Phase21GodotSupportingExportArtifact,
} from "./phase21_godot_export_execution_cli_20260531";
import type {
  Phase21GodotWebExportProbe,
  Phase21GodotWebExportSmokeReport,
} from "./phase21_godot_web_export_smoke_cli_20260605";
import type { Phase21GodotWebBrowserSmokeReport } from "./phase21_godot_web_browser_smoke_cli_20260605";
import {
  computePhase21GodotWebBrowserMatrixSmokeReportHash,
  type Phase21GodotWebBrowserMatrixSmokeReport,
} from "./phase21_godot_web_browser_matrix_smoke_cli_20260620";

export interface Phase21GodotWebExportEvidenceBundleReport {
  schemaVersion: "phase21.godot_web_export_evidence_bundle.v1";
  authority: "non_canonical_godot_web_export_evidence_bundle";
  canonicalAuthority: false;
  settlementAuthority: false;
  releaseApprovalAuthority: false;
  status: "ready_for_web_export_review" | "blocked";
  exportReportPath: string;
  webSmokeReportPath: string;
  webBrowserSmokeReportPath?: string;
  webBrowserMatrixReportPath?: string;
  exportReportHash?: string;
  webSmokeReportHash?: string;
  webBrowserSmokeReportHash?: string;
  webBrowserMatrixReportHash?: string;
  webArtifact?: Phase21GodotWebExportEvidenceArtifact;
  supportingArtifacts: Phase21GodotWebExportEvidenceArtifact[];
  smokeProbeCount: number;
  smokeProbeHash?: string;
  browserSmokePageHash?: string;
  browserSmoke?: Phase21GodotWebBrowserEvidence;
  browserMatrixSmokeHash?: string;
  browserMatrix?: Phase21GodotWebBrowserMatrixEvidence;
  localServer?: {
    urlRedacted: string;
    crossOriginOpenerPolicy?: string;
    crossOriginEmbedderPolicy?: string;
  };
  checks: string[];
  blockers: string[];
  warnings: string[];
  externalEvidenceRequired: string[];
  evidenceBundleHash: string;
  reportHash: string;
}

export interface Phase21GodotWebExportEvidenceArtifact {
  role: "web_index_html" | Phase21GodotSupportingExportArtifact["role"];
  artifactPath: string;
  sha256: string;
  sizeBytes: number;
  smokeProbePath?: string;
}

export interface Phase21GodotWebBrowserEvidence {
  statusCode: number;
  readyState: string;
  scriptCount: number;
  canvasCount: number;
  bodyTextLength: number;
  consoleErrorCount: number;
  pageErrorCount: number;
  pageUrlRedacted: string;
  localServerUrlRedacted?: string;
  browserExecutablePathRedacted?: string;
}

export interface Phase21GodotWebBrowserMatrixEvidence {
  enabledProfileCount: number;
  requiredProfileCount: number;
  passedProfileCount: number;
  failedProfileCount: number;
  coveredBrowserFamilies: string[];
  profileReportHashes: string[];
}

export interface Phase21GodotWebExportEvidenceBundleIo {
  readText(path: string): Promise<string>;
  writeText(path: string, text: string): Promise<void>;
  stdout(text: string): void;
  stderr(text: string): void;
}

interface ParsedArgs {
  exportReportPath?: string;
  webSmokeReportPath?: string;
  webBrowserSmokeReportPath?: string;
  webBrowserMatrixReportPath?: string;
  outputPath?: string;
  pretty: boolean;
}

const USAGE = [
  "Usage: npm run release:godot-web-evidence -- --export-report <godot-export.json> --web-smoke-report <web-smoke.json> [--web-browser-smoke-report <browser-smoke.json>] [--web-browser-matrix-report <browser-matrix.json>] [--out <report.json>] [--pretty]",
  "",
  "Bundles executed local Godot Web export evidence, local HTTP smoke evidence, and optional local browser/matrix smoke evidence without granting release, store, canon, or settlement authority.",
].join("\n");

const REQUIRED_WEB_SUPPORTING_ROLES: Phase21GodotSupportingExportArtifact["role"][] = [
  "web_runtime_js",
  "web_runtime_wasm",
  "web_resource_pack",
  "web_audio_worklet",
  "web_audio_position_worklet",
  "web_icon",
  "web_apple_touch_icon",
  "web_splash_image",
];

const EXTERNAL_EVIDENCE_REQUIRED = [
  "production_signing_key_custody",
  "signed_or_notarized_web_release_artifact",
  "real_browser_device_matrix_smoke",
  "platform_policy_review",
  "store_or_distribution_approval",
  "production_release_approval",
  "legal_privacy_security_approval",
] as const;

export async function runPhase21GodotWebExportEvidenceBundleCli(
  args: readonly string[],
  io: Phase21GodotWebExportEvidenceBundleIo = nodeIo,
): Promise<Phase21GodotWebExportEvidenceBundleReport> {
  const parsed = parseArgs(args);
  const report = await buildPhase21GodotWebExportEvidenceBundleReport(
    {
      exportReportPath: parsed.exportReportPath,
      webSmokeReportPath: parsed.webSmokeReportPath,
      webBrowserSmokeReportPath: parsed.webBrowserSmokeReportPath,
      webBrowserMatrixReportPath: parsed.webBrowserMatrixReportPath,
    },
    io,
  );
  const json = `${JSON.stringify(report, null, parsed.pretty ? 2 : 0)}\n`;
  if (parsed.outputPath) await io.writeText(parsed.outputPath, json);
  else io.stdout(json);
  if (report.status !== "ready_for_web_export_review") {
    io.stderr(`Phase 21 Godot Web export evidence blocked: ${report.blockers.join(", ")}\n`);
  }
  return report;
}

export async function buildPhase21GodotWebExportEvidenceBundleReport(
  input: {
    exportReportPath?: string;
    webSmokeReportPath?: string;
    webBrowserSmokeReportPath?: string;
    webBrowserMatrixReportPath?: string;
  },
  io: Pick<Phase21GodotWebExportEvidenceBundleIo, "readText">,
): Promise<Phase21GodotWebExportEvidenceBundleReport> {
  const exportReportPath = normalizePath(input.exportReportPath ?? "");
  const webSmokeReportPath = normalizePath(input.webSmokeReportPath ?? "");
  const webBrowserSmokeReportPath = normalizePath(input.webBrowserSmokeReportPath ?? "");
  const webBrowserMatrixReportPath = normalizePath(input.webBrowserMatrixReportPath ?? "");
  const checks: string[] = [];
  const blockers: string[] = [];
  const warnings = [
    "godot_web_export_evidence_is_local_unsigned_artifact_review_not_release_approval",
    "signed_platform_artifacts_and_platform_approval_remain_external",
    "local_browser_smoke_is_not_real_device_matrix_or_platform_approval",
  ];

  if (!exportReportPath) blockers.push("godot_export_report_path_missing");
  if (!webSmokeReportPath) blockers.push("godot_web_smoke_report_path_missing");
  if (blockers.length > 0) {
    return finalizeReport({
      exportReportPath,
      webSmokeReportPath,
      webBrowserSmokeReportPath: webBrowserSmokeReportPath || undefined,
      webBrowserMatrixReportPath: webBrowserMatrixReportPath || undefined,
      checks,
      blockers,
      warnings,
      supportingArtifacts: [],
      smokeProbeCount: 0,
    });
  }

  let exportReportText = "";
  let webSmokeReportText = "";
  let webBrowserSmokeReportText = "";
  let webBrowserMatrixReportText = "";
  let exportReport: Phase21GodotExportExecutionCliReport | undefined;
  let webSmokeReport: Phase21GodotWebExportSmokeReport | undefined;
  let webBrowserSmokeReport: Phase21GodotWebBrowserSmokeReport | undefined;
  let webBrowserMatrixReport: Phase21GodotWebBrowserMatrixSmokeReport | undefined;
  try {
    exportReportText = await io.readText(exportReportPath);
    exportReport = JSON.parse(exportReportText) as Phase21GodotExportExecutionCliReport;
    checks.push("godot_export_report_loaded");
  } catch (error) {
    blockers.push(`godot_export_report_unreadable:${messageFromError(error)}`);
  }
  try {
    webSmokeReportText = await io.readText(webSmokeReportPath);
    webSmokeReport = JSON.parse(webSmokeReportText) as Phase21GodotWebExportSmokeReport;
    checks.push("godot_web_smoke_report_loaded");
  } catch (error) {
    blockers.push(`godot_web_smoke_report_unreadable:${messageFromError(error)}`);
  }
  if (webBrowserSmokeReportPath) {
    try {
      webBrowserSmokeReportText = await io.readText(webBrowserSmokeReportPath);
      webBrowserSmokeReport = JSON.parse(webBrowserSmokeReportText) as Phase21GodotWebBrowserSmokeReport;
      checks.push("godot_web_browser_smoke_report_loaded");
    } catch (error) {
      blockers.push(`godot_web_browser_smoke_report_unreadable:${messageFromError(error)}`);
    }
  }
  if (webBrowserMatrixReportPath) {
    try {
      webBrowserMatrixReportText = await io.readText(webBrowserMatrixReportPath);
      webBrowserMatrixReport = JSON.parse(webBrowserMatrixReportText) as Phase21GodotWebBrowserMatrixSmokeReport;
      checks.push("godot_web_browser_matrix_report_loaded");
    } catch (error) {
      blockers.push(`godot_web_browser_matrix_report_unreadable:${messageFromError(error)}`);
    }
  }

  const exportReportHash = exportReportText ? sha256Text(exportReportText) : undefined;
  const webSmokeReportHash = webSmokeReportText ? sha256Text(webSmokeReportText) : undefined;
  const webBrowserSmokeReportHash = webBrowserSmokeReportText ? sha256Text(webBrowserSmokeReportText) : undefined;
  const webBrowserMatrixReportHash = webBrowserMatrixReportText ? sha256Text(webBrowserMatrixReportText) : undefined;
  const supportingArtifacts: Phase21GodotWebExportEvidenceArtifact[] = [];
  let webArtifact: Phase21GodotWebExportEvidenceArtifact | undefined;
  let smokeProbeHash: string | undefined;
  let browserSmokePageHash: string | undefined;
  let browserSmoke: Phase21GodotWebBrowserEvidence | undefined;
  let browserMatrixSmokeHash: string | undefined;
  let browserMatrix: Phase21GodotWebBrowserMatrixEvidence | undefined;
  let localServer: Phase21GodotWebExportEvidenceBundleReport["localServer"];

  if (exportReport) {
    validateExportReport(exportReport, checks, blockers);
    const webExport = exportReport.artifacts.find((artifact) => artifact.target === "web");
    if (webExport) {
      webArtifact = {
        role: "web_index_html",
        artifactPath: normalizePath(webExport.artifactPath),
        sha256: webExport.sha256,
        sizeBytes: webExport.sizeBytes,
        smokeProbePath: "/index.html",
      };
      checks.push("godot_web_export_artifact_bound");
    } else {
      blockers.push("godot_web_export_artifact_missing");
    }
    const webSupporting = exportReport.supportingArtifacts.filter((artifact) => artifact.target === "web");
    for (const role of REQUIRED_WEB_SUPPORTING_ROLES) {
      const artifact = webSupporting.find((entry) => entry.role === role);
      if (!artifact) {
        blockers.push(`godot_web_supporting_artifact_missing:${role}`);
        continue;
      }
      supportingArtifacts.push({
        role,
        artifactPath: normalizePath(artifact.artifactPath),
        sha256: artifact.sha256,
        sizeBytes: artifact.sizeBytes,
        smokeProbePath: `/${artifact.artifactPath.split(/[\\/]/).at(-1) ?? ""}`,
      });
      checks.push(`godot_web_supporting_artifact_bound:${role}`);
    }
  }

  if (webSmokeReport) {
    validateWebSmokeReport(webSmokeReport, exportReportPath, checks, blockers);
    smokeProbeHash = hashSmokeProbes(webSmokeReport.probes);
    localServer = {
      urlRedacted: redactLocalServerUrl(webSmokeReport.localServer?.url ?? ""),
      crossOriginOpenerPolicy: webSmokeReport.localServer?.crossOriginOpenerPolicy,
      crossOriginEmbedderPolicy: webSmokeReport.localServer?.crossOriginEmbedderPolicy,
    };
    if (webSmokeReport.probes.length >= 9) checks.push("godot_web_smoke_all_required_probe_count_present");
    else blockers.push("godot_web_smoke_required_probe_count_missing");
  }

  if (webArtifact && webSmokeReport) {
    bindSmokeProbe(webArtifact, webSmokeReport.probes, checks, blockers);
    for (const artifact of supportingArtifacts) bindSmokeProbe(artifact, webSmokeReport.probes, checks, blockers);
  }

  if (webBrowserSmokeReport) {
    validateWebBrowserSmokeReport(webBrowserSmokeReport, exportReportPath, checks, blockers);
    browserSmokePageHash = webBrowserSmokeReport.page ? hashBrowserSmokePage(webBrowserSmokeReport) : undefined;
    browserSmoke = buildBrowserEvidence(webBrowserSmokeReport);
  } else if (webBrowserSmokeReportPath) {
    blockers.push("godot_web_browser_smoke_report_missing");
  } else {
    checks.push("godot_web_browser_smoke_optional_not_supplied");
  }

  if (webBrowserMatrixReport) {
    validateWebBrowserMatrixReport(webBrowserMatrixReport, exportReportPath, checks, blockers);
    browserMatrixSmokeHash = webBrowserMatrixReport.matrixSmokeHash;
    browserMatrix = buildBrowserMatrixEvidence(webBrowserMatrixReport);
  } else if (webBrowserMatrixReportPath) {
    blockers.push("godot_web_browser_matrix_report_missing");
  } else {
    checks.push("godot_web_browser_matrix_optional_not_supplied");
  }

  return finalizeReport({
    exportReportPath,
    webSmokeReportPath,
    webBrowserSmokeReportPath: webBrowserSmokeReportPath || undefined,
    webBrowserMatrixReportPath: webBrowserMatrixReportPath || undefined,
    exportReportHash,
    webSmokeReportHash,
    webBrowserSmokeReportHash,
    webBrowserMatrixReportHash,
    webArtifact,
    supportingArtifacts,
    smokeProbeCount: webSmokeReport?.probes.length ?? 0,
    smokeProbeHash,
    browserSmokePageHash,
    browserSmoke,
    browserMatrixSmokeHash,
    browserMatrix,
    localServer,
    checks,
    blockers,
    warnings,
  });
}

export function isPhase21GodotWebExportEvidenceBundleCanonicalAuthority(): false {
  return false;
}

export function computePhase21GodotWebExportEvidenceBundleHash(
  report:
    | Phase21GodotWebExportEvidenceBundleReport
    | Omit<Phase21GodotWebExportEvidenceBundleReport, "evidenceBundleHash" | "reportHash">,
): string {
  const {
    evidenceBundleHash: _evidenceBundleHash,
    reportHash: _reportHash,
    ...payload
  } = report as Phase21GodotWebExportEvidenceBundleReport;
  return sha256Text(stableJson(payload));
}

export function computePhase21GodotWebExportEvidenceBundleReportHash(
  report: Phase21GodotWebExportEvidenceBundleReport | Omit<Phase21GodotWebExportEvidenceBundleReport, "reportHash">,
): string {
  const { reportHash: _reportHash, ...payload } = report as Phase21GodotWebExportEvidenceBundleReport;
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
  if (!report.selectedTargets.includes("web")) blockers.push("godot_export_report_web_target_missing");
  else checks.push("godot_export_report_web_target_present");
}

function validateWebSmokeReport(
  report: Phase21GodotWebExportSmokeReport,
  exportReportPath: string,
  checks: string[],
  blockers: string[],
): void {
  if (report.schemaVersion !== "phase21.godot_web_export_smoke.v1") blockers.push("godot_web_smoke_report_schema_invalid");
  else checks.push("godot_web_smoke_report_schema_valid");
  if (report.authority !== "non_canonical_godot_web_export_smoke") blockers.push("godot_web_smoke_report_authority_invalid");
  else checks.push("godot_web_smoke_report_authority_bound");
  if (report.canonicalAuthority !== false) blockers.push("godot_web_smoke_report_claims_canonical_authority");
  if (report.status !== "passed") blockers.push(`godot_web_smoke_report_not_passed:${report.status}`);
  else checks.push("godot_web_smoke_report_passed");
  if (normalizePath(report.exportReportPath) !== exportReportPath) blockers.push("godot_web_smoke_export_report_path_mismatch");
  else checks.push("godot_web_smoke_export_report_path_bound");
  if (report.localServer?.crossOriginOpenerPolicy === "same-origin") checks.push("godot_web_smoke_coop_header_present");
  else blockers.push("godot_web_smoke_coop_header_missing");
  if (report.localServer?.crossOriginEmbedderPolicy === "require-corp") checks.push("godot_web_smoke_coep_header_present");
  else blockers.push("godot_web_smoke_coep_header_missing");
  for (const probe of report.probes) {
    if (!probe.passed) blockers.push(`godot_web_smoke_probe_failed:${probe.path}`);
  }
}

function validateWebBrowserSmokeReport(
  report: Phase21GodotWebBrowserSmokeReport,
  exportReportPath: string,
  checks: string[],
  blockers: string[],
): void {
  if (report.schemaVersion !== "phase21.godot_web_browser_smoke.v1") blockers.push("godot_web_browser_smoke_report_schema_invalid");
  else checks.push("godot_web_browser_smoke_report_schema_valid");
  if (report.authority !== "non_canonical_godot_web_browser_smoke") blockers.push("godot_web_browser_smoke_report_authority_invalid");
  else checks.push("godot_web_browser_smoke_report_authority_bound");
  if (report.canonicalAuthority !== false) blockers.push("godot_web_browser_smoke_report_claims_canonical_authority");
  if (report.status !== "passed") blockers.push(`godot_web_browser_smoke_report_not_passed:${report.status}`);
  else checks.push("godot_web_browser_smoke_report_passed");
  if (normalizePath(report.exportReportPath ?? "") !== exportReportPath) blockers.push("godot_web_browser_smoke_export_report_path_mismatch");
  else checks.push("godot_web_browser_smoke_export_report_path_bound");
  if (report.localServer?.crossOriginOpenerPolicy === "same-origin") checks.push("godot_web_browser_smoke_coop_header_present");
  else blockers.push("godot_web_browser_smoke_coop_header_missing");
  if (report.localServer?.crossOriginEmbedderPolicy === "require-corp") checks.push("godot_web_browser_smoke_coep_header_present");
  else blockers.push("godot_web_browser_smoke_coep_header_missing");
  if (!report.page) {
    blockers.push("godot_web_browser_smoke_page_missing");
    return;
  }
  if (report.page.statusCode !== 200) blockers.push(`godot_web_browser_smoke_page_status_not_200:${report.page.statusCode}`);
  else checks.push("godot_web_browser_smoke_page_status_bound");
  if (report.page.readyState !== "complete" && report.page.readyState !== "interactive") {
    blockers.push(`godot_web_browser_smoke_ready_state_invalid:${report.page.readyState}`);
  } else {
    checks.push("godot_web_browser_smoke_ready_state_bound");
  }
  if (report.page.scriptCount <= 0) blockers.push("godot_web_browser_smoke_scripts_missing");
  else checks.push("godot_web_browser_smoke_scripts_present");
  if (report.page.bodyTextLength <= 0 && report.page.canvasCount <= 0) blockers.push("godot_web_browser_smoke_no_visible_or_canvas_content");
  else checks.push("godot_web_browser_smoke_visible_or_canvas_content_present");
  if (report.page.consoleErrors.length > 0) blockers.push("godot_web_browser_smoke_console_errors_present");
  else checks.push("godot_web_browser_smoke_console_errors_absent");
  if (report.page.pageErrors.length > 0) blockers.push("godot_web_browser_smoke_page_errors_present");
  else checks.push("godot_web_browser_smoke_page_errors_absent");
}

function validateWebBrowserMatrixReport(
  report: Phase21GodotWebBrowserMatrixSmokeReport,
  exportReportPath: string,
  checks: string[],
  blockers: string[],
): void {
  if (report.schemaVersion !== "phase21.godot_web_browser_matrix_smoke.v1") {
    blockers.push("godot_web_browser_matrix_report_schema_invalid");
  } else {
    checks.push("godot_web_browser_matrix_report_schema_valid");
  }
  if (report.authority !== "non_canonical_godot_web_browser_matrix_smoke") {
    blockers.push("godot_web_browser_matrix_report_authority_invalid");
  } else {
    checks.push("godot_web_browser_matrix_report_authority_bound");
  }
  if (report.canonicalAuthority !== false) blockers.push("godot_web_browser_matrix_report_claims_canonical_authority");
  if (report.settlementAuthority !== false) blockers.push("godot_web_browser_matrix_report_claims_settlement_authority");
  if (report.releaseApprovalAuthority !== false) blockers.push("godot_web_browser_matrix_report_claims_release_approval_authority");
  if (report.status !== "passed") blockers.push(`godot_web_browser_matrix_report_not_passed:${report.status}`);
  else checks.push("godot_web_browser_matrix_report_passed");
  if (normalizePath(report.exportReportPath) !== exportReportPath) blockers.push("godot_web_browser_matrix_export_report_path_mismatch");
  else checks.push("godot_web_browser_matrix_export_report_path_bound");
  if (report.reportHash !== computePhase21GodotWebBrowserMatrixSmokeReportHash(report)) {
    blockers.push("godot_web_browser_matrix_report_hash_mismatch");
  } else {
    checks.push("godot_web_browser_matrix_report_hash_verified");
  }
  if (report.passedProfileCount < report.requiredProfileCount) blockers.push("godot_web_browser_matrix_required_profiles_missing");
  else checks.push("godot_web_browser_matrix_required_profiles_bound");
  if (report.coveredBrowserFamilies.length < 2) blockers.push("godot_web_browser_matrix_two_browser_families_missing");
  else checks.push("godot_web_browser_matrix_two_browser_families_bound");
}

function bindSmokeProbe(
  artifact: Phase21GodotWebExportEvidenceArtifact,
  probes: readonly Phase21GodotWebExportProbe[],
  checks: string[],
  blockers: string[],
): void {
  const probe = probes.find((entry) => entry.path === artifact.smokeProbePath);
  if (!probe) {
    blockers.push(`godot_web_smoke_probe_missing:${artifact.smokeProbePath}`);
    return;
  }
  if (probe.sha256 !== artifact.sha256) blockers.push(`godot_web_smoke_probe_hash_mismatch:${artifact.role}`);
  else checks.push(`godot_web_smoke_probe_hash_bound:${artifact.role}`);
  if (probe.contentLength !== artifact.sizeBytes) blockers.push(`godot_web_smoke_probe_size_mismatch:${artifact.role}`);
  else checks.push(`godot_web_smoke_probe_size_bound:${artifact.role}`);
}

function finalizeReport(
  input: Omit<
    Phase21GodotWebExportEvidenceBundleReport,
    | "schemaVersion"
    | "authority"
    | "canonicalAuthority"
    | "settlementAuthority"
    | "releaseApprovalAuthority"
    | "status"
    | "externalEvidenceRequired"
    | "evidenceBundleHash"
    | "reportHash"
  >,
): Phase21GodotWebExportEvidenceBundleReport {
  const status: Phase21GodotWebExportEvidenceBundleReport["status"] =
    input.blockers.length === 0 ? "ready_for_web_export_review" : "blocked";
  const withoutHash = {
    schemaVersion: "phase21.godot_web_export_evidence_bundle.v1" as const,
    authority: "non_canonical_godot_web_export_evidence_bundle" as const,
    canonicalAuthority: false as const,
    settlementAuthority: false as const,
    releaseApprovalAuthority: false as const,
    status,
    ...input,
    externalEvidenceRequired: [...EXTERNAL_EVIDENCE_REQUIRED],
  };
  const evidenceBundleHash = computePhase21GodotWebExportEvidenceBundleHash(withoutHash);
  const withEvidenceBundleHash = {
    ...withoutHash,
    evidenceBundleHash,
  };
  return {
    ...withEvidenceBundleHash,
    reportHash: computePhase21GodotWebExportEvidenceBundleReportHash(withEvidenceBundleHash),
  };
}

function hashSmokeProbes(probes: readonly Phase21GodotWebExportProbe[]): string {
  return sha256Text(
    stableJson(
      probes.map((probe) => ({
        path: probe.path,
        statusCode: probe.statusCode,
        contentType: probe.contentType,
        contentLength: probe.contentLength,
        sha256: probe.sha256,
        crossOriginOpenerPolicy: probe.crossOriginOpenerPolicy,
        crossOriginEmbedderPolicy: probe.crossOriginEmbedderPolicy,
        passed: probe.passed,
      })),
    ),
  );
}

function hashBrowserSmokePage(report: Phase21GodotWebBrowserSmokeReport): string {
  return sha256Text(stableJson(buildBrowserEvidence(report)));
}

function buildBrowserEvidence(report: Phase21GodotWebBrowserSmokeReport): Phase21GodotWebBrowserEvidence | undefined {
  if (!report.page) return undefined;
  return {
    statusCode: report.page.statusCode,
    readyState: report.page.readyState,
    scriptCount: report.page.scriptCount,
    canvasCount: report.page.canvasCount,
    bodyTextLength: report.page.bodyTextLength,
    consoleErrorCount: report.page.consoleErrors.length,
    pageErrorCount: report.page.pageErrors.length,
    pageUrlRedacted: redactLocalServerUrl(report.page.url),
    localServerUrlRedacted: report.localServer?.url ? redactLocalServerUrl(report.localServer.url) : undefined,
    browserExecutablePathRedacted: report.browserExecutablePath ? redactBrowserExecutablePath(report.browserExecutablePath) : undefined,
  };
}

function buildBrowserMatrixEvidence(report: Phase21GodotWebBrowserMatrixSmokeReport): Phase21GodotWebBrowserMatrixEvidence {
  return {
    enabledProfileCount: report.enabledProfileCount,
    requiredProfileCount: report.requiredProfileCount,
    passedProfileCount: report.passedProfileCount,
    failedProfileCount: report.failedProfileCount,
    coveredBrowserFamilies: [...report.coveredBrowserFamilies],
    profileReportHashes: report.profileResults.map((result) => result.reportHash).sort(),
  };
}

function redactLocalServerUrl(url: string): string {
  return url.replace(/^(https?:\/\/)([^/:]+):\d+(\/.*)?$/i, "$1$2:<local-port>$3");
}

function redactBrowserExecutablePath(path: string): string {
  const normalized = normalizePath(path);
  const executable = normalized.split("/").filter(Boolean).at(-1) ?? "<browser>";
  return `<browser-executable>/${executable}`;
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
    else if (arg === "--web-smoke-report") parsed.webSmokeReportPath = value;
    else if (arg === "--web-browser-smoke-report") parsed.webBrowserSmokeReportPath = value;
    else if (arg === "--web-browser-matrix-report") parsed.webBrowserMatrixReportPath = value;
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

const nodeIo: Phase21GodotWebExportEvidenceBundleIo = {
  readText: (path) => readFile(path, "utf8"),
  writeText: (path, text) => writeFile(path, text, "utf8"),
  stdout: (text) => process.stdout.write(text),
  stderr: (text) => process.stderr.write(text),
};

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  runPhase21GodotWebExportEvidenceBundleCli(process.argv.slice(2)).then(
    (report) => {
      process.exitCode = report.status === "ready_for_web_export_review" ? 0 : 2;
    },
    (error) => {
      process.stderr.write(`${messageFromError(error)}\n`);
      process.exitCode = error instanceof CliUsageError ? 2 : 1;
    },
  );
}
