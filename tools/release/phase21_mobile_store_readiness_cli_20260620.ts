import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import type { Phase21GodotExportExecutionCliReport } from "./phase21_godot_export_execution_cli_20260531";
import type { Phase21PlatformExportTarget } from "./phase21_platform_export_execution_gate_20260526";

export type Phase21MobileStoreTarget = Extract<Phase21PlatformExportTarget, "android" | "ios">;

export interface Phase21MobileStoreReadinessReport {
  schemaVersion: "phase21.mobile_store_readiness.v1";
  authority: "non_canonical_mobile_store_readiness";
  canonicalAuthority: false;
  settlementAuthority: false;
  releaseApprovalAuthority: false;
  status: "passed" | "blocked";
  exportReportPath: string;
  exportReportHash?: string;
  selectedMobileTargets: Phase21MobileStoreTarget[];
  coveredMobileTargets: Phase21MobileStoreTarget[];
  missingMobileTargets: Phase21MobileStoreTarget[];
  mobileArtifactCount: number;
  policyRestrictionCount: number;
  artifacts: Phase21MobileStoreArtifact[];
  policyRestrictions: Phase21MobileStorePolicyRestriction[];
  checks: string[];
  blockers: string[];
  warnings: string[];
  externalEvidenceRequired: string[];
  readinessHash: string;
  reportHash: string;
}

export interface Phase21MobileStoreArtifact {
  target: Phase21MobileStoreTarget;
  artifactPath: string;
  sha256: string;
  sizeBytes: number;
  unsignedDevProfile: boolean;
  executedExport: boolean;
  smokeTestPassed: boolean;
  signingEvidencePresent: boolean;
  platformPolicyReviewPresent: boolean;
  secretsBundled: boolean;
}

export interface Phase21MobileStorePolicyRestriction {
  target: Phase21MobileStoreTarget;
  walletBoundary: "external_wallet_or_platform_policy_review_required";
  nftBoundary: "no_unreviewed_in_app_nft_purchase_or_canon_ownership_claim";
  accountBoundary: "account_login_and_signature_policy_review_required";
  storeListingBoundary: "store_listing_privacy_safety_and_monetization_review_required";
}

export interface Phase21MobileStoreReadinessIo {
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

const MOBILE_TARGETS: Phase21MobileStoreTarget[] = ["android", "ios"];
const SHA256_PATTERN = /^sha256:[a-f0-9]{64}$/;
const ARTIFACT_PATH_PATTERN = /^build\/exports\/(android|ios)\/[a-z0-9._/-]+$/;
const USAGE = [
  "Usage: npm run release:mobile-store-readiness -- --export-report <godot-export.json> [--out <mobile-store-readiness.json>] [--pretty]",
  "",
  "Builds local Android/iOS store-readiness evidence for export artifact integrity and wallet/NFT/platform-policy review boundaries without granting store approval.",
].join("\n");

const EXTERNAL_EVIDENCE_REQUIRED = [
  "android_play_signing_or_distribution_signing_evidence",
  "ios_apple_developer_team_and_provisioning_assets",
  "store_listing_privacy_safety_monetization_review",
  "platform_wallet_and_nft_policy_review",
  "real_mobile_device_smoke",
  "store_or_distribution_approval",
] as const;

export async function runPhase21MobileStoreReadinessCli(
  args: readonly string[],
  io: Phase21MobileStoreReadinessIo = nodeIo,
): Promise<Phase21MobileStoreReadinessReport> {
  const parsed = parseArgs(args);
  const report = await buildPhase21MobileStoreReadinessReport({ exportReportPath: parsed.exportReportPath }, io);
  const json = `${JSON.stringify(report, null, parsed.pretty ? 2 : 0)}\n`;
  if (parsed.outputPath) await io.writeText(parsed.outputPath, json);
  else io.stdout(json);
  if (report.status !== "passed") {
    io.stderr(`Phase 21 mobile store readiness blocked: ${report.blockers.join(", ")}\n`);
  }
  return report;
}

export async function buildPhase21MobileStoreReadinessReport(
  input: { exportReportPath?: string },
  io: Pick<Phase21MobileStoreReadinessIo, "readText">,
): Promise<Phase21MobileStoreReadinessReport> {
  const exportReportPath = normalizePath(input.exportReportPath ?? "");
  const checks: string[] = [];
  const blockers: string[] = [];
  const warnings = [
    "mobile_store_readiness_is_local_review_evidence_not_app_store_or_platform_approval",
    "wallet_nft_store_policy_and_real_device_mobile_smoke_remain_external",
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

  let selectedMobileTargets: Phase21MobileStoreTarget[] = [];
  let artifacts: Phase21MobileStoreArtifact[] = [];
  let policyRestrictions: Phase21MobileStorePolicyRestriction[] = [];
  if (exportReport) {
    validateExportReport(exportReport, checks, blockers);
    selectedMobileTargets = MOBILE_TARGETS.filter((target) => exportReport.selectedTargets.includes(target));
    if (selectedMobileTargets.length === 0) blockers.push("mobile_export_targets_missing");
    artifacts = exportReport.artifacts
      .filter((artifact) => MOBILE_TARGETS.includes(artifact.target as Phase21MobileStoreTarget))
      .map((artifact) => ({
        target: artifact.target as Phase21MobileStoreTarget,
        artifactPath: normalizePath(artifact.artifactPath),
        sha256: artifact.sha256,
        sizeBytes: artifact.sizeBytes,
        unsignedDevProfile: artifact.unsignedDevProfile,
        executedExport: artifact.executedExport,
        smokeTestPassed: artifact.smokeTestPassed,
        signingEvidencePresent: artifact.signingEvidencePresent,
        platformPolicyReviewPresent: artifact.platformPolicyReviewPresent,
        secretsBundled: artifact.secretsBundled,
      }));
    policyRestrictions = selectedMobileTargets.map(buildPolicyRestriction);
    validateArtifacts(artifacts, checks, blockers);
    validateIosCredentialBoundary(exportReport, selectedMobileTargets, checks, blockers);
    validatePolicyRestrictions(policyRestrictions, selectedMobileTargets, checks, blockers);
  }

  const coveredMobileTargets = MOBILE_TARGETS.filter((target) => artifacts.some((entry) => entry.target === target));
  const missingMobileTargets = selectedMobileTargets.filter((target) => !coveredMobileTargets.includes(target));
  for (const target of missingMobileTargets) blockers.push(`mobile_store_artifact_missing:${target}`);
  if (missingMobileTargets.length === 0 && selectedMobileTargets.length > 0) {
    checks.push("mobile_store_selected_targets_covered");
  }

  return finalizeReport({
    exportReportPath,
    exportReportHash: exportReportText ? sha256Text(exportReportText) : undefined,
    selectedMobileTargets,
    coveredMobileTargets,
    missingMobileTargets,
    mobileArtifactCount: artifacts.length,
    policyRestrictionCount: policyRestrictions.length,
    artifacts,
    policyRestrictions,
    checks,
    blockers,
    warnings,
  });
}

export function computePhase21MobileStoreReadinessHash(
  report:
    | Phase21MobileStoreReadinessReport
    | Omit<Phase21MobileStoreReadinessReport, "readinessHash" | "reportHash">,
): string {
  const payload = { ...report } as Record<string, unknown>;
  delete payload.readinessHash;
  delete payload.reportHash;
  return sha256Text(stableJson(payload));
}

export function computePhase21MobileStoreReadinessReportHash(
  report: Phase21MobileStoreReadinessReport | Omit<Phase21MobileStoreReadinessReport, "reportHash">,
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

function validateArtifacts(artifacts: readonly Phase21MobileStoreArtifact[], checks: string[], blockers: string[]): void {
  if (artifacts.length === 0) {
    blockers.push("mobile_store_artifacts_missing");
    return;
  }
  checks.push("mobile_store_artifacts_present");
  for (const artifact of artifacts) {
    const prefix = `mobile_store_artifact:${artifact.target}`;
    if (!ARTIFACT_PATH_PATTERN.test(artifact.artifactPath)) blockers.push(`${prefix}:path_invalid`);
    if (!SHA256_PATTERN.test(artifact.sha256)) blockers.push(`${prefix}:hash_invalid`);
    if (!Number.isSafeInteger(artifact.sizeBytes) || artifact.sizeBytes <= 0) blockers.push(`${prefix}:size_invalid`);
    if (!artifact.executedExport) blockers.push(`${prefix}:export_not_executed`);
    if (!artifact.smokeTestPassed) blockers.push(`${prefix}:export_smoke_missing`);
    if (artifact.secretsBundled) blockers.push(`${prefix}:secrets_bundled`);
    if (!artifact.signingEvidencePresent) checks.push(`mobile_store_signing_evidence_external:${artifact.target}`);
    if (!artifact.platformPolicyReviewPresent) checks.push(`mobile_store_policy_review_external:${artifact.target}`);
    if (artifact.executedExport && artifact.smokeTestPassed && SHA256_PATTERN.test(artifact.sha256)) {
      checks.push(`mobile_store_artifact_bound:${artifact.target}`);
    }
  }
}

function validateIosCredentialBoundary(
  report: Phase21GodotExportExecutionCliReport,
  selectedMobileTargets: readonly Phase21MobileStoreTarget[],
  checks: string[],
  blockers: string[],
): void {
  if (!selectedMobileTargets.includes("ios")) {
    checks.push("ios_store_credential_boundary_not_required_for_selected_targets");
    return;
  }
  const boundary = report.iosCredentialBoundary;
  if (!boundary) {
    blockers.push("ios_store_credential_boundary_missing");
    return;
  }
  if (!boundary.requiredForSelectedExport) blockers.push("ios_store_credential_boundary_not_required_for_ios_export");
  if (!boundary.appleTeamIdConfigured) blockers.push("ios_store_apple_team_id_missing");
  if (!boundary.exportPresetPatchedForExecution) blockers.push("ios_store_export_preset_patch_missing");
  checks.push("ios_store_credential_boundary_bound");
  if (boundary.provisioningProfileUuidConfigured) checks.push("ios_store_provisioning_profile_configured");
  else checks.push("ios_store_provisioning_profile_external");
  if (boundary.codeSignIdentityConfigured) checks.push("ios_store_codesign_identity_configured");
  else checks.push("ios_store_codesign_identity_external");
}

function validatePolicyRestrictions(
  restrictions: readonly Phase21MobileStorePolicyRestriction[],
  selectedMobileTargets: readonly Phase21MobileStoreTarget[],
  checks: string[],
  blockers: string[],
): void {
  for (const target of selectedMobileTargets) {
    const restriction = restrictions.find((entry) => entry.target === target);
    if (!restriction) {
      blockers.push(`mobile_store_policy_restriction_missing:${target}`);
      continue;
    }
    if (restriction.walletBoundary !== "external_wallet_or_platform_policy_review_required") {
      blockers.push(`mobile_store_wallet_boundary_invalid:${target}`);
    }
    if (restriction.nftBoundary !== "no_unreviewed_in_app_nft_purchase_or_canon_ownership_claim") {
      blockers.push(`mobile_store_nft_boundary_invalid:${target}`);
    }
    checks.push(`mobile_store_policy_restriction_bound:${target}`);
  }
  if (restrictions.length >= selectedMobileTargets.length && selectedMobileTargets.length > 0) {
    checks.push("mobile_store_policy_restrictions_bound", "mobile_wallet_nft_restrictions_reviewed");
  }
}

function buildPolicyRestriction(target: Phase21MobileStoreTarget): Phase21MobileStorePolicyRestriction {
  return {
    target,
    walletBoundary: "external_wallet_or_platform_policy_review_required",
    nftBoundary: "no_unreviewed_in_app_nft_purchase_or_canon_ownership_claim",
    accountBoundary: "account_login_and_signature_policy_review_required",
    storeListingBoundary: "store_listing_privacy_safety_and_monetization_review_required",
  };
}

function finalizeReport(
  input: Partial<Omit<Phase21MobileStoreReadinessReport, "schemaVersion" | "authority" | "canonicalAuthority" | "settlementAuthority" | "releaseApprovalAuthority" | "status" | "externalEvidenceRequired" | "readinessHash" | "reportHash">> & {
    exportReportPath: string;
    checks: string[];
    blockers: string[];
    warnings: string[];
  },
): Phase21MobileStoreReadinessReport {
  const withoutHashes = {
    schemaVersion: "phase21.mobile_store_readiness.v1" as const,
    authority: "non_canonical_mobile_store_readiness" as const,
    canonicalAuthority: false as const,
    settlementAuthority: false as const,
    releaseApprovalAuthority: false as const,
    status: input.blockers.length === 0 ? "passed" as const : "blocked" as const,
    exportReportPath: input.exportReportPath,
    exportReportHash: input.exportReportHash,
    selectedMobileTargets: input.selectedMobileTargets ?? [],
    coveredMobileTargets: input.coveredMobileTargets ?? [],
    missingMobileTargets: input.missingMobileTargets ?? [],
    mobileArtifactCount: input.mobileArtifactCount ?? 0,
    policyRestrictionCount: input.policyRestrictionCount ?? 0,
    artifacts: input.artifacts ?? [],
    policyRestrictions: input.policyRestrictions ?? [],
    checks: input.checks,
    blockers: [...new Set(input.blockers)].sort(),
    warnings: input.warnings,
    externalEvidenceRequired: [...EXTERNAL_EVIDENCE_REQUIRED],
  };
  const readinessHash = computePhase21MobileStoreReadinessHash(withoutHashes);
  const withReadinessHash = { ...withoutHashes, readinessHash };
  return {
    ...withReadinessHash,
    reportHash: computePhase21MobileStoreReadinessReportHash(withReadinessHash),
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

const nodeIo: Phase21MobileStoreReadinessIo = {
  readText: (path) => readFile(path, "utf8"),
  writeText: (path, text) => writeFile(path, text, "utf8"),
  stdout: (text) => process.stdout.write(text),
  stderr: (text) => process.stderr.write(text),
};

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  runPhase21MobileStoreReadinessCli(process.argv.slice(2)).then(
    (report) => {
      process.exitCode = report.status === "passed" ? 0 : 2;
    },
    (error) => {
      process.stderr.write(`${messageFromError(error)}\n`);
      process.exitCode = error instanceof CliUsageError ? 2 : 1;
    },
  );
}
