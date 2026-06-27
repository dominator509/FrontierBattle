import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import {
  evaluatePhase21GodotRuntimeDependencyEvidence,
  type Phase21GodotExportExecutionCliReport,
} from "./phase21_godot_export_execution_cli_20260531";
import type { Phase21PlatformExportArtifact, Phase21PlatformExportTarget } from "./phase21_platform_export_execution_gate_20260526";
import {
  computePhase21GodotWebExportEvidenceBundleHash,
  computePhase21GodotWebExportEvidenceBundleReportHash,
  type Phase21GodotWebExportEvidenceBundleReport,
} from "./phase21_godot_web_export_evidence_bundle_cli_20260608";
import {
  computePhase21DesktopInstallerSmokeHash,
  computePhase21DesktopInstallerSmokeReportHash,
  type Phase21DesktopInstallerSmokeReport,
  type Phase21DesktopInstallerSmokeTarget,
} from "./phase21_desktop_installer_smoke_cli_20260620";
import {
  computePhase21MobileStoreReadinessHash,
  computePhase21MobileStoreReadinessReportHash,
  type Phase21MobileStoreReadinessReport,
  type Phase21MobileStoreTarget,
} from "./phase21_mobile_store_readiness_cli_20260620";
import {
  computePhase21ManifestTrustBundleReportHash,
  type Phase21ManifestTrustBundleReport,
  type Phase21TrustedManifestKind,
} from "../manifest-trust/phase21_manifest_trust_bundle_20260606";

export interface Phase21GodotPlatformExportEvidenceBundleReport {
  schemaVersion: "phase21.godot_platform_export_evidence_bundle.v1";
  authority: "non_canonical_godot_platform_export_evidence_bundle";
  canonicalAuthority: false;
  settlementAuthority: false;
  releaseApprovalAuthority: false;
  status: "ready_for_unsigned_platform_export_review" | "blocked";
  exportReportPath: string;
  webEvidenceReportPath?: string;
  desktopInstallerSmokeReportPath?: string;
  mobileStoreReadinessReportPath?: string;
  manifestTrustReportPath?: string;
  exportReportHash?: string;
  webEvidenceReportHash?: string;
  desktopInstallerSmokeReportHash?: string;
  mobileStoreReadinessReportHash?: string;
  manifestTrustReportHash?: string;
  selectedTargets: Phase21PlatformExportTarget[];
  coveredTargets: Phase21PlatformExportTarget[];
  missingSelectedTargets: Phase21PlatformExportTarget[];
  missingProductionTargets: Phase21PlatformExportTarget[];
  artifactCount: number;
  artifactHash: string;
  webEvidenceBundleHash?: string;
  webBrowserMatrixSmokeHash?: string;
  webBrowserMatrixProfileCount?: number;
  webBrowserMatrixFamilies?: string[];
  webBrowserMatrixProfileReportHashes?: string[];
  desktopInstallerSmokeHash?: string;
  desktopInstallerSmokeTargets?: Phase21DesktopInstallerSmokeTarget[];
  desktopInstallerPackageCount?: number;
  mobileStoreReadinessHash?: string;
  mobileStoreReadinessTargets?: Phase21MobileStoreTarget[];
  mobileStorePolicyRestrictionCount?: number;
  manifestTrustBundleHash?: string;
  manifestTrustCoveredKinds?: Phase21TrustedManifestKind[];
  manifestTrustEntryCount?: number;
  unsignedDevProfiles: Phase21PlatformExportTarget[];
  externalPlatformReviewBlockers: string[];
  artifacts: Phase21GodotPlatformExportEvidenceArtifact[];
  checks: string[];
  blockers: string[];
  warnings: string[];
  externalEvidenceRequired: string[];
  evidenceBundleHash: string;
  reportHash: string;
}

export interface Phase21GodotPlatformExportEvidenceArtifact {
  target: Phase21PlatformExportTarget;
  artifactPath: string;
  sha256: string;
  sizeBytes: number;
  unsignedDevProfile: boolean;
  executedExport: boolean;
  smokeTestPassed: boolean;
}

export interface Phase21GodotPlatformExportEvidenceBundleIo {
  readText(path: string): Promise<string>;
  writeText(path: string, text: string): Promise<void>;
  stdout(text: string): void;
  stderr(text: string): void;
}

interface ParsedArgs {
  exportReportPath?: string;
  webEvidenceReportPath?: string;
  desktopInstallerSmokeReportPath?: string;
  mobileStoreReadinessReportPath?: string;
  manifestTrustReportPath?: string;
  outputPath?: string;
  pretty: boolean;
}

const TARGETS: Phase21PlatformExportTarget[] = ["android", "ios", "windows", "macos", "linux", "web"];
const DESKTOP_TARGETS: Phase21DesktopInstallerSmokeTarget[] = ["windows", "macos", "linux"];
const MOBILE_TARGETS: Phase21MobileStoreTarget[] = ["android", "ios"];
const REQUIRED_MANIFEST_TRUST_KINDS: Phase21TrustedManifestKind[] = ["gui", "visual", "canon", "content"];
const SHA256_PATTERN = /^sha256:[a-f0-9]{64}$/;
const ARTIFACT_PATH_PATTERN = /^build\/exports\/(android|ios|windows|macos|linux|web)\/[a-z0-9._/-]+$/;
const USAGE = [
  "Usage: npm run release:godot-platform-evidence -- --export-report <godot-export.json> --manifest-trust-report <manifest-trust.json> [--web-evidence-report <web-evidence.json>] [--desktop-installer-smoke-report <desktop-smoke.json>] [--mobile-store-readiness-report <mobile-store.json>] [--out <report.json>] [--pretty]",
  "",
  "Bundles executed local Godot platform export evidence without granting release, store, canon, settlement, signing, notarization, or platform approval authority.",
].join("\n");

const EXTERNAL_EVIDENCE_REQUIRED = [
  "ios_apple_developer_team_and_provisioning_assets",
  "production_signing_key_custody",
  "signed_android_artifact",
  "signed_windows_artifact",
  "signed_macos_artifact",
  "macos_notarization_evidence",
  "signed_or_notarized_web_release_artifact",
  "all_target_platform_policy_review",
  "real_device_browser_matrix_smoke",
  "real_os_install_launch_uninstall_smoke",
  "real_mobile_device_smoke",
  "platform_wallet_and_nft_policy_review",
  "store_or_distribution_approval",
  "production_release_approval",
  "legal_privacy_security_approval",
] as const;

export async function runPhase21GodotPlatformExportEvidenceBundleCli(
  args: readonly string[],
  io: Phase21GodotPlatformExportEvidenceBundleIo = nodeIo,
): Promise<Phase21GodotPlatformExportEvidenceBundleReport> {
  const parsed = parseArgs(args);
  const report = await buildPhase21GodotPlatformExportEvidenceBundleReport(
    {
      exportReportPath: parsed.exportReportPath,
      webEvidenceReportPath: parsed.webEvidenceReportPath,
      desktopInstallerSmokeReportPath: parsed.desktopInstallerSmokeReportPath,
      mobileStoreReadinessReportPath: parsed.mobileStoreReadinessReportPath,
      manifestTrustReportPath: parsed.manifestTrustReportPath,
    },
    io,
  );
  const json = `${JSON.stringify(report, null, parsed.pretty ? 2 : 0)}\n`;
  if (parsed.outputPath) await io.writeText(parsed.outputPath, json);
  else io.stdout(json);
  if (report.status !== "ready_for_unsigned_platform_export_review") {
    io.stderr(`Phase 21 Godot platform export evidence blocked: ${report.blockers.join(", ")}\n`);
  }
  return report;
}

export async function buildPhase21GodotPlatformExportEvidenceBundleReport(
  input: { exportReportPath?: string; webEvidenceReportPath?: string; desktopInstallerSmokeReportPath?: string; mobileStoreReadinessReportPath?: string; manifestTrustReportPath?: string },
  io: Pick<Phase21GodotPlatformExportEvidenceBundleIo, "readText">,
): Promise<Phase21GodotPlatformExportEvidenceBundleReport> {
  const exportReportPath = normalizePath(input.exportReportPath ?? "");
  const webEvidenceReportPath = normalizePath(input.webEvidenceReportPath ?? "");
  const desktopInstallerSmokeReportPath = normalizePath(input.desktopInstallerSmokeReportPath ?? "");
  const mobileStoreReadinessReportPath = normalizePath(input.mobileStoreReadinessReportPath ?? "");
  const manifestTrustReportPath = normalizePath(input.manifestTrustReportPath ?? "");
  const checks: string[] = [];
  const blockers: string[] = [];
  const warnings = [
    "godot_platform_export_evidence_is_local_unsigned_artifact_review_not_release_approval",
    "signed_platform_artifacts_notarization_device_matrix_and_platform_approval_remain_external",
  ];
  if (!exportReportPath) blockers.push("godot_export_report_path_missing");
  if (blockers.length > 0) {
    return finalizeReport({
      exportReportPath,
      webEvidenceReportPath: webEvidenceReportPath || undefined,
      desktopInstallerSmokeReportPath: desktopInstallerSmokeReportPath || undefined,
      mobileStoreReadinessReportPath: mobileStoreReadinessReportPath || undefined,
      manifestTrustReportPath: manifestTrustReportPath || undefined,
      checks,
      blockers,
      warnings,
    });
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

  let webEvidenceReportText = "";
  let webEvidenceReport: Phase21GodotWebExportEvidenceBundleReport | undefined;
  if (webEvidenceReportPath) {
    try {
      webEvidenceReportText = await io.readText(webEvidenceReportPath);
      webEvidenceReport = JSON.parse(webEvidenceReportText) as Phase21GodotWebExportEvidenceBundleReport;
      checks.push("godot_web_evidence_report_loaded");
    } catch (error) {
      blockers.push(`godot_web_evidence_report_unreadable:${messageFromError(error)}`);
    }
  }

  let desktopInstallerSmokeReportText = "";
  let desktopInstallerSmokeReport: Phase21DesktopInstallerSmokeReport | undefined;
  if (desktopInstallerSmokeReportPath) {
    try {
      desktopInstallerSmokeReportText = await io.readText(desktopInstallerSmokeReportPath);
      desktopInstallerSmokeReport = JSON.parse(desktopInstallerSmokeReportText) as Phase21DesktopInstallerSmokeReport;
      checks.push("desktop_installer_smoke_report_loaded");
    } catch (error) {
      blockers.push(`desktop_installer_smoke_report_unreadable:${messageFromError(error)}`);
    }
  }

  let mobileStoreReadinessReportText = "";
  let mobileStoreReadinessReport: Phase21MobileStoreReadinessReport | undefined;
  if (mobileStoreReadinessReportPath) {
    try {
      mobileStoreReadinessReportText = await io.readText(mobileStoreReadinessReportPath);
      mobileStoreReadinessReport = JSON.parse(mobileStoreReadinessReportText) as Phase21MobileStoreReadinessReport;
      checks.push("mobile_store_readiness_report_loaded");
    } catch (error) {
      blockers.push(`mobile_store_readiness_report_unreadable:${messageFromError(error)}`);
    }
  }

  let manifestTrustReportText = "";
  let manifestTrustReport: Phase21ManifestTrustBundleReport | undefined;
  if (manifestTrustReportPath) {
    try {
      manifestTrustReportText = await io.readText(manifestTrustReportPath);
      manifestTrustReport = JSON.parse(manifestTrustReportText) as Phase21ManifestTrustBundleReport;
      checks.push("manifest_trust_report_loaded");
    } catch (error) {
      blockers.push(`manifest_trust_report_unreadable:${messageFromError(error)}`);
    }
  }

  const exportReportHash = exportReportText ? sha256Text(exportReportText) : undefined;
  const webEvidenceReportHash = webEvidenceReportText ? sha256Text(webEvidenceReportText) : undefined;
  const desktopInstallerSmokeReportHash = desktopInstallerSmokeReportText ? sha256Text(desktopInstallerSmokeReportText) : undefined;
  const mobileStoreReadinessReportHash = mobileStoreReadinessReportText ? sha256Text(mobileStoreReadinessReportText) : undefined;
  const manifestTrustReportHash = manifestTrustReportText ? sha256Text(manifestTrustReportText) : undefined;
  let selectedTargets: Phase21PlatformExportTarget[] = [];
  let coveredTargets: Phase21PlatformExportTarget[] = [];
  let missingSelectedTargets: Phase21PlatformExportTarget[] = [];
  let missingProductionTargets: Phase21PlatformExportTarget[] = TARGETS;
  let artifacts: Phase21GodotPlatformExportEvidenceArtifact[] = [];
  let webEvidenceBundleHash: string | undefined;
  let webBrowserMatrixSmokeHash: string | undefined;
  let webBrowserMatrixProfileCount: number | undefined;
  let webBrowserMatrixFamilies: string[] | undefined;
  let webBrowserMatrixProfileReportHashes: string[] | undefined;
  let desktopInstallerSmokeHash: string | undefined;
  let desktopInstallerSmokeTargets: Phase21DesktopInstallerSmokeTarget[] | undefined;
  let desktopInstallerPackageCount: number | undefined;
  let mobileStoreReadinessHash: string | undefined;
  let mobileStoreReadinessTargets: Phase21MobileStoreTarget[] | undefined;
  let mobileStorePolicyRestrictionCount: number | undefined;
  let manifestTrustBundleHash: string | undefined;
  let manifestTrustCoveredKinds: Phase21TrustedManifestKind[] | undefined;
  let manifestTrustEntryCount: number | undefined;
  const externalPlatformReviewBlockers: string[] = [];

  if (exportReport) {
    validateExportReport(exportReport, checks, blockers);
    selectedTargets = [...exportReport.selectedTargets];
    artifacts = exportReport.artifacts.map(toEvidenceArtifact);
    coveredTargets = uniqueTargets(artifacts.map((artifact) => artifact.target));
    missingSelectedTargets = selectedTargets.filter((target) => !coveredTargets.includes(target));
    missingProductionTargets = TARGETS.filter((target) => !coveredTargets.includes(target));
    for (const target of missingSelectedTargets) blockers.push(`godot_export_artifact_missing_for_selected_target:${target}`);
    if (missingSelectedTargets.length === 0 && selectedTargets.length > 0) checks.push("godot_platform_selected_exports_covered");
    validateArtifacts(exportReport.artifacts, checks, blockers);
    validateProductionSceneEvidence(exportReport, checks, blockers);
    validatePreExportSmoke(exportReport, checks, blockers);
    externalPlatformReviewBlockers.push(...exportReport.platformReview.blockers);
    if (externalPlatformReviewBlockers.length > 0) checks.push("godot_platform_review_external_blockers_preserved");
    else checks.push("godot_platform_review_has_no_blockers");
  }

  if (selectedTargets.includes("web")) {
    if (!webEvidenceReport) {
      blockers.push("godot_web_evidence_report_required_for_web_target");
    } else {
      validateWebEvidenceReport(webEvidenceReport, exportReportPath, checks, blockers);
      webEvidenceBundleHash = webEvidenceReport.evidenceBundleHash;
      webBrowserMatrixSmokeHash = webEvidenceReport.browserMatrixSmokeHash;
      webBrowserMatrixProfileCount = webEvidenceReport.browserMatrix?.enabledProfileCount;
      webBrowserMatrixFamilies = webEvidenceReport.browserMatrix?.coveredBrowserFamilies;
      webBrowserMatrixProfileReportHashes = webEvidenceReport.browserMatrix?.profileReportHashes;
    }
  } else if (webEvidenceReport) {
    blockers.push("godot_web_evidence_report_supplied_without_web_target");
  } else {
    checks.push("godot_web_evidence_not_required_for_selected_targets");
  }

  const selectedDesktopTargets = DESKTOP_TARGETS.filter((target) => selectedTargets.includes(target));
  if (selectedDesktopTargets.length > 0) {
    if (!desktopInstallerSmokeReport) {
      blockers.push("desktop_installer_smoke_report_required_for_desktop_targets");
    } else {
      validateDesktopInstallerSmokeReport(desktopInstallerSmokeReport, exportReportPath, selectedDesktopTargets, checks, blockers);
      desktopInstallerSmokeHash = desktopInstallerSmokeReport.smokeHash;
      desktopInstallerSmokeTargets = desktopInstallerSmokeReport.coveredDesktopTargets;
      desktopInstallerPackageCount = desktopInstallerSmokeReport.packageCount;
    }
  } else if (desktopInstallerSmokeReport) {
    blockers.push("desktop_installer_smoke_report_supplied_without_desktop_target");
  } else {
    checks.push("desktop_installer_smoke_not_required_for_selected_targets");
  }

  const selectedMobileTargets = MOBILE_TARGETS.filter((target) => selectedTargets.includes(target));
  if (selectedMobileTargets.length > 0) {
    if (!mobileStoreReadinessReport) {
      blockers.push("mobile_store_readiness_report_required_for_mobile_targets");
    } else {
      validateMobileStoreReadinessReport(mobileStoreReadinessReport, exportReportPath, selectedMobileTargets, checks, blockers);
      mobileStoreReadinessHash = mobileStoreReadinessReport.readinessHash;
      mobileStoreReadinessTargets = mobileStoreReadinessReport.coveredMobileTargets;
      mobileStorePolicyRestrictionCount = mobileStoreReadinessReport.policyRestrictionCount;
    }
  } else if (mobileStoreReadinessReport) {
    blockers.push("mobile_store_readiness_report_supplied_without_mobile_target");
  } else {
    checks.push("mobile_store_readiness_not_required_for_selected_targets");
  }

  if (!manifestTrustReport) {
    blockers.push("manifest_trust_report_required_for_platform_export_evidence");
  } else {
    validateManifestTrustReport(manifestTrustReport, checks, blockers);
    manifestTrustBundleHash = manifestTrustReport.bundleHash;
    manifestTrustCoveredKinds = REQUIRED_MANIFEST_TRUST_KINDS.filter((kind) => manifestTrustReport.coveredManifestKinds.includes(kind));
    manifestTrustEntryCount = manifestTrustReport.entryReports.length;
  }

  return finalizeReport({
    exportReportPath,
    webEvidenceReportPath: webEvidenceReportPath || undefined,
    desktopInstallerSmokeReportPath: desktopInstallerSmokeReportPath || undefined,
    mobileStoreReadinessReportPath: mobileStoreReadinessReportPath || undefined,
    manifestTrustReportPath: manifestTrustReportPath || undefined,
    exportReportHash,
    webEvidenceReportHash,
    desktopInstallerSmokeReportHash,
    mobileStoreReadinessReportHash,
    manifestTrustReportHash,
    selectedTargets,
    coveredTargets,
    missingSelectedTargets,
    missingProductionTargets,
    artifactCount: artifacts.length,
    artifactHash: hashArtifacts(artifacts),
    webEvidenceBundleHash,
    webBrowserMatrixSmokeHash,
    webBrowserMatrixProfileCount,
    webBrowserMatrixFamilies,
    webBrowserMatrixProfileReportHashes,
    desktopInstallerSmokeHash,
    desktopInstallerSmokeTargets,
    desktopInstallerPackageCount,
    mobileStoreReadinessHash,
    mobileStoreReadinessTargets,
    mobileStorePolicyRestrictionCount,
    manifestTrustBundleHash,
    manifestTrustCoveredKinds,
    manifestTrustEntryCount,
    unsignedDevProfiles: uniqueTargets(artifacts.filter((artifact) => artifact.unsignedDevProfile).map((artifact) => artifact.target)),
    externalPlatformReviewBlockers: [...new Set(externalPlatformReviewBlockers)].sort(),
    artifacts,
    checks,
    blockers,
    warnings,
  });
}

export function isPhase21GodotPlatformExportEvidenceBundleCanonicalAuthority(): false {
  return false;
}

export function computePhase21GodotPlatformExportEvidenceBundleHash(
  report:
    | Phase21GodotPlatformExportEvidenceBundleReport
    | Omit<Phase21GodotPlatformExportEvidenceBundleReport, "evidenceBundleHash" | "reportHash">,
): string {
  const {
    evidenceBundleHash: _evidenceBundleHash,
    reportHash: _reportHash,
    ...payload
  } = report as Phase21GodotPlatformExportEvidenceBundleReport;
  return sha256Text(stableJson(payload));
}

export function computePhase21GodotPlatformExportEvidenceBundleReportHash(
  report:
    | Phase21GodotPlatformExportEvidenceBundleReport
    | Omit<Phase21GodotPlatformExportEvidenceBundleReport, "reportHash">,
): string {
  const { reportHash: _reportHash, ...payload } = report as Phase21GodotPlatformExportEvidenceBundleReport;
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
  if (!Array.isArray(report.selectedTargets) || report.selectedTargets.length === 0) blockers.push("godot_export_selected_targets_missing");
  else checks.push("godot_export_selected_targets_present");
  if (report.blockers.length > 0) blockers.push("godot_export_report_has_blockers");
}

function validateArtifacts(artifacts: readonly Phase21PlatformExportArtifact[], checks: string[], blockers: string[]): void {
  if (artifacts.length > 0) checks.push("godot_platform_export_artifacts_present");
  else blockers.push("godot_platform_export_artifacts_missing");
  for (const artifact of artifacts) {
    const prefix = `godot_platform_export_artifact:${artifact.target}`;
    if (!ARTIFACT_PATH_PATTERN.test(artifact.artifactPath)) blockers.push(`${prefix}:path_invalid`);
    if (!SHA256_PATTERN.test(artifact.sha256)) blockers.push(`${prefix}:hash_invalid`);
    if (!Number.isSafeInteger(artifact.sizeBytes) || artifact.sizeBytes <= 0) blockers.push(`${prefix}:size_invalid`);
    if (!artifact.executedExport) blockers.push(`${prefix}:not_executed`);
    if (!artifact.smokeTestPassed) blockers.push(`${prefix}:smoke_missing`);
    if (artifact.secretsBundled) blockers.push(`${prefix}:secrets_bundled`);
    if (artifact.executedExport && artifact.smokeTestPassed && SHA256_PATTERN.test(artifact.sha256)) {
      checks.push(`godot_platform_export_artifact_bound:${artifact.target}`);
    }
  }
}

function validateProductionSceneEvidence(
  report: Phase21GodotExportExecutionCliReport,
  checks: string[],
  blockers: string[],
): void {
  if (!report.productionSceneEvidence) {
    blockers.push("godot_export_production_scene_evidence_missing");
    return;
  }
  if (report.productionSceneEvidence.canonicalAuthority !== false) blockers.push("godot_export_production_scene_claims_canonical_authority");
  if (report.productionSceneEvidence.settlementAuthority !== false) blockers.push("godot_export_production_scene_claims_settlement_authority");
  if (report.productionSceneEvidence.blockers.length > 0) blockers.push("godot_export_production_scene_has_blockers");
  const runtimeDependencyEvaluation = evaluatePhase21GodotRuntimeDependencyEvidence(report.productionSceneEvidence.runtimeDependencies);
  blockers.push(...runtimeDependencyEvaluation.blockers);
  checks.push(...runtimeDependencyEvaluation.checks);
  if (!blockers.some((blocker) => blocker.startsWith("godot_export_production_scene") || blocker.startsWith("godot_production_runtime_dependency"))) {
    checks.push("godot_export_production_scene_evidence_bound");
  }
}

function validatePreExportSmoke(report: Phase21GodotExportExecutionCliReport, checks: string[], blockers: string[]): void {
  if (!report.preExportSmoke) {
    blockers.push("godot_export_pre_export_smoke_missing");
    return;
  }
  if (report.preExportSmoke.blockers.length > 0) blockers.push("godot_export_pre_export_smoke_has_blockers");
  else checks.push("godot_export_pre_export_smoke_bound");
}

function validateWebEvidenceReport(
  report: Phase21GodotWebExportEvidenceBundleReport,
  exportReportPath: string,
  checks: string[],
  blockers: string[],
): void {
  if (report.schemaVersion !== "phase21.godot_web_export_evidence_bundle.v1") blockers.push("godot_web_evidence_report_schema_invalid");
  else checks.push("godot_web_evidence_report_schema_valid");
  if (report.authority !== "non_canonical_godot_web_export_evidence_bundle") blockers.push("godot_web_evidence_report_authority_invalid");
  else checks.push("godot_web_evidence_report_authority_bound");
  if (report.canonicalAuthority !== false) blockers.push("godot_web_evidence_report_claims_canonical_authority");
  if (report.settlementAuthority !== false) blockers.push("godot_web_evidence_report_claims_settlement_authority");
  if (report.releaseApprovalAuthority !== false) blockers.push("godot_web_evidence_report_claims_release_approval_authority");
  if (report.status !== "ready_for_web_export_review") blockers.push(`godot_web_evidence_report_not_ready:${report.status}`);
  else checks.push("godot_web_evidence_report_ready");
  if (normalizePath(report.exportReportPath) !== exportReportPath) blockers.push("godot_web_evidence_export_report_path_mismatch");
  else checks.push("godot_web_evidence_export_report_path_bound");
  if (!report.evidenceBundleHash || !SHA256_PATTERN.test(report.evidenceBundleHash)) blockers.push("godot_web_evidence_bundle_hash_missing");
  else if (report.evidenceBundleHash !== computePhase21GodotWebExportEvidenceBundleHash(report)) {
    blockers.push("godot_web_evidence_bundle_hash_mismatch");
  } else {
    checks.push("godot_web_evidence_bundle_hash_bound", "godot_web_evidence_bundle_hash_verified");
  }
  if (!report.reportHash || !SHA256_PATTERN.test(report.reportHash)) blockers.push("godot_web_evidence_report_hash_missing");
  else if (report.reportHash !== computePhase21GodotWebExportEvidenceBundleReportHash(report)) {
    blockers.push("godot_web_evidence_report_hash_mismatch");
  } else {
    checks.push("godot_web_evidence_report_hash_bound", "godot_web_evidence_report_hash_verified");
  }
  if (!report.browserMatrixSmokeHash || !SHA256_PATTERN.test(report.browserMatrixSmokeHash)) {
    blockers.push("godot_web_browser_matrix_smoke_hash_missing");
  } else {
    checks.push("godot_web_browser_matrix_smoke_hash_bound");
  }
  if (!report.checks.includes("godot_web_browser_matrix_report_hash_verified")) {
    blockers.push("godot_web_browser_matrix_report_hash_not_verified");
  } else {
    checks.push("godot_web_browser_matrix_report_hash_verified");
  }
  if (!report.checks.includes("godot_web_browser_matrix_two_browser_families_bound")) {
    blockers.push("godot_web_browser_matrix_two_browser_families_not_verified");
  }
  const matrix = report.browserMatrix;
  if (!matrix) {
    blockers.push("godot_web_browser_matrix_summary_missing");
    return;
  }
  if (matrix.passedProfileCount < matrix.requiredProfileCount) blockers.push("godot_web_browser_matrix_required_profiles_missing");
  if (matrix.coveredBrowserFamilies.length < 2) blockers.push("godot_web_browser_matrix_two_browser_families_missing");
  if (matrix.profileReportHashes.length < matrix.enabledProfileCount) blockers.push("godot_web_browser_matrix_profile_hashes_missing");
  for (const profileHash of matrix.profileReportHashes) {
    if (!SHA256_PATTERN.test(profileHash)) blockers.push("godot_web_browser_matrix_profile_hash_invalid");
  }
  if (
    matrix.passedProfileCount >= matrix.requiredProfileCount
    && matrix.coveredBrowserFamilies.length >= 2
    && matrix.profileReportHashes.length >= matrix.enabledProfileCount
    && matrix.profileReportHashes.every((profileHash) => SHA256_PATTERN.test(profileHash))
  ) {
    checks.push("godot_web_browser_matrix_summary_bound");
  }
}

function validateDesktopInstallerSmokeReport(
  report: Phase21DesktopInstallerSmokeReport,
  exportReportPath: string,
  selectedDesktopTargets: readonly Phase21DesktopInstallerSmokeTarget[],
  checks: string[],
  blockers: string[],
): void {
  if (report.schemaVersion !== "phase21.desktop_installer_smoke.v1") blockers.push("desktop_installer_smoke_report_schema_invalid");
  else checks.push("desktop_installer_smoke_report_schema_valid");
  if (report.authority !== "non_canonical_desktop_installer_smoke") blockers.push("desktop_installer_smoke_report_authority_invalid");
  else checks.push("desktop_installer_smoke_report_authority_bound");
  if (report.canonicalAuthority !== false) blockers.push("desktop_installer_smoke_report_claims_canonical_authority");
  if (report.settlementAuthority !== false) blockers.push("desktop_installer_smoke_report_claims_settlement_authority");
  if (report.releaseApprovalAuthority !== false) blockers.push("desktop_installer_smoke_report_claims_release_approval_authority");
  if (report.status !== "passed") blockers.push(`desktop_installer_smoke_report_not_passed:${report.status}`);
  else checks.push("desktop_installer_smoke_report_passed");
  if (report.blockers.length > 0) blockers.push("desktop_installer_smoke_report_has_blockers");
  if (normalizePath(report.exportReportPath) !== exportReportPath) blockers.push("desktop_installer_smoke_export_report_path_mismatch");
  else checks.push("desktop_installer_smoke_export_report_path_bound");
  if (!report.smokeHash || !SHA256_PATTERN.test(report.smokeHash)) blockers.push("desktop_installer_smoke_hash_missing");
  else if (report.smokeHash !== computePhase21DesktopInstallerSmokeHash(report)) blockers.push("desktop_installer_smoke_hash_mismatch");
  else checks.push("desktop_installer_smoke_hash_verified");
  if (!report.reportHash || !SHA256_PATTERN.test(report.reportHash)) blockers.push("desktop_installer_smoke_report_hash_missing");
  else if (report.reportHash !== computePhase21DesktopInstallerSmokeReportHash(report)) blockers.push("desktop_installer_smoke_report_hash_mismatch");
  else checks.push("desktop_installer_smoke_report_hash_verified");

  for (const target of selectedDesktopTargets) {
    if (!report.coveredDesktopTargets.includes(target)) blockers.push(`desktop_installer_smoke_target_missing:${target}`);
    else checks.push(`desktop_installer_smoke_target_bound:${target}`);
    if (!report.checks.includes(`desktop_installer_package_bound:${target}`)) blockers.push(`desktop_installer_package_check_missing:${target}`);
  }
  if (report.packageCount < selectedDesktopTargets.length) blockers.push("desktop_installer_smoke_package_count_insufficient");
  if (selectedDesktopTargets.every((target) => report.coveredDesktopTargets.includes(target))) {
    checks.push("desktop_installer_smoke_bound_to_platform_export_evidence");
  }
}

function validateMobileStoreReadinessReport(
  report: Phase21MobileStoreReadinessReport,
  exportReportPath: string,
  selectedMobileTargets: readonly Phase21MobileStoreTarget[],
  checks: string[],
  blockers: string[],
): void {
  if (report.schemaVersion !== "phase21.mobile_store_readiness.v1") blockers.push("mobile_store_readiness_report_schema_invalid");
  else checks.push("mobile_store_readiness_report_schema_valid");
  if (report.authority !== "non_canonical_mobile_store_readiness") blockers.push("mobile_store_readiness_report_authority_invalid");
  else checks.push("mobile_store_readiness_report_authority_bound");
  if (report.canonicalAuthority !== false) blockers.push("mobile_store_readiness_report_claims_canonical_authority");
  if (report.settlementAuthority !== false) blockers.push("mobile_store_readiness_report_claims_settlement_authority");
  if (report.releaseApprovalAuthority !== false) blockers.push("mobile_store_readiness_report_claims_release_approval_authority");
  if (report.status !== "passed") blockers.push(`mobile_store_readiness_report_not_passed:${report.status}`);
  else checks.push("mobile_store_readiness_report_passed");
  if (report.blockers.length > 0) blockers.push("mobile_store_readiness_report_has_blockers");
  if (normalizePath(report.exportReportPath) !== exportReportPath) blockers.push("mobile_store_readiness_export_report_path_mismatch");
  else checks.push("mobile_store_readiness_export_report_path_bound");
  if (!report.readinessHash || !SHA256_PATTERN.test(report.readinessHash)) blockers.push("mobile_store_readiness_hash_missing");
  else if (report.readinessHash !== computePhase21MobileStoreReadinessHash(report)) blockers.push("mobile_store_readiness_hash_mismatch");
  else checks.push("mobile_store_readiness_hash_verified");
  if (!report.reportHash || !SHA256_PATTERN.test(report.reportHash)) blockers.push("mobile_store_readiness_report_hash_missing");
  else if (report.reportHash !== computePhase21MobileStoreReadinessReportHash(report)) blockers.push("mobile_store_readiness_report_hash_mismatch");
  else checks.push("mobile_store_readiness_report_hash_verified");

  for (const target of selectedMobileTargets) {
    if (!report.coveredMobileTargets.includes(target)) blockers.push(`mobile_store_readiness_target_missing:${target}`);
    else checks.push(`mobile_store_readiness_target_bound:${target}`);
    if (!report.checks.includes(`mobile_store_artifact_bound:${target}`)) blockers.push(`mobile_store_artifact_check_missing:${target}`);
    if (!report.checks.includes(`mobile_store_policy_restriction_bound:${target}`)) blockers.push(`mobile_store_policy_restriction_check_missing:${target}`);
  }
  if (!report.checks.includes("mobile_wallet_nft_restrictions_reviewed")) blockers.push("mobile_store_wallet_nft_restrictions_not_reviewed");
  if (report.policyRestrictionCount < selectedMobileTargets.length) blockers.push("mobile_store_policy_restriction_count_insufficient");
  if (selectedMobileTargets.every((target) => report.coveredMobileTargets.includes(target))) {
    checks.push("mobile_store_readiness_bound_to_platform_export_evidence");
  }
}

function validateManifestTrustReport(
  report: Phase21ManifestTrustBundleReport,
  checks: string[],
  blockers: string[],
): void {
  if (report.schemaVersion !== "phase21.manifest_trust_bundle_report.v1") blockers.push("manifest_trust_report_schema_invalid");
  else checks.push("manifest_trust_report_schema_valid");
  if (report.authority !== "non_canonical_manifest_trust_bundle_validator") blockers.push("manifest_trust_report_authority_invalid");
  else checks.push("manifest_trust_report_authority_bound");
  if (report.canonicalAuthority !== false) blockers.push("manifest_trust_report_claims_canonical_authority");
  if (report.settlementAuthority !== false) blockers.push("manifest_trust_report_claims_settlement_authority");
  if (report.status !== "passed") blockers.push(`manifest_trust_report_not_passed:${report.status}`);
  else checks.push("manifest_trust_report_passed");
  if (report.blockers.length > 0) blockers.push("manifest_trust_report_has_blockers");
  if (!report.reportHash || !SHA256_PATTERN.test(report.reportHash)) blockers.push("manifest_trust_report_hash_missing");
  else if (report.reportHash !== computePhase21ManifestTrustBundleReportHash(report)) blockers.push("manifest_trust_report_hash_mismatch");
  else checks.push("manifest_trust_report_hash_verified");
  if (!report.bundleHash || !SHA256_PATTERN.test(report.bundleHash)) blockers.push("manifest_trust_bundle_hash_missing");
  else checks.push("manifest_trust_bundle_hash_bound");
  for (const kind of REQUIRED_MANIFEST_TRUST_KINDS) {
    if (!report.coveredManifestKinds.includes(kind)) blockers.push(`manifest_trust_kind_missing:${kind}`);
    else checks.push(`manifest_trust_kind_bound:${kind}`);
  }
  if (!report.checks.includes("bundle_all_trusted_records_verified")) blockers.push("manifest_trust_bundle_records_not_verified");
  if (!report.checks.includes("bundle_required_manifest_kinds_covered")) blockers.push("manifest_trust_required_kinds_not_verified");
  if (report.entryReports.length < REQUIRED_MANIFEST_TRUST_KINDS.length) blockers.push("manifest_trust_entry_count_insufficient");
  if (!blockers.some((blocker) => blocker.startsWith("manifest_trust_"))) {
    checks.push("manifest_trust_bundle_bound_to_platform_export_evidence");
  }
}

function finalizeReport(
  input: Partial<Omit<Phase21GodotPlatformExportEvidenceBundleReport, "schemaVersion" | "authority" | "canonicalAuthority" | "settlementAuthority" | "releaseApprovalAuthority" | "status" | "externalEvidenceRequired" | "evidenceBundleHash">> & {
    exportReportPath: string;
    checks: string[];
    blockers: string[];
    warnings: string[];
  },
): Phase21GodotPlatformExportEvidenceBundleReport {
  const withoutHash = {
    schemaVersion: "phase21.godot_platform_export_evidence_bundle.v1" as const,
    authority: "non_canonical_godot_platform_export_evidence_bundle" as const,
    canonicalAuthority: false as const,
    settlementAuthority: false as const,
    releaseApprovalAuthority: false as const,
    status: input.blockers.length === 0 ? "ready_for_unsigned_platform_export_review" as const : "blocked" as const,
    exportReportPath: input.exportReportPath,
    webEvidenceReportPath: input.webEvidenceReportPath,
    desktopInstallerSmokeReportPath: input.desktopInstallerSmokeReportPath,
    mobileStoreReadinessReportPath: input.mobileStoreReadinessReportPath,
    manifestTrustReportPath: input.manifestTrustReportPath,
    exportReportHash: input.exportReportHash,
    webEvidenceReportHash: input.webEvidenceReportHash,
    desktopInstallerSmokeReportHash: input.desktopInstallerSmokeReportHash,
    mobileStoreReadinessReportHash: input.mobileStoreReadinessReportHash,
    manifestTrustReportHash: input.manifestTrustReportHash,
    selectedTargets: input.selectedTargets ?? [],
    coveredTargets: input.coveredTargets ?? [],
    missingSelectedTargets: input.missingSelectedTargets ?? [],
    missingProductionTargets: input.missingProductionTargets ?? TARGETS,
    artifactCount: input.artifactCount ?? 0,
    artifactHash: input.artifactHash ?? hashArtifacts([]),
    webEvidenceBundleHash: input.webEvidenceBundleHash,
    webBrowserMatrixSmokeHash: input.webBrowserMatrixSmokeHash,
    webBrowserMatrixProfileCount: input.webBrowserMatrixProfileCount,
    webBrowserMatrixFamilies: input.webBrowserMatrixFamilies,
    webBrowserMatrixProfileReportHashes: input.webBrowserMatrixProfileReportHashes,
    desktopInstallerSmokeHash: input.desktopInstallerSmokeHash,
    desktopInstallerSmokeTargets: input.desktopInstallerSmokeTargets,
    desktopInstallerPackageCount: input.desktopInstallerPackageCount,
    mobileStoreReadinessHash: input.mobileStoreReadinessHash,
    mobileStoreReadinessTargets: input.mobileStoreReadinessTargets,
    mobileStorePolicyRestrictionCount: input.mobileStorePolicyRestrictionCount,
    manifestTrustBundleHash: input.manifestTrustBundleHash,
    manifestTrustCoveredKinds: input.manifestTrustCoveredKinds,
    manifestTrustEntryCount: input.manifestTrustEntryCount,
    unsignedDevProfiles: input.unsignedDevProfiles ?? [],
    externalPlatformReviewBlockers: input.externalPlatformReviewBlockers ?? [],
    artifacts: input.artifacts ?? [],
    checks: input.checks,
    blockers: [...new Set(input.blockers)].sort(),
    warnings: input.warnings,
    externalEvidenceRequired: [...EXTERNAL_EVIDENCE_REQUIRED],
  };
  const evidenceBundleHash = computePhase21GodotPlatformExportEvidenceBundleHash(withoutHash);
  const withEvidenceBundleHash = {
    ...withoutHash,
    evidenceBundleHash,
  };
  return {
    ...withEvidenceBundleHash,
    reportHash: computePhase21GodotPlatformExportEvidenceBundleReportHash(withEvidenceBundleHash),
  };
}

function toEvidenceArtifact(artifact: Phase21PlatformExportArtifact): Phase21GodotPlatformExportEvidenceArtifact {
  return {
    target: artifact.target,
    artifactPath: normalizePath(artifact.artifactPath),
    sha256: artifact.sha256,
    sizeBytes: artifact.sizeBytes,
    unsignedDevProfile: artifact.unsignedDevProfile,
    executedExport: artifact.executedExport,
    smokeTestPassed: artifact.smokeTestPassed,
  };
}

function hashArtifacts(artifacts: readonly Phase21GodotPlatformExportEvidenceArtifact[]): string {
  return sha256Text(stableJson(artifacts.map((artifact) => ({
    target: artifact.target,
    artifactPath: artifact.artifactPath,
    sha256: artifact.sha256,
    sizeBytes: artifact.sizeBytes,
    unsignedDevProfile: artifact.unsignedDevProfile,
    executedExport: artifact.executedExport,
    smokeTestPassed: artifact.smokeTestPassed,
  }))));
}

function uniqueTargets(targets: readonly Phase21PlatformExportTarget[]): Phase21PlatformExportTarget[] {
  return TARGETS.filter((target) => targets.includes(target));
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
    else if (arg === "--web-evidence-report") parsed.webEvidenceReportPath = value;
    else if (arg === "--desktop-installer-smoke-report") parsed.desktopInstallerSmokeReportPath = value;
    else if (arg === "--mobile-store-readiness-report") parsed.mobileStoreReadinessReportPath = value;
    else if (arg === "--manifest-trust-report") parsed.manifestTrustReportPath = value;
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

const nodeIo: Phase21GodotPlatformExportEvidenceBundleIo = {
  readText: (path) => readFile(path, "utf8"),
  writeText: (path, text) => writeFile(path, text, "utf8"),
  stdout: (text) => process.stdout.write(text),
  stderr: (text) => process.stderr.write(text),
};

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  runPhase21GodotPlatformExportEvidenceBundleCli(process.argv.slice(2)).then(
    (report) => {
      process.exitCode = report.status === "ready_for_unsigned_platform_export_review" ? 0 : 2;
    },
    (error) => {
      process.stderr.write(`${messageFromError(error)}\n`);
      process.exitCode = error instanceof CliUsageError ? 2 : 1;
    },
  );
}
