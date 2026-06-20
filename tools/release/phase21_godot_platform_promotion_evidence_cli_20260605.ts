import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import {
  evaluatePhase21GodotRuntimeDependencyEvidence,
  type Phase21GodotExportExecutionCliReport,
} from "./phase21_godot_export_execution_cli_20260531";
import type { Phase21GodotWebBrowserSmokeReport } from "./phase21_godot_web_browser_smoke_cli_20260605";
import type { Phase21GodotWebExportSmokeReport } from "./phase21_godot_web_export_smoke_cli_20260605";
import {
  computePhase21GodotPlatformExportEvidenceBundleHash,
  computePhase21GodotPlatformExportEvidenceBundleReportHash,
  type Phase21GodotPlatformExportEvidenceBundleReport,
} from "./phase21_godot_platform_export_evidence_bundle_cli_20260608";
import type {
  Phase21PublicVerificationBundleReport,
} from "./phase21_public_verification_bundle_cli_20260531";
import {
  computePhase21ReleaseExportManifestHash,
  type Phase21ReleaseEvidenceArtifact,
  type Phase21ReleaseExportManifest,
  type Phase21ReleaseExportTarget,
} from "./phase21_release_export_signing_20260531";
import {
  evaluatePhase21SignedArtifactEvidenceReadiness,
  type Phase21SignedArtifactEvidenceInput,
  type Phase21SignedArtifactReleaseEvidenceRef,
} from "./phase21_signed_artifact_evidence_gate_20260526";

export interface Phase21GodotPlatformPromotionEvidenceReport {
  schemaVersion: "phase21.godot_platform_promotion_evidence.v1";
  authority: "non_canonical_godot_platform_promotion_evidence";
  canonicalAuthority: false;
  status: "ready_for_platform_review" | "blocked" | "failed";
  godotExportReportPath?: string;
  godotWebSmokeReportPath?: string;
  godotWebBrowserSmokeReportPath?: string;
  platformExportEvidenceReportPath?: string;
  releaseManifestPath?: string;
  signedArtifactEvidencePath?: string;
  verificationBundleReportPath?: string;
  artifactCount: number;
  signedArtifactCount: number;
  manifestHash?: string;
  platformExportEvidenceReportHash?: string;
  platformEvidenceBundleHash?: string;
  platformEvidenceWebBrowserMatrixSmokeHash?: string;
  platformEvidenceDesktopInstallerSmokeHash?: string;
  platformEvidenceMobileStoreReadinessHash?: string;
  platformEvidenceManifestTrustBundleHash?: string;
  signedEvidenceSha256?: string;
  verificationInstructionsSha256?: string;
  checks: string[];
  blockers: string[];
  warnings: string[];
  reportHash: string;
}

export interface Phase21GodotPlatformPromotionEvidenceIo {
  readText(path: string): Promise<string>;
  writeText(path: string, text: string): Promise<void>;
  stdout(text: string): void;
  stderr(text: string): void;
  env: Record<string, string | undefined>;
}

interface ParsedArgs {
  godotExportReportPath?: string;
  godotWebSmokeReportPath?: string;
  godotWebBrowserSmokeReportPath?: string;
  platformExportEvidenceReportPath?: string;
  releaseManifestPath?: string;
  signedArtifactEvidencePath?: string;
  verificationBundleReportPath?: string;
  reportOut?: string;
  pretty: boolean;
}

const USAGE = [
  "Usage: npm run release:godot-platform-promotion -- --godot-export-report <godot-export.json> --platform-export-evidence-report <platform-evidence.json> --release-manifest <manifest.json> --signed-artifact-evidence <signed-artifact-evidence.json> --verification-bundle-report <verification-bundle.json> [--godot-web-smoke-report <web-smoke.json>] [--godot-web-browser-smoke-report <browser-smoke.json>] [--out <report.json>] [--pretty]",
  "",
  "Environment fallbacks: GODOT_EXPORT_REPORT_JSON, GODOT_WEB_SMOKE_REPORT_JSON, GODOT_WEB_BROWSER_SMOKE_REPORT_JSON, GODOT_PLATFORM_EXPORT_EVIDENCE_JSON, RELEASE_MANIFEST_JSON, SIGNED_ARTIFACT_EVIDENCE_JSON, PUBLIC_VERIFICATION_BUNDLE_JSON.",
].join("\n");

const PLATFORM_TARGETS: Phase21ReleaseExportTarget[] = ["android", "ios", "windows", "macos", "linux", "web"];
const DESKTOP_TARGETS: Phase21ReleaseExportTarget[] = ["windows", "macos", "linux"];
const MOBILE_TARGETS: Phase21ReleaseExportTarget[] = ["android", "ios"];

export async function runPhase21GodotPlatformPromotionEvidenceCli(
  args: readonly string[],
  io: Phase21GodotPlatformPromotionEvidenceIo = nodeIo,
): Promise<Phase21GodotPlatformPromotionEvidenceReport> {
  const parsed = parseArgs(args, io.env);
  const report = await buildPhase21GodotPlatformPromotionEvidenceReport(parsed, io);
  const json = `${JSON.stringify(report, null, parsed.pretty ? 2 : 0)}\n`;
  if (parsed.reportOut) await io.writeText(parsed.reportOut, json);
  else io.stdout(json);
  if (report.status !== "ready_for_platform_review") {
    io.stderr(`Phase 21 Godot platform promotion evidence ${report.status}: ${report.blockers.join(", ")}\n`);
  }
  return report;
}

export async function buildPhase21GodotPlatformPromotionEvidenceReport(
  input: {
    godotExportReportPath?: string;
    godotWebSmokeReportPath?: string;
    godotWebBrowserSmokeReportPath?: string;
    platformExportEvidenceReportPath?: string;
    releaseManifestPath?: string;
    signedArtifactEvidencePath?: string;
    verificationBundleReportPath?: string;
  },
  io: Pick<Phase21GodotPlatformPromotionEvidenceIo, "readText">,
): Promise<Phase21GodotPlatformPromotionEvidenceReport> {
  const checks: string[] = [];
  const blockers: string[] = [];
  const warnings = [
    "godot_platform_promotion_evidence_is_not_store_release_or_legal_approval",
    "external_signing_platform_and_publication_approval_remain_required",
  ];

  if (!input.godotExportReportPath) blockers.push("godot_export_report_path_missing");
  if (!input.platformExportEvidenceReportPath) blockers.push("platform_export_evidence_report_path_missing");
  if (!input.releaseManifestPath) blockers.push("release_manifest_path_missing");
  if (!input.signedArtifactEvidencePath) blockers.push("signed_artifact_evidence_path_missing");
  if (!input.verificationBundleReportPath) blockers.push("verification_bundle_report_path_missing");
  if (blockers.length > 0) return baseReport(input, "blocked", checks, blockers, warnings, 0, 0);

  try {
    const [
      godotExportText,
      releaseManifestText,
      signedEvidenceText,
      verificationBundleText,
      platformExportEvidenceText,
      godotWebSmokeText,
      godotWebBrowserSmokeText,
    ] = await Promise.all([
      io.readText(input.godotExportReportPath as string),
      io.readText(input.releaseManifestPath as string),
      io.readText(input.signedArtifactEvidencePath as string),
      io.readText(input.verificationBundleReportPath as string),
      io.readText(input.platformExportEvidenceReportPath as string),
      input.godotWebSmokeReportPath ? io.readText(input.godotWebSmokeReportPath) : Promise.resolve(undefined),
      input.godotWebBrowserSmokeReportPath ? io.readText(input.godotWebBrowserSmokeReportPath) : Promise.resolve(undefined),
    ]);
    checks.push(
      "godot_export_report_loaded",
      "release_manifest_loaded",
      "signed_artifact_evidence_loaded",
      "verification_bundle_report_loaded",
      "platform_export_evidence_report_loaded",
    );
    if (godotWebSmokeText) checks.push("godot_web_smoke_report_loaded");
    if (godotWebBrowserSmokeText) checks.push("godot_web_browser_smoke_report_loaded");

    const godotExport = JSON.parse(godotExportText) as Phase21GodotExportExecutionCliReport;
    const manifest = JSON.parse(releaseManifestText) as Phase21ReleaseExportManifest;
    const signedEvidence = JSON.parse(signedEvidenceText) as Phase21SignedArtifactEvidenceInput;
    const verificationBundle = JSON.parse(verificationBundleText) as Phase21PublicVerificationBundleReport;
    const platformExportEvidence = JSON.parse(platformExportEvidenceText) as Phase21GodotPlatformExportEvidenceBundleReport;
    const godotWebSmoke = godotWebSmokeText
      ? (JSON.parse(godotWebSmokeText) as Phase21GodotWebExportSmokeReport)
      : undefined;
    const godotWebBrowserSmoke = godotWebBrowserSmokeText
      ? (JSON.parse(godotWebBrowserSmokeText) as Phase21GodotWebBrowserSmokeReport)
      : undefined;

    validateGodotExport(godotExport, blockers, checks);
    validateWebSmokeIfNeeded(godotExport, godotWebSmoke, blockers, checks);
    validateWebBrowserSmokeIfProvided(godotExport, godotWebBrowserSmoke, blockers, checks);
    validatePlatformExportEvidence(platformExportEvidence, input.godotExportReportPath as string, godotExport, blockers, checks);
    validateManifest(manifest, blockers, checks);
    validateManifestMatchesGodotExport(manifest, godotExport, blockers, checks);
    validateManifestMatchesPlatformEvidence(manifest, platformExportEvidence, blockers, checks);
    validateSignedEvidence(signedEvidence, manifest, blockers, checks);
    validateVerificationBundle(verificationBundle, signedEvidenceText, signedEvidence, blockers, checks);

    return baseReport(
      input,
      blockers.length === 0 ? "ready_for_platform_review" : "blocked",
      checks,
      [...new Set(blockers)].sort(),
      warnings,
      manifest.artifacts?.length ?? 0,
      signedEvidence.artifacts?.length ?? 0,
      manifest.manifestHash,
      sha256Text(platformExportEvidenceText),
      platformExportEvidence.evidenceBundleHash,
      platformExportEvidence.webBrowserMatrixSmokeHash,
      platformExportEvidence.desktopInstallerSmokeHash,
      platformExportEvidence.mobileStoreReadinessHash,
      platformExportEvidence.manifestTrustBundleHash,
      sha256Text(signedEvidenceText),
      verificationBundle.instructionsSha256,
    );
  } catch (error) {
    blockers.push(`godot_platform_promotion_evidence_failed:${messageFromError(error)}`);
    return baseReport(input, "failed", checks, blockers, warnings, 0, 0);
  }
}

function validatePlatformExportEvidence(
  report: Phase21GodotPlatformExportEvidenceBundleReport,
  expectedGodotExportReportPath: string,
  godotExport: Phase21GodotExportExecutionCliReport,
  blockers: string[],
  checks: string[],
): void {
  if (report.schemaVersion !== "phase21.godot_platform_export_evidence_bundle.v1") {
    blockers.push("platform_export_evidence_report_schema_invalid");
  }
  if (report.authority !== "non_canonical_godot_platform_export_evidence_bundle") {
    blockers.push("platform_export_evidence_report_authority_invalid");
  }
  if (report.canonicalAuthority !== false) blockers.push("platform_export_evidence_report_claims_canonical_authority");
  if (report.settlementAuthority !== false) blockers.push("platform_export_evidence_report_claims_settlement_authority");
  if (report.releaseApprovalAuthority !== false) blockers.push("platform_export_evidence_report_claims_release_approval_authority");
  if (report.status !== "ready_for_unsigned_platform_export_review") {
    blockers.push(`platform_export_evidence_report_not_ready:${report.status}`);
  }
  if (report.blockers.length > 0) blockers.push("platform_export_evidence_report_has_blockers");
  if (normalizePath(report.exportReportPath) !== normalizePath(expectedGodotExportReportPath)) {
    blockers.push("platform_export_evidence_report_export_path_mismatch");
  }
  if (!report.evidenceBundleHash || report.evidenceBundleHash !== computePhase21GodotPlatformExportEvidenceBundleHash(report)) {
    blockers.push("platform_export_evidence_bundle_hash_mismatch");
  } else {
    checks.push("platform_export_evidence_bundle_hash_verified");
  }
  if (!report.reportHash || report.reportHash !== computePhase21GodotPlatformExportEvidenceBundleReportHash(report)) {
    blockers.push("platform_export_evidence_report_hash_mismatch");
  } else {
    checks.push("platform_export_evidence_report_hash_verified");
  }
  for (const artifact of godotExport.artifacts) {
    const evidenceArtifact = report.artifacts.find((entry) => entry.target === artifact.target);
    if (!evidenceArtifact) {
      blockers.push(`platform_export_evidence_artifact_missing:${artifact.target}`);
      continue;
    }
    if (evidenceArtifact.artifactPath !== artifact.artifactPath) blockers.push(`platform_export_evidence_artifact_path_mismatch:${artifact.target}`);
    if (evidenceArtifact.sha256 !== artifact.sha256) blockers.push(`platform_export_evidence_artifact_hash_mismatch:${artifact.target}`);
    if (evidenceArtifact.sizeBytes !== artifact.sizeBytes) blockers.push(`platform_export_evidence_artifact_size_mismatch:${artifact.target}`);
  }
  if (godotExport.artifacts.some((artifact) => artifact.target === "web")) {
    if (!report.checks.includes("godot_web_browser_matrix_summary_bound")) {
      blockers.push("platform_export_evidence_web_browser_matrix_not_bound");
    }
    if (!report.webBrowserMatrixSmokeHash) {
      blockers.push("platform_export_evidence_web_browser_matrix_hash_missing");
    }
  }
  const selectedDesktopTargets = DESKTOP_TARGETS.filter((target) => godotExport.artifacts.some((artifact) => artifact.target === target));
  if (selectedDesktopTargets.length > 0) {
    if (!report.checks.includes("desktop_installer_smoke_bound_to_platform_export_evidence")) {
      blockers.push("platform_export_evidence_desktop_installer_smoke_not_bound");
    }
    if (!report.desktopInstallerSmokeHash) {
      blockers.push("platform_export_evidence_desktop_installer_smoke_hash_missing");
    }
    const desktopSmokeTargets = report.desktopInstallerSmokeTargets as readonly string[] | undefined;
    for (const target of selectedDesktopTargets) {
      if (!desktopSmokeTargets?.includes(target)) {
        blockers.push(`platform_export_evidence_desktop_installer_smoke_target_missing:${target}`);
      }
    }
  }
  const selectedMobileTargets = MOBILE_TARGETS.filter((target) => godotExport.artifacts.some((artifact) => artifact.target === target));
  if (selectedMobileTargets.length > 0) {
    if (!report.checks.includes("mobile_store_readiness_bound_to_platform_export_evidence")) {
      blockers.push("platform_export_evidence_mobile_store_readiness_not_bound");
    }
    if (!report.mobileStoreReadinessHash) {
      blockers.push("platform_export_evidence_mobile_store_readiness_hash_missing");
    }
    const mobileTargets = report.mobileStoreReadinessTargets as readonly string[] | undefined;
    for (const target of selectedMobileTargets) {
      if (!mobileTargets?.includes(target)) {
        blockers.push(`platform_export_evidence_mobile_store_readiness_target_missing:${target}`);
      }
    }
  }
  if (!report.checks.includes("manifest_trust_bundle_bound_to_platform_export_evidence")) {
    blockers.push("platform_export_evidence_manifest_trust_not_bound");
  }
  if (!report.manifestTrustBundleHash) {
    blockers.push("platform_export_evidence_manifest_trust_hash_missing");
  }
  if (!blockers.some((blocker) => blocker.startsWith("platform_export_evidence_"))) {
    checks.push("platform_export_evidence_bound_to_promotion");
  }
}

export function computePhase21GodotPlatformPromotionEvidenceReportHash(
  report:
    | Phase21GodotPlatformPromotionEvidenceReport
    | Omit<Phase21GodotPlatformPromotionEvidenceReport, "reportHash">,
): string {
  const { reportHash: _reportHash, ...payload } = report as Phase21GodotPlatformPromotionEvidenceReport;
  return sha256Text(stableJson(payload));
}

function validateGodotExport(
  report: Phase21GodotExportExecutionCliReport,
  blockers: string[],
  checks: string[],
): void {
  if (report.schemaVersion !== "phase21.godot_export_execution_cli.v1") blockers.push("godot_export_report_schema_invalid");
  if (report.canonicalAuthority !== false) blockers.push("godot_export_report_claims_canonical_authority");
  if (report.status !== "passed") blockers.push(`godot_export_report_not_passed:${report.status}`);
  if (report.blockers.length > 0) blockers.push("godot_export_report_has_blockers");
  if (!report.preExportSmoke || report.preExportSmoke.blockers.length > 0) blockers.push("godot_export_pre_export_smoke_missing_or_blocked");
  if (!report.productionSceneEvidence?.contentManifestSha256) blockers.push("godot_export_scene_manifest_hash_missing");
  const runtimeDependencyEvaluation = evaluatePhase21GodotRuntimeDependencyEvidence(report.productionSceneEvidence?.runtimeDependencies);
  blockers.push(...runtimeDependencyEvaluation.blockers);
  checks.push(...runtimeDependencyEvaluation.checks);
  if (report.artifacts.length > 0) checks.push("godot_export_artifacts_present");
}

function validateWebSmokeIfNeeded(
  godotExport: Phase21GodotExportExecutionCliReport,
  webSmoke: Phase21GodotWebExportSmokeReport | undefined,
  blockers: string[],
  checks: string[],
): void {
  if (!godotExport.artifacts.some((artifact) => artifact.target === "web")) return;
  if (!webSmoke) {
    blockers.push("godot_web_smoke_report_required_for_web_artifact");
    return;
  }
  if (webSmoke.schemaVersion !== "phase21.godot_web_export_smoke.v1") blockers.push("godot_web_smoke_report_schema_invalid");
  if (webSmoke.canonicalAuthority !== false) blockers.push("godot_web_smoke_report_claims_canonical_authority");
  if (webSmoke.status !== "passed") blockers.push(`godot_web_smoke_report_not_passed:${webSmoke.status}`);
  if (webSmoke.blockers.length > 0) blockers.push("godot_web_smoke_report_has_blockers");
  if (!webSmoke.probes.some((probe) => probe.path === "/index.html" && probe.passed)) {
    blockers.push("godot_web_smoke_index_html_probe_missing");
  }
  if (!webSmoke.probes.some((probe) => probe.path === "/index.wasm" && probe.passed)) {
    blockers.push("godot_web_smoke_wasm_probe_missing");
  }
  if (!blockers.some((blocker) => blocker.startsWith("godot_web_smoke_"))) checks.push("godot_web_smoke_bound");
}

function validateWebBrowserSmokeIfProvided(
  godotExport: Phase21GodotExportExecutionCliReport,
  browserSmoke: Phase21GodotWebBrowserSmokeReport | undefined,
  blockers: string[],
  checks: string[],
): void {
  if (!browserSmoke) return;
  if (!godotExport.artifacts.some((artifact) => artifact.target === "web")) {
    blockers.push("godot_web_browser_smoke_supplied_without_web_artifact");
    return;
  }
  if (browserSmoke.schemaVersion !== "phase21.godot_web_browser_smoke.v1") blockers.push("godot_web_browser_smoke_schema_invalid");
  if (browserSmoke.canonicalAuthority !== false) blockers.push("godot_web_browser_smoke_claims_canonical_authority");
  if (browserSmoke.status !== "passed") blockers.push(`godot_web_browser_smoke_not_passed:${browserSmoke.status}`);
  if (browserSmoke.blockers.length > 0) blockers.push("godot_web_browser_smoke_has_blockers");
  if (!browserSmoke.page) {
    blockers.push("godot_web_browser_smoke_page_missing");
  } else {
    if (browserSmoke.page.statusCode !== 200) blockers.push(`godot_web_browser_smoke_page_status_not_200:${browserSmoke.page.statusCode}`);
    if (browserSmoke.page.readyState !== "complete" && browserSmoke.page.readyState !== "interactive") {
      blockers.push(`godot_web_browser_smoke_ready_state_invalid:${browserSmoke.page.readyState}`);
    }
    if (browserSmoke.page.consoleErrors.length > 0) blockers.push("godot_web_browser_smoke_console_errors_present");
    if (browserSmoke.page.pageErrors.length > 0) blockers.push("godot_web_browser_smoke_page_errors_present");
  }
  if (!blockers.some((blocker) => blocker.startsWith("godot_web_browser_smoke_"))) checks.push("godot_web_browser_smoke_bound");
}

function validateManifest(
  manifest: Phase21ReleaseExportManifest,
  blockers: string[],
  checks: string[],
): void {
  if (manifest.schemaVersion !== "phase21.release_export_manifest.v1") blockers.push("release_manifest_schema_invalid");
  if (manifest.canonicalAuthority !== false) blockers.push("release_manifest_claims_canonical_authority");
  if (manifest.manifestHash !== computePhase21ReleaseExportManifestHash(manifest)) {
    blockers.push("release_manifest_hash_mismatch");
  }
  if (!Array.isArray(manifest.artifacts)) blockers.push("release_manifest_artifacts_missing");
  if (manifest.blockers.length > 0) {
    blockers.push(...manifest.blockers.map((blocker) => `release_manifest_has_blocker:${blocker}`));
  }
  if (!manifest.releaseEvidenceArtifacts?.some((artifact) => artifact.artifactKind === "phase19_local_security_evidence")) {
    blockers.push("release_manifest_phase19_security_evidence_missing");
  }
  if (!manifest.checks?.includes("phase19_security_evidence_bound_to_release_manifest")) {
    blockers.push("release_manifest_phase19_security_evidence_check_missing");
  }
  for (const target of PLATFORM_TARGETS) {
    const artifact = manifest.artifacts.find((entry) => entry.target === target);
    if (!artifact) blockers.push(`release_manifest_artifact_missing:${target}`);
    else if (!artifact.signed) blockers.push(`release_manifest_artifact_unsigned:${target}`);
  }
  if (!blockers.some((blocker) => blocker.startsWith("release_manifest_"))) checks.push("release_manifest_ready_for_platform_promotion");
}

function validateManifestMatchesGodotExport(
  manifest: Phase21ReleaseExportManifest,
  godotExport: Phase21GodotExportExecutionCliReport,
  blockers: string[],
  checks: string[],
): void {
  const exportByTarget = new Map(godotExport.artifacts.map((artifact) => [artifact.target, artifact]));
  for (const manifestArtifact of manifest.artifacts) {
    const exportArtifact = exportByTarget.get(manifestArtifact.target);
    if (!exportArtifact) {
      blockers.push(`godot_export_artifact_missing_for_manifest:${manifestArtifact.target}`);
      continue;
    }
    if (manifestArtifact.artifactPath !== exportArtifact.artifactPath) {
      blockers.push(`godot_export_manifest_path_mismatch:${manifestArtifact.target}`);
    }
    if (manifestArtifact.sha256 !== exportArtifact.sha256) {
      blockers.push(`godot_export_manifest_hash_mismatch:${manifestArtifact.target}`);
    }
    if (manifestArtifact.sizeBytes !== exportArtifact.sizeBytes) {
      blockers.push(`godot_export_manifest_size_mismatch:${manifestArtifact.target}`);
    }
  }
  if (!blockers.some((blocker) => blocker.startsWith("godot_export_manifest_") || blocker.startsWith("godot_export_artifact_missing_for_manifest"))) {
    checks.push("release_manifest_bound_to_godot_export_artifacts");
  }
}

function validateManifestMatchesPlatformEvidence(
  manifest: Phase21ReleaseExportManifest,
  platformEvidence: Phase21GodotPlatformExportEvidenceBundleReport,
  blockers: string[],
  checks: string[],
): void {
  const evidenceByTarget = new Map(platformEvidence.artifacts.map((artifact) => [artifact.target, artifact]));
  for (const manifestArtifact of manifest.artifacts) {
    const evidenceArtifact = evidenceByTarget.get(manifestArtifact.target);
    if (!evidenceArtifact) {
      blockers.push(`platform_export_evidence_artifact_missing_for_manifest:${manifestArtifact.target}`);
      continue;
    }
    if (manifestArtifact.artifactPath !== evidenceArtifact.artifactPath) {
      blockers.push(`platform_export_evidence_manifest_path_mismatch:${manifestArtifact.target}`);
    }
    if (manifestArtifact.sha256 !== evidenceArtifact.sha256) {
      blockers.push(`platform_export_evidence_manifest_hash_mismatch:${manifestArtifact.target}`);
    }
    if (manifestArtifact.sizeBytes !== evidenceArtifact.sizeBytes) {
      blockers.push(`platform_export_evidence_manifest_size_mismatch:${manifestArtifact.target}`);
    }
  }
  if (!blockers.some((blocker) => blocker.startsWith("platform_export_evidence_manifest_") || blocker.startsWith("platform_export_evidence_artifact_missing_for_manifest"))) {
    checks.push("release_manifest_bound_to_platform_export_evidence");
  }
}

function validateSignedEvidence(
  evidence: Phase21SignedArtifactEvidenceInput,
  manifest: Phase21ReleaseExportManifest,
  blockers: string[],
  checks: string[],
): void {
  const readiness = evaluatePhase21SignedArtifactEvidenceReadiness(evidence);
  blockers.push(...readiness.blockers.map((blocker) => `signed_artifact_evidence:${blocker}`));
  const evidenceByTarget = new Map(evidence.artifacts.map((artifact) => [artifact.target, artifact]));
  for (const target of PLATFORM_TARGETS) {
    const manifestArtifact = manifest.artifacts.find((artifact) => artifact.target === target);
    const evidenceArtifact = evidenceByTarget.get(target);
    if (manifestArtifact && evidenceArtifact && manifestArtifact.sha256 !== evidenceArtifact.artifactSha256) {
      blockers.push(`signed_artifact_evidence_manifest_hash_mismatch:${target}`);
    }
  }
  bindReleaseEvidenceArtifacts(evidence.releaseEvidenceArtifacts ?? [], manifest.releaseEvidenceArtifacts ?? [], blockers, checks);
  if (readiness.status === "ready_for_signature_review") checks.push("signed_artifact_evidence_ready_for_review");
}

function bindReleaseEvidenceArtifacts(
  evidenceArtifacts: readonly Phase21SignedArtifactReleaseEvidenceRef[],
  manifestArtifacts: readonly Phase21ReleaseEvidenceArtifact[],
  blockers: string[],
  checks: string[],
): void {
  const manifestByKey = new Map(manifestArtifacts.map((artifact) => [releaseEvidenceBindingKey(artifact), artifact]));
  const evidenceByKey = new Map(evidenceArtifacts.map((artifact) => [releaseEvidenceBindingKey(artifact), artifact]));
  const bindingBlockers: string[] = [];

  for (const artifact of manifestArtifacts) {
    const evidenceArtifact = evidenceByKey.get(releaseEvidenceBindingKey(artifact));
    if (!evidenceArtifact) {
      bindingBlockers.push(`signed_artifact_evidence_release_evidence_missing:${artifact.artifactKind}:${artifact.artifactId}`);
      continue;
    }
    if (evidenceArtifact.sha256 !== artifact.sha256) {
      bindingBlockers.push(`signed_artifact_evidence_release_evidence_hash_mismatch:${artifact.artifactKind}:${artifact.artifactId}`);
    }
    if (evidenceArtifact.authority !== artifact.authority) {
      bindingBlockers.push(`signed_artifact_evidence_release_evidence_authority_mismatch:${artifact.artifactKind}:${artifact.artifactId}`);
    }
  }

  for (const artifact of evidenceArtifacts) {
    if (!manifestByKey.has(releaseEvidenceBindingKey(artifact))) {
      bindingBlockers.push(`signed_artifact_evidence_release_evidence_not_in_manifest:${artifact.artifactKind}:${artifact.artifactId}`);
    }
  }

  blockers.push(...bindingBlockers);
  if (bindingBlockers.length === 0 && manifestArtifacts.length > 0) {
    checks.push("signed_artifact_evidence_release_evidence_bound_to_manifest");
  }
}

function validateVerificationBundle(
  report: Phase21PublicVerificationBundleReport,
  evidenceText: string,
  evidence: Phase21SignedArtifactEvidenceInput,
  blockers: string[],
  checks: string[],
): void {
  if (report.schemaVersion !== "phase21.public_verification_bundle.v1") blockers.push("verification_bundle_schema_invalid");
  if (report.canonicalAuthority !== false) blockers.push("verification_bundle_claims_canonical_authority");
  if (report.status !== "ready_for_publication") blockers.push(`verification_bundle_not_ready:${report.status}`);
  if (report.blockers.length > 0) blockers.push("verification_bundle_has_blockers");
  if (report.artifactCount !== evidence.artifacts.length) blockers.push("verification_bundle_artifact_count_mismatch");
  if (report.releaseEvidenceArtifactCount !== (evidence.releaseEvidenceArtifacts ?? []).length) {
    blockers.push("verification_bundle_release_evidence_count_mismatch");
  }
  bindVerificationBundleReleaseEvidence(report.releaseEvidenceArtifacts ?? [], evidence.releaseEvidenceArtifacts ?? [], blockers, checks);
  if (report.evidenceSha256 !== sha256Text(evidenceText)) blockers.push("verification_bundle_evidence_hash_mismatch");
  if (!report.instructionsSha256) blockers.push("verification_bundle_instructions_hash_missing");
  if (!blockers.some((blocker) => blocker.startsWith("verification_bundle_"))) checks.push("verification_bundle_bound_to_signed_evidence");
}

function bindVerificationBundleReleaseEvidence(
  bundleArtifacts: readonly Phase21SignedArtifactReleaseEvidenceRef[],
  evidenceArtifacts: readonly Phase21SignedArtifactReleaseEvidenceRef[],
  blockers: string[],
  checks: string[],
): void {
  const bundleByKey = new Map(bundleArtifacts.map((artifact) => [releaseEvidenceBindingKey(artifact), artifact]));
  const evidenceByKey = new Map(evidenceArtifacts.map((artifact) => [releaseEvidenceBindingKey(artifact), artifact]));
  const bindingBlockers: string[] = [];

  for (const artifact of evidenceArtifacts) {
    const bundleArtifact = bundleByKey.get(releaseEvidenceBindingKey(artifact));
    if (!bundleArtifact) {
      bindingBlockers.push(`verification_bundle_release_evidence_missing:${artifact.artifactKind}:${artifact.artifactId}`);
      continue;
    }
    if (bundleArtifact.sha256 !== artifact.sha256) {
      bindingBlockers.push(`verification_bundle_release_evidence_hash_mismatch:${artifact.artifactKind}:${artifact.artifactId}`);
    }
    if (bundleArtifact.authority !== artifact.authority) {
      bindingBlockers.push(`verification_bundle_release_evidence_authority_mismatch:${artifact.artifactKind}:${artifact.artifactId}`);
    }
  }

  for (const artifact of bundleArtifacts) {
    if (!evidenceByKey.has(releaseEvidenceBindingKey(artifact))) {
      bindingBlockers.push(`verification_bundle_release_evidence_not_in_signed_evidence:${artifact.artifactKind}:${artifact.artifactId}`);
    }
  }

  blockers.push(...bindingBlockers);
  if (bindingBlockers.length === 0 && evidenceArtifacts.length > 0) {
    checks.push("release_evidence_artifacts_bound_to_public_verification");
  }
}

function releaseEvidenceBindingKey(artifact: Phase21SignedArtifactReleaseEvidenceRef | Phase21ReleaseEvidenceArtifact): string {
  return `${artifact.artifactKind}:${artifact.artifactId}:${artifact.artifactPath.replace(/\\/g, "/")}`;
}

function baseReport(
  input: {
    godotExportReportPath?: string;
    godotWebSmokeReportPath?: string;
    godotWebBrowserSmokeReportPath?: string;
    platformExportEvidenceReportPath?: string;
    releaseManifestPath?: string;
    signedArtifactEvidencePath?: string;
    verificationBundleReportPath?: string;
  },
  status: Phase21GodotPlatformPromotionEvidenceReport["status"],
  checks: string[],
  blockers: string[],
  warnings: string[],
  artifactCount: number,
  signedArtifactCount: number,
  manifestHash?: string,
  platformExportEvidenceReportHash?: string,
  platformEvidenceBundleHash?: string,
  platformEvidenceWebBrowserMatrixSmokeHash?: string,
  platformEvidenceDesktopInstallerSmokeHash?: string,
  platformEvidenceMobileStoreReadinessHash?: string,
  platformEvidenceManifestTrustBundleHash?: string,
  signedEvidenceSha256?: string,
  verificationInstructionsSha256?: string,
): Phase21GodotPlatformPromotionEvidenceReport {
  const reportWithoutHash: Omit<Phase21GodotPlatformPromotionEvidenceReport, "reportHash"> = {
    schemaVersion: "phase21.godot_platform_promotion_evidence.v1",
    authority: "non_canonical_godot_platform_promotion_evidence",
    canonicalAuthority: false,
    status,
    godotExportReportPath: input.godotExportReportPath,
    godotWebSmokeReportPath: input.godotWebSmokeReportPath,
    godotWebBrowserSmokeReportPath: input.godotWebBrowserSmokeReportPath,
    platformExportEvidenceReportPath: input.platformExportEvidenceReportPath,
    releaseManifestPath: input.releaseManifestPath,
    signedArtifactEvidencePath: input.signedArtifactEvidencePath,
    verificationBundleReportPath: input.verificationBundleReportPath,
    artifactCount,
    signedArtifactCount,
    manifestHash,
    platformExportEvidenceReportHash,
    platformEvidenceBundleHash,
    platformEvidenceWebBrowserMatrixSmokeHash,
    platformEvidenceDesktopInstallerSmokeHash,
    platformEvidenceMobileStoreReadinessHash,
    platformEvidenceManifestTrustBundleHash,
    signedEvidenceSha256,
    verificationInstructionsSha256,
    checks,
    blockers,
    warnings,
  };
  return {
    ...reportWithoutHash,
    reportHash: computePhase21GodotPlatformPromotionEvidenceReportHash(reportWithoutHash),
  };
}

function parseArgs(args: readonly string[], env: Record<string, string | undefined>): ParsedArgs {
  const parsed: ParsedArgs = {
    godotExportReportPath: env.GODOT_EXPORT_REPORT_JSON,
    godotWebSmokeReportPath: env.GODOT_WEB_SMOKE_REPORT_JSON,
    godotWebBrowserSmokeReportPath: env.GODOT_WEB_BROWSER_SMOKE_REPORT_JSON,
    platformExportEvidenceReportPath: env.GODOT_PLATFORM_EXPORT_EVIDENCE_JSON,
    releaseManifestPath: env.RELEASE_MANIFEST_JSON,
    signedArtifactEvidencePath: env.SIGNED_ARTIFACT_EVIDENCE_JSON,
    verificationBundleReportPath: env.PUBLIC_VERIFICATION_BUNDLE_JSON,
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
    else if (arg === "--godot-web-browser-smoke-report") parsed.godotWebBrowserSmokeReportPath = value;
    else if (arg === "--platform-export-evidence-report") parsed.platformExportEvidenceReportPath = value;
    else if (arg === "--release-manifest") parsed.releaseManifestPath = value;
    else if (arg === "--signed-artifact-evidence") parsed.signedArtifactEvidencePath = value;
    else if (arg === "--verification-bundle-report") parsed.verificationBundleReportPath = value;
    else if (arg === "--out") parsed.reportOut = value;
    else throw new CliUsageError(`Unknown argument: ${arg}\n\n${USAGE}`);
    index++;
  }
  return parsed;
}

function sha256Text(text: string): string {
  return `sha256:${createHash("sha256").update(text).digest("hex")}`;
}

function normalizePath(path: string): string {
  return path.replace(/\\/g, "/");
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

function messageFromError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

class CliUsageError extends Error {}

const nodeIo: Phase21GodotPlatformPromotionEvidenceIo = {
  readText: (path) => readFile(path, "utf8"),
  writeText: (path, text) => writeFile(path, text, "utf8"),
  stdout: (text) => process.stdout.write(text),
  stderr: (text) => process.stderr.write(text),
  env: process.env,
};

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  runPhase21GodotPlatformPromotionEvidenceCli(process.argv.slice(2)).then(
    (report) => {
      process.exitCode = report.status === "ready_for_platform_review" ? 0 : 2;
    },
    (error) => {
      process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
      process.exitCode = error instanceof CliUsageError ? 2 : 1;
    },
  );
}
