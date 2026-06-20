import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import {
  buildPhase21GodotPlatformPromotionEvidenceReport,
  type Phase21GodotPlatformPromotionEvidenceReport,
} from "./phase21_godot_platform_promotion_evidence_cli_20260605";
import {
  buildPhase21GodotWebBrowserSmokeReport,
  runPlaywrightBrowserSmoke,
  type Phase21GodotWebBrowserPageSmoke,
  type Phase21GodotWebBrowserSmokeReport,
  type Phase21GodotWebBrowserSmokeRunInput,
} from "./phase21_godot_web_browser_smoke_cli_20260605";
import {
  buildPhase21GodotWebBrowserMatrixSmokeReport,
  type Phase21GodotWebBrowserMatrixSmokeReport,
} from "./phase21_godot_web_browser_matrix_smoke_cli_20260620";
import {
  buildPhase21GodotWebExportSmokeReport,
  startStaticGodotWebServer,
  type Phase21GodotWebExportSmokeReport,
  type Phase21GodotWebSmokeHttpResponse,
  type Phase21GodotWebSmokeServer,
} from "./phase21_godot_web_export_smoke_cli_20260605";
import {
  buildPhase21GodotWebExportEvidenceBundleReport,
  type Phase21GodotWebExportEvidenceBundleReport,
} from "./phase21_godot_web_export_evidence_bundle_cli_20260608";
import {
  buildPhase21GodotPlatformExportEvidenceBundleReport,
  type Phase21GodotPlatformExportEvidenceBundleReport,
} from "./phase21_godot_platform_export_evidence_bundle_cli_20260608";
import {
  buildPhase21DesktopInstallerSmokeReport,
  type Phase21DesktopInstallerSmokeReport,
} from "./phase21_desktop_installer_smoke_cli_20260620";
import {
  buildPhase21MobileStoreReadinessReport,
  type Phase21MobileStoreReadinessReport,
} from "./phase21_mobile_store_readiness_cli_20260620";
import {
  evaluatePhase21ManifestTrustBundle,
  parsePhase21ManifestTrustBundle,
  PHASE21_MANIFEST_TRUST_BUNDLE_PATH,
  type Phase21ManifestTrustBundleReport,
} from "../manifest-trust/phase21_manifest_trust_bundle_20260606";
import {
  buildPhase21PublicVerificationBundleReport,
  type Phase21PublicVerificationBundleReport,
} from "./phase21_public_verification_bundle_cli_20260531";
import {
  buildPhase21ReleaseManifestFromGodotExportReport,
  type Phase21ReleaseManifestFromGodotExportReport,
} from "./phase21_release_manifest_from_godot_export_cli_20260605";
import type { Phase21ReleaseChannel, Phase21ReleaseExportTarget } from "./phase21_release_export_signing_20260531";
import {
  buildPhase21SignedArtifactEvidenceFromManifestReport,
  type Phase21SignedArtifactEvidenceFromManifestReport,
} from "./phase21_signed_artifact_evidence_from_manifest_cli_20260605";
import {
  buildPhase21SignedArtifactEvidenceCliReport,
  type Phase21SignedArtifactEvidenceCliReport,
} from "./phase21_signed_artifact_evidence_cli_20260605";

export interface Phase21GodotPromotionPipelineReport {
  schemaVersion: "phase21.godot_promotion_pipeline.v1";
  authority: "non_canonical_godot_promotion_pipeline";
  canonicalAuthority: false;
  status: "ready_for_platform_review" | "blocked" | "failed";
  stage:
    | "preflight"
    | "web_smoke"
    | "manifest"
    | "signed_artifacts"
    | "signed_artifact_validation"
    | "verification_bundle"
    | "web_browser_smoke"
    | "web_browser_matrix_smoke"
    | "desktop_installer_smoke"
    | "mobile_store_readiness"
    | "manifest_trust"
    | "web_export_evidence"
    | "platform_export_evidence"
    | "platform_promotion";
  outputs: {
    releaseManifest?: string;
    webSmokeReport?: string;
    signedArtifactEvidence?: string;
    verificationInstructions?: string;
    verificationBundleReport?: string;
    webBrowserSmokeReport?: string;
    webBrowserMatrixReport?: string;
    desktopInstallerSmokeReport?: string;
    mobileStoreReadinessReport?: string;
    manifestTrustReport?: string;
    webExportEvidenceReport?: string;
    platformExportEvidenceReport?: string;
    platformPromotionReport?: string;
  };
  manifest?: Phase21ReleaseManifestFromGodotExportReport;
  webSmoke?: Phase21GodotWebExportSmokeReport;
  signedArtifacts?: Phase21SignedArtifactEvidenceFromManifestReport;
  signedArtifactValidation?: Phase21SignedArtifactEvidenceCliReport;
  verificationBundle?: Phase21PublicVerificationBundleReport;
  webBrowserSmoke?: Phase21GodotWebBrowserSmokeReport;
  webBrowserMatrix?: Phase21GodotWebBrowserMatrixSmokeReport;
  desktopInstallerSmoke?: Phase21DesktopInstallerSmokeReport;
  mobileStoreReadiness?: Phase21MobileStoreReadinessReport;
  manifestTrust?: Phase21ManifestTrustBundleReport;
  webExportEvidence?: Phase21GodotWebExportEvidenceBundleReport;
  platformExportEvidence?: Phase21GodotPlatformExportEvidenceBundleReport;
  platformPromotion?: Phase21GodotPlatformPromotionEvidenceReport;
  checks: string[];
  blockers: string[];
  warnings: string[];
  pipelineHash: string;
  reportHash: string;
}

export interface Phase21GodotPromotionPipelineIo {
  readText(path: string): Promise<string>;
  writeText(path: string, text: string): Promise<void>;
  startServer(root: string, host: string, port: number): Promise<Phase21GodotWebSmokeServer>;
  requestBinary(url: string): Promise<Phase21GodotWebSmokeHttpResponse>;
  runBrowserSmoke(input: Phase21GodotWebBrowserSmokeRunInput): Promise<Phase21GodotWebBrowserPageSmoke>;
  stdout(text: string): void;
  stderr(text: string): void;
  env: Record<string, string | undefined>;
}

interface ParsedArgs {
  godotExportReportPath?: string;
  godotWebSmokeReportPath?: string;
  godotWebSmokeOut?: string;
  godotWebSmokeHost?: string;
  godotWebSmokePort?: number;
  godotWebBrowserSmokeReportPath?: string;
  godotWebBrowserMatrixReportPath?: string;
  godotWebBrowserMatrixConfigPath?: string;
  godotWebBrowserMatrixReportOut?: string;
  godotWebBrowserExecutablePath?: string;
  godotWebBrowserSmokeOut?: string;
  godotWebBrowserSmokeHost?: string;
  godotWebBrowserSmokePort?: number;
  godotWebBrowserSmokeTimeoutMs?: number;
  desktopInstallerSmokeReportPath?: string;
  desktopInstallerSmokeOut?: string;
  mobileStoreReadinessReportPath?: string;
  mobileStoreReadinessOut?: string;
  manifestTrustReportPath?: string;
  manifestTrustBundlePath?: string;
  manifestTrustOut?: string;
  settlementPackagePath?: string;
  securityEvidencePackagePath?: string;
  signatureMetadataPath?: string;
  releaseId?: string;
  version?: string;
  channel?: Phase21ReleaseChannel;
  buildRef?: string;
  chainId?: number;
  settlementRegistry?: string;
  titleRegistry?: string;
  signedTargets: Phase21ReleaseExportTarget[];
  manifestOut?: string;
  signedArtifactEvidenceOut?: string;
  verificationInstructionsOut?: string;
  verificationBundleReportOut?: string;
  webExportEvidenceReportOut?: string;
  platformExportEvidenceReportOut?: string;
  platformPromotionReportOut?: string;
  reportOut?: string;
  pretty: boolean;
}

const USAGE = [
  "Usage: npm run release:godot-promotion-pipeline -- --godot-export-report <godot-export.json> --signature-metadata <signature-metadata.json> --settlement-package <package.json> --security-evidence-package <phase19-local-security-evidence.json> --release-id <id> --version <version> --channel <channel> --build-ref <sha> --chain-id <id> --settlement-registry <address> --manifest-out <manifest.json> --signed-artifact-evidence-out <signed-artifact-evidence.json> --verification-instructions-out <VERIFY.md> --verification-bundle-report-out <verification-report.json> --platform-promotion-report-out <promotion-report.json> [--godot-web-smoke-report <web-smoke.json>] [--godot-web-smoke-out <web-smoke.json>] [--godot-web-browser-smoke-report <browser-smoke.json>] [--godot-web-browser-matrix-report <browser-matrix.json>] [--godot-web-browser-matrix-config <browser-matrix-config.json> --godot-web-browser-matrix-out <browser-matrix.json>] [--godot-web-browser-executable <path> --godot-web-browser-smoke-out <browser-smoke.json>] [--desktop-installer-smoke-report <desktop-smoke.json>] [--desktop-installer-smoke-out <desktop-smoke.json>] [--mobile-store-readiness-report <mobile-store.json>] [--mobile-store-readiness-out <mobile-store.json>] [--manifest-trust-report <manifest-trust.json>] [--manifest-trust-bundle <bundle.json> --manifest-trust-out <manifest-trust.json>] [--godot-web-evidence-report-out <web-evidence.json>] [--platform-export-evidence-report-out <platform-evidence.json>] [--title-registry <address>] [--signed-target <target>] [--out <pipeline-report.json>] [--pretty]",
  "",
  "Targets: android, ios, windows, macos, linux, web.",
  "Channels: dev, internal, alpha, beta, release-candidate, production.",
  "Environment fallbacks: GODOT_EXPORT_REPORT_JSON, GODOT_WEB_SMOKE_REPORT_JSON, GODOT_WEB_SMOKE_REPORT_OUT, GODOT_WEB_BROWSER_SMOKE_REPORT_JSON, GODOT_WEB_BROWSER_MATRIX_REPORT_JSON, GODOT_WEB_BROWSER_MATRIX_CONFIG_JSON, GODOT_WEB_BROWSER_MATRIX_REPORT_OUT, GODOT_WEB_BROWSER_EXECUTABLE, DESKTOP_INSTALLER_SMOKE_REPORT_JSON, DESKTOP_INSTALLER_SMOKE_REPORT_OUT, MOBILE_STORE_READINESS_REPORT_JSON, MOBILE_STORE_READINESS_REPORT_OUT, MANIFEST_TRUST_REPORT_JSON, MANIFEST_TRUST_BUNDLE_JSON, MANIFEST_TRUST_REPORT_OUT, SETTLEMENT_PACKAGE_JSON, PHASE19_SECURITY_EVIDENCE_PACKAGE_JSON, SIGNED_ARTIFACT_SIGNATURE_METADATA_JSON, RELEASE_ID, RELEASE_VERSION, RELEASE_CHANNEL, RELEASE_BUILD_REF, RELEASE_CHAIN_ID, SETTLEMENT_REGISTRY_ADDRESS, TITLE_REGISTRY_ADDRESS.",
].join("\n");

const TARGETS: Phase21ReleaseExportTarget[] = ["android", "ios", "windows", "macos", "linux", "web"];
const CHANNELS: Phase21ReleaseChannel[] = ["dev", "internal", "alpha", "beta", "release-candidate", "production"];

export function computePhase21GodotPromotionPipelineHash(
  report:
    | Phase21GodotPromotionPipelineReport
    | Omit<Phase21GodotPromotionPipelineReport, "pipelineHash">
    | Omit<Phase21GodotPromotionPipelineReport, "pipelineHash" | "reportHash">,
): string {
  const payload = { ...report } as Record<string, unknown>;
  delete payload.pipelineHash;
  delete payload.reportHash;
  return stableHash(payload);
}

export function computePhase21GodotPromotionPipelineReportHash(
  report: Phase21GodotPromotionPipelineReport | Omit<Phase21GodotPromotionPipelineReport, "reportHash">,
): string {
  const payload = { ...report } as Record<string, unknown>;
  delete payload.reportHash;
  return stableHash(payload);
}

export async function runPhase21GodotPromotionPipelineCli(
  args: readonly string[],
  io: Phase21GodotPromotionPipelineIo = nodeIo,
): Promise<Phase21GodotPromotionPipelineReport> {
  const parsed = parseArgs(args, io.env);
  const report = await buildPhase21GodotPromotionPipelineReport(parsed, io);
  const json = `${JSON.stringify(report, null, parsed.pretty ? 2 : 0)}\n`;
  if (parsed.reportOut) await io.writeText(parsed.reportOut, json);
  else io.stdout(json);
  if (report.status !== "ready_for_platform_review") {
    io.stderr(`Phase 21 Godot promotion pipeline ${report.status} at ${report.stage}: ${report.blockers.join(", ")}\n`);
  }
  return report;
}

export async function buildPhase21GodotPromotionPipelineReport(
  input: Omit<ParsedArgs, "pretty">,
  io: Pick<Phase21GodotPromotionPipelineIo, "readText" | "writeText"> &
    Partial<Pick<Phase21GodotPromotionPipelineIo, "startServer" | "requestBinary" | "runBrowserSmoke">>,
): Promise<Phase21GodotPromotionPipelineReport> {
  const checks: string[] = [];
  const blockers: string[] = [];
  const warnings = [
    "godot_promotion_pipeline_is_not_signing_platform_or_release_approval",
    "external_iOS_signing_notarization_store_and_platform_approval_remain_required",
  ];
  validatePreflight(input, blockers);
  if (blockers.length > 0) return baseReport(input, "blocked", "preflight", checks, blockers, warnings);

  try {
    const webSmoke = await maybeBuildWebSmoke(input, io, checks, blockers);
    if (blockers.length > 0) {
      return baseReport(input, "blocked", "web_smoke", checks, prefixBlockers("web_smoke", blockers), warnings, {
        webSmoke,
      });
    }
    const webSmokeReportPath = input.godotWebSmokeReportPath ?? input.godotWebSmokeOut;
    const manifest = await buildPhase21ReleaseManifestFromGodotExportReport(
      {
        godotExportReportPath: input.godotExportReportPath,
        godotWebSmokeReportPath: webSmokeReportPath,
        settlementPackagePath: input.settlementPackagePath,
        securityEvidencePackagePath: input.securityEvidencePackagePath,
        manifestOut: input.manifestOut,
        releaseId: input.releaseId,
        version: input.version,
        channel: input.channel,
        buildRef: input.buildRef,
        chainId: input.chainId,
        settlementRegistry: input.settlementRegistry,
        titleRegistry: input.titleRegistry,
        signedTargets: input.signedTargets,
      },
      io,
    );
    checks.push("release_manifest_stage_executed");
    if (manifest.status !== "ready_for_signature") {
      return baseReport(input, "blocked", "manifest", checks, prefixBlockers("manifest", manifest.blockers), warnings, {
        webSmoke,
        manifest,
      });
    }

    const signedArtifacts = await buildPhase21SignedArtifactEvidenceFromManifestReport(
      {
        releaseManifestPath: input.manifestOut,
        signatureMetadataPath: input.signatureMetadataPath,
        evidenceOut: input.signedArtifactEvidenceOut,
      },
      io,
    );
    checks.push("signed_artifacts_stage_executed");
    if (signedArtifacts.status !== "ready_for_signature_review") {
      return baseReport(
        input,
        "blocked",
        "signed_artifacts",
        checks,
        prefixBlockers("signed_artifacts", signedArtifacts.blockers),
        warnings,
        { webSmoke, manifest, signedArtifacts },
      );
    }

    const signedArtifactValidation = await buildPhase21SignedArtifactEvidenceCliReport(
      {
        evidencePath: input.signedArtifactEvidenceOut,
        releaseManifestPath: input.manifestOut,
      },
      io,
    );
    checks.push("signed_artifact_validation_stage_executed");
    if (signedArtifactValidation.status !== "ready_for_signature_review") {
      return baseReport(
        input,
        "blocked",
        "signed_artifact_validation",
        checks,
        prefixBlockers("signed_artifact_validation", signedArtifactValidation.blockers),
        warnings,
        { webSmoke, manifest, signedArtifacts, signedArtifactValidation },
      );
    }

    const verificationBundle = await buildPhase21PublicVerificationBundleReport(
      {
        evidencePath: input.signedArtifactEvidenceOut,
        instructionsOut: input.verificationInstructionsOut,
        reportOut: input.verificationBundleReportOut,
      },
      io,
    );
    checks.push("verification_bundle_stage_executed");
    if (verificationBundle.status !== "ready_for_publication") {
      return baseReport(
        input,
        "blocked",
        "verification_bundle",
        checks,
        prefixBlockers("verification_bundle", verificationBundle.blockers),
        warnings,
        { webSmoke, manifest, signedArtifacts, signedArtifactValidation, verificationBundle },
      );
    }
    await io.writeText(input.verificationBundleReportOut as string, `${JSON.stringify(verificationBundle, null, 2)}\n`);
    checks.push("verification_bundle_report_written");

    const webBrowserSmoke = await maybeBuildWebBrowserSmoke(input, io, checks, blockers);
    if (blockers.length > 0) {
      return baseReport(
        input,
        "blocked",
        "web_browser_smoke",
        checks,
        prefixBlockers("web_browser_smoke", blockers),
        warnings,
        { webSmoke, manifest, signedArtifacts, signedArtifactValidation, verificationBundle, webBrowserSmoke },
      );
    }
    const webBrowserSmokeReportPath = input.godotWebBrowserSmokeReportPath ?? input.godotWebBrowserSmokeOut;
    const webBrowserMatrix = await maybeBuildWebBrowserMatrix(input, io, checks, blockers);
    if (blockers.length > 0) {
      return baseReport(
        input,
        "blocked",
        "web_browser_matrix_smoke",
        checks,
        prefixBlockers("web_browser_matrix_smoke", blockers),
        warnings,
        { webSmoke, manifest, signedArtifacts, signedArtifactValidation, verificationBundle, webBrowserSmoke, webBrowserMatrix },
      );
    }
    const webBrowserMatrixReportPath = input.godotWebBrowserMatrixReportPath ?? input.godotWebBrowserMatrixReportOut;
    const desktopInstallerSmoke = await maybeBuildDesktopInstallerSmoke(input, io, checks, blockers);
    if (blockers.length > 0) {
      return baseReport(
        input,
        "blocked",
        "desktop_installer_smoke",
        checks,
        prefixBlockers("desktop_installer_smoke", blockers),
        warnings,
        { webSmoke, manifest, signedArtifacts, signedArtifactValidation, verificationBundle, webBrowserSmoke, webBrowserMatrix, desktopInstallerSmoke },
      );
    }
    const desktopInstallerSmokeReportPath = input.desktopInstallerSmokeReportPath ?? input.desktopInstallerSmokeOut;
    const mobileStoreReadiness = await maybeBuildMobileStoreReadiness(input, io, checks, blockers);
    if (blockers.length > 0) {
      return baseReport(
        input,
        "blocked",
        "mobile_store_readiness",
        checks,
        prefixBlockers("mobile_store_readiness", blockers),
        warnings,
        { webSmoke, manifest, signedArtifacts, signedArtifactValidation, verificationBundle, webBrowserSmoke, webBrowserMatrix, desktopInstallerSmoke, mobileStoreReadiness },
      );
    }
    const mobileStoreReadinessReportPath = input.mobileStoreReadinessReportPath ?? input.mobileStoreReadinessOut;
    const manifestTrust = await maybeBuildManifestTrust(input, io, checks, blockers);
    if (blockers.length > 0) {
      return baseReport(
        input,
        "blocked",
        "manifest_trust",
        checks,
        prefixBlockers("manifest_trust", blockers),
        warnings,
        { webSmoke, manifest, signedArtifacts, signedArtifactValidation, verificationBundle, webBrowserSmoke, webBrowserMatrix, desktopInstallerSmoke, mobileStoreReadiness, manifestTrust },
      );
    }
    const manifestTrustReportPath = input.manifestTrustReportPath ?? input.manifestTrustOut;
    const webExportEvidenceReportPath = resolveWebExportEvidenceReportOut(input);
    const platformExportEvidenceReportPath = resolvePlatformExportEvidenceReportOut(input);

    const webExportEvidence = await buildPhase21GodotWebExportEvidenceBundleReport(
      {
        exportReportPath: input.godotExportReportPath,
        webSmokeReportPath,
        webBrowserSmokeReportPath,
        webBrowserMatrixReportPath,
      },
      io,
    );
    checks.push("web_export_evidence_stage_executed");
    if (webExportEvidence.status !== "ready_for_web_export_review") {
      return baseReport(
        input,
        "blocked",
        "web_export_evidence",
        checks,
        prefixBlockers("web_export_evidence", webExportEvidence.blockers),
        warnings,
        { webSmoke, manifest, signedArtifacts, signedArtifactValidation, verificationBundle, webBrowserSmoke, webBrowserMatrix, webExportEvidence },
      );
    }
    await io.writeText(webExportEvidenceReportPath, `${JSON.stringify(webExportEvidence, null, 2)}\n`);
    checks.push("web_export_evidence_report_written");

    const platformExportEvidence = await buildPhase21GodotPlatformExportEvidenceBundleReport(
      {
        exportReportPath: input.godotExportReportPath,
        webEvidenceReportPath: webExportEvidenceReportPath,
        desktopInstallerSmokeReportPath,
        mobileStoreReadinessReportPath,
        manifestTrustReportPath,
      },
      io,
    );
    checks.push("platform_export_evidence_stage_executed");
    if (platformExportEvidence.status !== "ready_for_unsigned_platform_export_review") {
      return baseReport(
        input,
        "blocked",
        "platform_export_evidence",
        checks,
        prefixBlockers("platform_export_evidence", platformExportEvidence.blockers),
        warnings,
        { webSmoke, manifest, signedArtifacts, signedArtifactValidation, verificationBundle, webBrowserSmoke, webBrowserMatrix, desktopInstallerSmoke, mobileStoreReadiness, manifestTrust, webExportEvidence, platformExportEvidence },
      );
    }
    await io.writeText(platformExportEvidenceReportPath, `${JSON.stringify(platformExportEvidence, null, 2)}\n`);
    checks.push("platform_export_evidence_report_written");

    const platformPromotion = await buildPhase21GodotPlatformPromotionEvidenceReport(
      {
        godotExportReportPath: input.godotExportReportPath,
        godotWebSmokeReportPath: webSmokeReportPath,
        godotWebBrowserSmokeReportPath: webBrowserSmokeReportPath,
        platformExportEvidenceReportPath,
        releaseManifestPath: input.manifestOut,
        signedArtifactEvidencePath: input.signedArtifactEvidenceOut,
        verificationBundleReportPath: input.verificationBundleReportOut,
      },
      io,
    );
    checks.push("platform_promotion_stage_executed");
    if (platformPromotion.status !== "ready_for_platform_review") {
      return baseReport(
        input,
        "blocked",
        "platform_promotion",
        checks,
        prefixBlockers("platform_promotion", platformPromotion.blockers),
        warnings,
        { webSmoke, manifest, signedArtifacts, signedArtifactValidation, verificationBundle, webBrowserSmoke, webBrowserMatrix, desktopInstallerSmoke, mobileStoreReadiness, manifestTrust, webExportEvidence, platformExportEvidence, platformPromotion },
      );
    }
    await io.writeText(input.platformPromotionReportOut as string, `${JSON.stringify(platformPromotion, null, 2)}\n`);
    checks.push("platform_promotion_report_written");

    checks.push("godot_promotion_pipeline_ready_for_platform_review");
    return baseReport(input, "ready_for_platform_review", "platform_promotion", checks, [], warnings, {
      webSmoke,
      manifest,
      signedArtifacts,
      signedArtifactValidation,
      verificationBundle,
      webBrowserSmoke,
      webBrowserMatrix,
      desktopInstallerSmoke,
      mobileStoreReadiness,
      manifestTrust,
      webExportEvidence,
      platformExportEvidence,
      platformPromotion,
    });
  } catch (error) {
    blockers.push(`godot_promotion_pipeline_failed:${messageFromError(error)}`);
    return baseReport(input, "failed", "preflight", checks, blockers, warnings);
  }
}

function validatePreflight(input: Omit<ParsedArgs, "pretty">, blockers: string[]): void {
  if (!input.godotExportReportPath) blockers.push("godot_export_report_path_missing");
  if (!input.settlementPackagePath) blockers.push("settlement_package_path_missing");
  if (!input.securityEvidencePackagePath) blockers.push("security_evidence_package_path_missing");
  if (!input.signatureMetadataPath) blockers.push("signature_metadata_path_missing");
  if (!input.releaseId) blockers.push("release_id_missing");
  if (!input.version) blockers.push("release_version_missing");
  if (!input.channel) blockers.push("release_channel_missing");
  if (!input.buildRef) blockers.push("build_ref_missing");
  if (!input.chainId) blockers.push("chain_id_missing");
  if (!input.settlementRegistry) blockers.push("settlement_registry_missing");
  if (!input.manifestOut) blockers.push("manifest_output_missing");
  if (!input.signedArtifactEvidenceOut) blockers.push("signed_artifact_evidence_output_missing");
  if (!input.verificationInstructionsOut) blockers.push("verification_instructions_output_missing");
  if (!input.verificationBundleReportOut) blockers.push("verification_bundle_report_output_missing");
  if (!input.platformPromotionReportOut) blockers.push("platform_promotion_report_output_missing");
  if (input.godotWebSmokeOut && input.godotWebSmokeReportPath) blockers.push("godot_web_smoke_report_ambiguous");
  if (input.desktopInstallerSmokeOut && input.desktopInstallerSmokeReportPath) blockers.push("desktop_installer_smoke_report_ambiguous");
  if (input.mobileStoreReadinessOut && input.mobileStoreReadinessReportPath) blockers.push("mobile_store_readiness_report_ambiguous");
  if (input.manifestTrustOut && input.manifestTrustReportPath) blockers.push("manifest_trust_report_ambiguous");
  if (!input.manifestTrustReportPath && !input.manifestTrustOut) blockers.push("manifest_trust_report_output_missing");
  if (
    input.godotWebSmokePort !== undefined &&
    (!Number.isInteger(input.godotWebSmokePort) || input.godotWebSmokePort < 0 || input.godotWebSmokePort > 65535)
  ) {
    blockers.push("godot_web_smoke_port_invalid");
  }
  if (input.godotWebBrowserExecutablePath && !input.godotWebBrowserSmokeOut && !input.godotWebBrowserSmokeReportPath) {
    blockers.push("godot_web_browser_smoke_output_missing");
  }
  if (input.godotWebBrowserSmokeOut && !input.godotWebBrowserExecutablePath) {
    blockers.push("godot_web_browser_executable_missing");
  }
  if (input.godotWebBrowserMatrixConfigPath && !input.godotWebBrowserMatrixReportOut && !input.godotWebBrowserMatrixReportPath) {
    blockers.push("godot_web_browser_matrix_output_missing");
  }
  if (input.godotWebBrowserMatrixReportOut && !input.godotWebBrowserMatrixConfigPath && !input.godotWebBrowserMatrixReportPath) {
    blockers.push("godot_web_browser_matrix_config_missing");
  }
  if (input.godotWebBrowserSmokePort !== undefined && (!Number.isInteger(input.godotWebBrowserSmokePort) || input.godotWebBrowserSmokePort < 0 || input.godotWebBrowserSmokePort > 65535)) {
    blockers.push("godot_web_browser_smoke_port_invalid");
  }
  if (input.godotWebBrowserSmokeTimeoutMs !== undefined && (!Number.isInteger(input.godotWebBrowserSmokeTimeoutMs) || input.godotWebBrowserSmokeTimeoutMs <= 0)) {
    blockers.push("godot_web_browser_smoke_timeout_ms_invalid");
  }
}

function resolveWebExportEvidenceReportOut(input: Partial<ParsedArgs>): string {
  if (input.webExportEvidenceReportOut) return input.webExportEvidenceReportOut;
  return `${input.platformPromotionReportOut}.web-export-evidence.json`;
}

function resolvePlatformExportEvidenceReportOut(input: Partial<ParsedArgs>): string {
  if (input.platformExportEvidenceReportOut) return input.platformExportEvidenceReportOut;
  return `${input.platformPromotionReportOut}.platform-export-evidence.json`;
}

async function maybeBuildWebSmoke(
  input: Omit<ParsedArgs, "pretty">,
  io: Pick<Phase21GodotPromotionPipelineIo, "readText" | "writeText"> &
    Partial<Pick<Phase21GodotPromotionPipelineIo, "startServer" | "requestBinary">>,
  checks: string[],
  blockers: string[],
): Promise<Phase21GodotWebExportSmokeReport | undefined> {
  if (input.godotWebSmokeReportPath || !input.godotWebSmokeOut) {
    if (input.godotWebSmokeReportPath) checks.push("web_smoke_report_supplied");
    return undefined;
  }
  if (!io.startServer || !io.requestBinary) {
    blockers.push("godot_web_smoke_runtime_missing");
    return undefined;
  }
  const webSmoke = await buildPhase21GodotWebExportSmokeReport(
    {
      exportReportPath: input.godotExportReportPath,
      host: input.godotWebSmokeHost,
      port: input.godotWebSmokePort,
    },
    {
      readText: io.readText,
      startServer: io.startServer,
      requestBinary: io.requestBinary,
    },
  );
  checks.push("web_smoke_stage_executed");
  await io.writeText(input.godotWebSmokeOut, `${JSON.stringify(webSmoke, null, 2)}\n`);
  checks.push("web_smoke_report_written");
  if (webSmoke.status !== "passed") blockers.push(...webSmoke.blockers);
  return webSmoke;
}

async function maybeBuildWebBrowserSmoke(
  input: Omit<ParsedArgs, "pretty">,
  io: Pick<Phase21GodotPromotionPipelineIo, "readText" | "writeText"> &
    Partial<Pick<Phase21GodotPromotionPipelineIo, "startServer" | "runBrowserSmoke">>,
  checks: string[],
  blockers: string[],
): Promise<Phase21GodotWebBrowserSmokeReport | undefined> {
  if (input.godotWebBrowserSmokeReportPath || !input.godotWebBrowserExecutablePath || !input.godotWebBrowserSmokeOut) {
    if (input.godotWebBrowserSmokeReportPath) checks.push("web_browser_smoke_report_supplied");
    return undefined;
  }
  if (!io.startServer || !io.runBrowserSmoke) {
    blockers.push("godot_web_browser_smoke_runtime_missing");
    return undefined;
  }
  const webBrowserSmoke = await buildPhase21GodotWebBrowserSmokeReport(
    {
      exportReportPath: input.godotExportReportPath,
      browserExecutablePath: input.godotWebBrowserExecutablePath,
      host: input.godotWebBrowserSmokeHost,
      port: input.godotWebBrowserSmokePort,
      timeoutMs: input.godotWebBrowserSmokeTimeoutMs,
    },
    {
      readText: io.readText,
      startServer: io.startServer,
      runBrowserSmoke: io.runBrowserSmoke,
    },
  );
  checks.push("web_browser_smoke_stage_executed");
  await io.writeText(input.godotWebBrowserSmokeOut, `${JSON.stringify(webBrowserSmoke, null, 2)}\n`);
  checks.push("web_browser_smoke_report_written");
  if (webBrowserSmoke.status !== "passed") blockers.push(...webBrowserSmoke.blockers);
  return webBrowserSmoke;
}

async function maybeBuildWebBrowserMatrix(
  input: Omit<ParsedArgs, "pretty">,
  io: Pick<Phase21GodotPromotionPipelineIo, "readText" | "writeText"> &
    Partial<Pick<Phase21GodotPromotionPipelineIo, "startServer" | "runBrowserSmoke">>,
  checks: string[],
  blockers: string[],
): Promise<Phase21GodotWebBrowserMatrixSmokeReport | undefined> {
  if (input.godotWebBrowserMatrixReportPath || !input.godotWebBrowserMatrixConfigPath || !input.godotWebBrowserMatrixReportOut) {
    if (input.godotWebBrowserMatrixReportPath) checks.push("web_browser_matrix_report_supplied");
    return undefined;
  }
  if (!io.startServer || !io.runBrowserSmoke) {
    blockers.push("godot_web_browser_matrix_runtime_missing");
    return undefined;
  }
  const webBrowserMatrix = await buildPhase21GodotWebBrowserMatrixSmokeReport(
    {
      exportReportPath: input.godotExportReportPath,
      matrixConfigPath: input.godotWebBrowserMatrixConfigPath,
    },
    {
      readText: io.readText,
      startServer: io.startServer,
      runBrowserSmoke: io.runBrowserSmoke,
    },
  );
  checks.push("web_browser_matrix_stage_executed");
  await io.writeText(input.godotWebBrowserMatrixReportOut, `${JSON.stringify(webBrowserMatrix, null, 2)}\n`);
  checks.push("web_browser_matrix_report_written");
  if (webBrowserMatrix.status !== "passed") blockers.push(...webBrowserMatrix.blockers);
  return webBrowserMatrix;
}

async function maybeBuildDesktopInstallerSmoke(
  input: Omit<ParsedArgs, "pretty">,
  io: Pick<Phase21GodotPromotionPipelineIo, "readText" | "writeText">,
  checks: string[],
  blockers: string[],
): Promise<Phase21DesktopInstallerSmokeReport | undefined> {
  if (input.desktopInstallerSmokeReportPath || !input.desktopInstallerSmokeOut) {
    if (input.desktopInstallerSmokeReportPath) checks.push("desktop_installer_smoke_report_supplied");
    return undefined;
  }
  const desktopInstallerSmoke = await buildPhase21DesktopInstallerSmokeReport(
    { exportReportPath: input.godotExportReportPath },
    io,
  );
  checks.push("desktop_installer_smoke_stage_executed");
  await io.writeText(input.desktopInstallerSmokeOut, `${JSON.stringify(desktopInstallerSmoke, null, 2)}\n`);
  checks.push("desktop_installer_smoke_report_written");
  if (desktopInstallerSmoke.status !== "passed") blockers.push(...desktopInstallerSmoke.blockers);
  return desktopInstallerSmoke;
}

async function maybeBuildMobileStoreReadiness(
  input: Omit<ParsedArgs, "pretty">,
  io: Pick<Phase21GodotPromotionPipelineIo, "readText" | "writeText">,
  checks: string[],
  blockers: string[],
): Promise<Phase21MobileStoreReadinessReport | undefined> {
  if (input.mobileStoreReadinessReportPath || !input.mobileStoreReadinessOut) {
    if (input.mobileStoreReadinessReportPath) checks.push("mobile_store_readiness_report_supplied");
    return undefined;
  }
  const mobileStoreReadiness = await buildPhase21MobileStoreReadinessReport(
    { exportReportPath: input.godotExportReportPath },
    io,
  );
  checks.push("mobile_store_readiness_stage_executed");
  await io.writeText(input.mobileStoreReadinessOut, `${JSON.stringify(mobileStoreReadiness, null, 2)}\n`);
  checks.push("mobile_store_readiness_report_written");
  if (mobileStoreReadiness.status !== "passed") blockers.push(...mobileStoreReadiness.blockers);
  return mobileStoreReadiness;
}

async function maybeBuildManifestTrust(
  input: Omit<ParsedArgs, "pretty">,
  io: Pick<Phase21GodotPromotionPipelineIo, "readText" | "writeText">,
  checks: string[],
  blockers: string[],
): Promise<Phase21ManifestTrustBundleReport | undefined> {
  if (input.manifestTrustReportPath || !input.manifestTrustOut) {
    if (input.manifestTrustReportPath) checks.push("manifest_trust_report_supplied");
    return undefined;
  }
  const bundlePath = input.manifestTrustBundlePath ?? PHASE21_MANIFEST_TRUST_BUNDLE_PATH;
  const manifestTrust = await evaluatePhase21ManifestTrustBundle(
    parsePhase21ManifestTrustBundle(await io.readText(bundlePath)),
    bundlePath,
    { readText: io.readText },
  );
  checks.push("manifest_trust_stage_executed");
  await io.writeText(input.manifestTrustOut, `${JSON.stringify(manifestTrust, null, 2)}\n`);
  checks.push("manifest_trust_report_written");
  if (manifestTrust.status !== "passed") blockers.push(...manifestTrust.blockers);
  return manifestTrust;
}

function baseReport(
  input: Partial<ParsedArgs>,
  status: Phase21GodotPromotionPipelineReport["status"],
  stage: Phase21GodotPromotionPipelineReport["stage"],
  checks: string[],
  blockers: string[],
  warnings: string[],
  stages: {
    manifest?: Phase21ReleaseManifestFromGodotExportReport;
    webSmoke?: Phase21GodotWebExportSmokeReport;
    signedArtifacts?: Phase21SignedArtifactEvidenceFromManifestReport;
    signedArtifactValidation?: Phase21SignedArtifactEvidenceCliReport;
    verificationBundle?: Phase21PublicVerificationBundleReport;
    webBrowserSmoke?: Phase21GodotWebBrowserSmokeReport;
    webBrowserMatrix?: Phase21GodotWebBrowserMatrixSmokeReport;
    desktopInstallerSmoke?: Phase21DesktopInstallerSmokeReport;
    mobileStoreReadiness?: Phase21MobileStoreReadinessReport;
    manifestTrust?: Phase21ManifestTrustBundleReport;
    webExportEvidence?: Phase21GodotWebExportEvidenceBundleReport;
    platformExportEvidence?: Phase21GodotPlatformExportEvidenceBundleReport;
    platformPromotion?: Phase21GodotPlatformPromotionEvidenceReport;
  } = {},
): Phase21GodotPromotionPipelineReport {
  const reportWithoutHashes: Omit<Phase21GodotPromotionPipelineReport, "pipelineHash" | "reportHash"> = {
    schemaVersion: "phase21.godot_promotion_pipeline.v1",
    authority: "non_canonical_godot_promotion_pipeline",
    canonicalAuthority: false,
    status,
    stage,
    outputs: {
      releaseManifest: input.manifestOut,
      webSmokeReport: input.godotWebSmokeReportPath ?? input.godotWebSmokeOut,
      signedArtifactEvidence: input.signedArtifactEvidenceOut,
      verificationInstructions: input.verificationInstructionsOut,
      verificationBundleReport: input.verificationBundleReportOut,
      webBrowserSmokeReport: input.godotWebBrowserSmokeReportPath ?? input.godotWebBrowserSmokeOut,
      webBrowserMatrixReport: input.godotWebBrowserMatrixReportPath ?? input.godotWebBrowserMatrixReportOut,
      desktopInstallerSmokeReport: input.desktopInstallerSmokeReportPath ?? input.desktopInstallerSmokeOut,
      mobileStoreReadinessReport: input.mobileStoreReadinessReportPath ?? input.mobileStoreReadinessOut,
      manifestTrustReport: input.manifestTrustReportPath ?? input.manifestTrustOut,
      webExportEvidenceReport: input.platformPromotionReportOut ? resolveWebExportEvidenceReportOut(input) : input.webExportEvidenceReportOut,
      platformExportEvidenceReport: input.platformPromotionReportOut ? resolvePlatformExportEvidenceReportOut(input) : input.platformExportEvidenceReportOut,
      platformPromotionReport: input.platformPromotionReportOut,
    },
    manifest: stages.manifest,
    webSmoke: stages.webSmoke,
    signedArtifacts: stages.signedArtifacts,
    signedArtifactValidation: stages.signedArtifactValidation,
    verificationBundle: stages.verificationBundle,
    webBrowserSmoke: stages.webBrowserSmoke,
    webBrowserMatrix: stages.webBrowserMatrix,
    desktopInstallerSmoke: stages.desktopInstallerSmoke,
    mobileStoreReadiness: stages.mobileStoreReadiness,
    manifestTrust: stages.manifestTrust,
    webExportEvidence: stages.webExportEvidence,
    platformExportEvidence: stages.platformExportEvidence,
    platformPromotion: stages.platformPromotion,
    checks,
    blockers,
    warnings,
  };
  const reportWithPipelineHash: Omit<Phase21GodotPromotionPipelineReport, "reportHash"> = {
    ...reportWithoutHashes,
    pipelineHash: computePhase21GodotPromotionPipelineHash(reportWithoutHashes),
  };
  return {
    ...reportWithPipelineHash,
    reportHash: computePhase21GodotPromotionPipelineReportHash(reportWithPipelineHash),
  };
}

function parseArgs(args: readonly string[], env: Record<string, string | undefined>): ParsedArgs {
  const parsed: ParsedArgs = {
    godotExportReportPath: env.GODOT_EXPORT_REPORT_JSON,
    godotWebSmokeReportPath: env.GODOT_WEB_SMOKE_REPORT_JSON,
    godotWebSmokeOut: env.GODOT_WEB_SMOKE_REPORT_OUT,
    godotWebBrowserSmokeReportPath: env.GODOT_WEB_BROWSER_SMOKE_REPORT_JSON,
    godotWebBrowserMatrixReportPath: env.GODOT_WEB_BROWSER_MATRIX_REPORT_JSON,
    godotWebBrowserMatrixConfigPath: env.GODOT_WEB_BROWSER_MATRIX_CONFIG_JSON,
    godotWebBrowserMatrixReportOut: env.GODOT_WEB_BROWSER_MATRIX_REPORT_OUT,
    godotWebBrowserExecutablePath: env.GODOT_WEB_BROWSER_EXECUTABLE,
    desktopInstallerSmokeReportPath: env.DESKTOP_INSTALLER_SMOKE_REPORT_JSON,
    desktopInstallerSmokeOut: env.DESKTOP_INSTALLER_SMOKE_REPORT_OUT,
    mobileStoreReadinessReportPath: env.MOBILE_STORE_READINESS_REPORT_JSON,
    mobileStoreReadinessOut: env.MOBILE_STORE_READINESS_REPORT_OUT,
    manifestTrustReportPath: env.MANIFEST_TRUST_REPORT_JSON,
    manifestTrustBundlePath: env.MANIFEST_TRUST_BUNDLE_JSON,
    manifestTrustOut: env.MANIFEST_TRUST_REPORT_OUT,
    settlementPackagePath: env.SETTLEMENT_PACKAGE_JSON,
    securityEvidencePackagePath: env.PHASE19_SECURITY_EVIDENCE_PACKAGE_JSON,
    signatureMetadataPath: env.SIGNED_ARTIFACT_SIGNATURE_METADATA_JSON,
    releaseId: env.RELEASE_ID,
    version: env.RELEASE_VERSION,
    channel: parseChannel(env.RELEASE_CHANNEL),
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
    else if (arg === "--godot-web-smoke-out") parsed.godotWebSmokeOut = value;
    else if (arg === "--godot-web-smoke-host") parsed.godotWebSmokeHost = value;
    else if (arg === "--godot-web-smoke-port") parsed.godotWebSmokePort = Number(value);
    else if (arg === "--godot-web-browser-smoke-report") parsed.godotWebBrowserSmokeReportPath = value;
    else if (arg === "--godot-web-browser-matrix-report") parsed.godotWebBrowserMatrixReportPath = value;
    else if (arg === "--godot-web-browser-matrix-config") parsed.godotWebBrowserMatrixConfigPath = value;
    else if (arg === "--godot-web-browser-matrix-out") parsed.godotWebBrowserMatrixReportOut = value;
    else if (arg === "--godot-web-browser-executable") parsed.godotWebBrowserExecutablePath = value;
    else if (arg === "--godot-web-browser-smoke-out") parsed.godotWebBrowserSmokeOut = value;
    else if (arg === "--godot-web-browser-smoke-host") parsed.godotWebBrowserSmokeHost = value;
    else if (arg === "--godot-web-browser-smoke-port") parsed.godotWebBrowserSmokePort = Number(value);
    else if (arg === "--godot-web-browser-smoke-timeout-ms") parsed.godotWebBrowserSmokeTimeoutMs = Number(value);
    else if (arg === "--desktop-installer-smoke-report") parsed.desktopInstallerSmokeReportPath = value;
    else if (arg === "--desktop-installer-smoke-out") parsed.desktopInstallerSmokeOut = value;
    else if (arg === "--mobile-store-readiness-report") parsed.mobileStoreReadinessReportPath = value;
    else if (arg === "--mobile-store-readiness-out") parsed.mobileStoreReadinessOut = value;
    else if (arg === "--manifest-trust-report") parsed.manifestTrustReportPath = value;
    else if (arg === "--manifest-trust-bundle") parsed.manifestTrustBundlePath = value;
    else if (arg === "--manifest-trust-out") parsed.manifestTrustOut = value;
    else if (arg === "--settlement-package") parsed.settlementPackagePath = value;
    else if (arg === "--security-evidence-package") parsed.securityEvidencePackagePath = value;
    else if (arg === "--signature-metadata") parsed.signatureMetadataPath = value;
    else if (arg === "--release-id") parsed.releaseId = value;
    else if (arg === "--version") parsed.version = value;
    else if (arg === "--channel") parsed.channel = parseChannel(value);
    else if (arg === "--build-ref") parsed.buildRef = value;
    else if (arg === "--chain-id") parsed.chainId = Number(value);
    else if (arg === "--settlement-registry") parsed.settlementRegistry = value;
    else if (arg === "--title-registry") parsed.titleRegistry = value;
    else if (arg === "--signed-target") parsed.signedTargets.push(parseTarget(value));
    else if (arg === "--manifest-out") parsed.manifestOut = value;
    else if (arg === "--signed-artifact-evidence-out") parsed.signedArtifactEvidenceOut = value;
    else if (arg === "--verification-instructions-out") parsed.verificationInstructionsOut = value;
    else if (arg === "--verification-bundle-report-out") parsed.verificationBundleReportOut = value;
    else if (arg === "--godot-web-evidence-report-out") parsed.webExportEvidenceReportOut = value;
    else if (arg === "--platform-export-evidence-report-out") parsed.platformExportEvidenceReportOut = value;
    else if (arg === "--platform-promotion-report-out") parsed.platformPromotionReportOut = value;
    else if (arg === "--out") parsed.reportOut = value;
    else throw new CliUsageError(`Unknown argument: ${arg}\n\n${USAGE}`);
    index++;
  }
  return parsed;
}

function parseTarget(value: string): Phase21ReleaseExportTarget {
  if (!TARGETS.includes(value as Phase21ReleaseExportTarget)) throw new CliUsageError(`Invalid target: ${value}\n\n${USAGE}`);
  return value as Phase21ReleaseExportTarget;
}

function parseChannel(value: string | undefined): Phase21ReleaseChannel | undefined {
  if (!value) return undefined;
  if (!CHANNELS.includes(value as Phase21ReleaseChannel)) throw new CliUsageError(`Invalid channel: ${value}\n\n${USAGE}`);
  return value as Phase21ReleaseChannel;
}

function prefixBlockers(stage: string, blockers: readonly string[]): string[] {
  return blockers.map((blocker) => `${stage}:${blocker}`);
}

function messageFromError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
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

class CliUsageError extends Error {}

const nodeIo: Phase21GodotPromotionPipelineIo = {
  readText: (path) => readFile(path, "utf8"),
  writeText: (path, text) => writeFile(path, text, "utf8"),
  startServer: startStaticGodotWebServer,
  requestBinary: async (url) => {
    const response = await fetch(url);
    const body = Buffer.from(await response.arrayBuffer());
    const headers: Record<string, string | undefined> = {};
    response.headers.forEach((value, key) => {
      headers[key.toLowerCase()] = value;
    });
    return { statusCode: response.status, headers, body };
  },
  runBrowserSmoke: runPlaywrightBrowserSmoke,
  stdout: (text) => process.stdout.write(text),
  stderr: (text) => process.stderr.write(text),
  env: process.env,
};

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  runPhase21GodotPromotionPipelineCli(process.argv.slice(2)).then(
    (report) => {
      process.exitCode = report.status === "ready_for_platform_review" ? 0 : 2;
    },
    (error) => {
      process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
      process.exitCode = error instanceof CliUsageError ? 2 : 1;
    },
  );
}
