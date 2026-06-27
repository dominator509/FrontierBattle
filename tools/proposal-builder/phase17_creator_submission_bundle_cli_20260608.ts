import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { pathToFileURL } from "node:url";
import {
  evaluatePhase17AssetImportFixture,
  parsePhase17AssetImportFixture,
  PHASE17_ASSET_IMPORT_FIXTURE_PATH,
  type Phase17AssetImportReport,
} from "../editor/phase17_asset_import_transcode_cli_20260608";
import {
  runPhase17CreatorContentCli,
  type Phase17CreatorContentCliReport,
} from "../content-validator/phase17_creator_content_cli_20260606";
import {
  buildPhase17CreatorGovernanceHandoff,
  type Phase17CreatorGovernanceHandoffReport,
} from "./phase17_creator_governance_handoff_cli_20260608";
import { stableHashJson } from "./phase17_content_packager_20260521";

export interface Phase17CreatorSubmissionBundleReport {
  schemaVersion: "phase17.creator_submission_bundle.v1";
  authority: "non_canonical_creator_portal_submission_bundle";
  canonicalAuthority: false;
  settlementAuthority: false;
  activationAuthority: false;
  marketplaceAuthority: false;
  status: "ready_for_operator_review" | "blocked" | "failed";
  contentPackId?: string;
  contentPackPath?: string;
  manifestPath?: string;
  assetManifestPath?: string;
  validationReportPath?: string;
  assetImportFixturePath?: string;
  contentReportHash?: string;
  assetImportReportHash?: string;
  governanceHandoffHash?: string;
  contentReport?: Phase17CreatorContentCliReport;
  assetImportReport?: Phase17AssetImportReport;
  governanceHandoff?: Phase17CreatorGovernanceHandoffReport;
  externalBoundaries: string[];
  blockers: string[];
  warnings: string[];
  checks: string[];
  reportHash: string;
  bundleHash?: string;
}

interface Phase17CreatorSubmissionBundleInput {
  contentPackPath?: string;
  manifestPath?: string;
  assetManifestPath?: string;
  validationReportPath?: string;
  assetImportFixturePath?: string;
  outPath?: string;
  pretty: boolean;
}

export async function runPhase17CreatorSubmissionBundleCli(
  argv = process.argv.slice(2),
  io: {
    readText?: (path: string) => Promise<string>;
    writeText?: (path: string, text: string) => Promise<void>;
    stdout?: (text: string) => void;
    stderr?: (text: string) => void;
  } = {},
): Promise<Phase17CreatorSubmissionBundleReport> {
  const input = parseArgs(argv);
  const readText = io.readText ?? ((path) => readFile(path, "utf8"));
  const writeText = io.writeText ?? ((path, text) => writeFile(path, text, "utf8"));
  const stdout = io.stdout ?? ((text) => process.stdout.write(text));
  const stderr = io.stderr ?? ((text) => process.stderr.write(text));

  try {
    const missing = missingPathBlockers(input);
    if (missing.length > 0) {
      const report = blockedReport(input, missing);
      await renderReport(report, input, writeText, stdout);
      stderr(`Phase 17 creator submission bundle blocked: ${missing.join(", ")}\n`);
      return report;
    }

    const contentReport = await runPhase17CreatorContentCli(
      [
        "--content-pack",
        input.contentPackPath!,
        "--manifest",
        input.manifestPath!,
        "--asset-manifest",
        input.assetManifestPath!,
        "--validation-report",
        input.validationReportPath!,
      ],
      { readText, writeText: async () => undefined, stdout: () => undefined, stderr: () => undefined },
    );
    const fixture = parsePhase17AssetImportFixture(await readText(input.assetImportFixturePath!));
    const assetImportReport = await evaluatePhase17AssetImportFixture(fixture, {
      fixturePath: input.assetImportFixturePath,
    });
    const governanceHandoff = buildPhase17CreatorGovernanceHandoff(contentReport, input.contentPackPath);
    const report = buildCreatorSubmissionBundleReport(input, contentReport, assetImportReport, governanceHandoff);
    await renderReport(report, input, writeText, stdout);
    if (report.status !== "ready_for_operator_review") {
      stderr(`Phase 17 creator submission bundle ${report.status}: ${report.blockers.join(", ")}\n`);
    }
    return report;
  } catch (error) {
    const report = finalizePhase17CreatorSubmissionBundleReport({
      ...blockedReport(input, [`creator_submission_bundle_failed:${messageFromError(error)}`]),
      status: "failed",
    });
    await renderReport(report, input, writeText, stdout);
    stderr(`Phase 17 creator submission bundle failed: ${messageFromError(error)}\n`);
    return report;
  }
}

export function computePhase17CreatorSubmissionBundleReportHash(
  report: Phase17CreatorSubmissionBundleReport,
): string {
  const { reportHash: _reportHash, ...reportWithoutHash } = report;
  return `sha256:${stableHashJson(reportWithoutHash)}`;
}

function finalizePhase17CreatorSubmissionBundleReport(
  report: Phase17CreatorSubmissionBundleReport,
): Phase17CreatorSubmissionBundleReport {
  return {
    ...report,
    reportHash: computePhase17CreatorSubmissionBundleReportHash(report),
  };
}

export function buildCreatorSubmissionBundleReport(
  input: Phase17CreatorSubmissionBundleInput,
  contentReport: Phase17CreatorContentCliReport,
  assetImportReport: Phase17AssetImportReport,
  governanceHandoff: Phase17CreatorGovernanceHandoffReport,
): Phase17CreatorSubmissionBundleReport {
  const blockers: string[] = [];
  if (contentReport.status !== "ready_for_proposal_review") blockers.push("creator_content_report_not_ready");
  if (assetImportReport.status !== "passed") blockers.push("creator_asset_import_report_not_passed");
  if (governanceHandoff.status !== "ready_for_operator_review") blockers.push("creator_governance_handoff_not_ready");
  if (contentReport.canonicalAuthority !== false) blockers.push("creator_content_report_claims_canonical_authority");
  if (contentReport.settlementAuthority !== false) blockers.push("creator_content_report_claims_settlement_authority");
  if (assetImportReport.canonicalAuthority !== false) blockers.push("creator_asset_import_claims_canonical_authority");
  if (assetImportReport.settlementAuthority !== false) blockers.push("creator_asset_import_claims_settlement_authority");
  if (assetImportReport.activationAuthority !== false) blockers.push("creator_asset_import_claims_activation_authority");
  if (governanceHandoff.canonicalAuthority !== false) blockers.push("creator_handoff_claims_canonical_authority");
  if (governanceHandoff.settlementAuthority !== false) blockers.push("creator_handoff_claims_settlement_authority");
  if (governanceHandoff.activationAuthority !== false) blockers.push("creator_handoff_claims_activation_authority");
  if (contentReport.blockers.length > 0) blockers.push("creator_content_report_has_blockers");
  if (assetImportReport.blockers.length > 0) blockers.push("creator_asset_import_report_has_blockers");
  if (governanceHandoff.blockers.length > 0) blockers.push("creator_governance_handoff_has_blockers");

  const contentReportHash = `sha256:${stableHashJson(contentReport)}`;
  const assetImportReportHash = assetImportReport.importReportHash;
  const governanceHandoffHash = governanceHandoff.handoffHash ?? `sha256:${stableHashJson(governanceHandoff)}`;
  const reportWithoutHash = {
    schemaVersion: "phase17.creator_submission_bundle.v1" as const,
    authority: "non_canonical_creator_portal_submission_bundle" as const,
    canonicalAuthority: false as const,
    settlementAuthority: false as const,
    activationAuthority: false as const,
    marketplaceAuthority: false as const,
    status: blockers.length === 0 ? ("ready_for_operator_review" as const) : ("blocked" as const),
    contentPackId: contentReport.contentPackId,
    contentPackPath: input.contentPackPath,
    manifestPath: input.manifestPath,
    assetManifestPath: input.assetManifestPath,
    validationReportPath: input.validationReportPath,
    assetImportFixturePath: input.assetImportFixturePath,
    contentReportHash,
    assetImportReportHash,
    governanceHandoffHash,
    contentReport,
    assetImportReport,
    governanceHandoff,
    externalBoundaries: [
      "production_creator_identity_provider_required",
      "proposer_wallet_custody_required",
      "moderation_legal_ip_review_required",
      "unsafe_content_scanning_approval_required",
      "durable_content_addressed_storage_upload_required",
      "phase13_governance_transaction_submission_required",
      "on_chain_activation_and_indexer_confirmation_required",
      "marketplace_revenue_and_live_publishing_remain_external",
    ],
    blockers: [...new Set(blockers)],
    warnings: [
      "creator_submission_bundle_is_local_operator_packaging_not_live_creator_portal",
      "creator_submission_bundle_cannot_publish_marketplace_content",
      "creator_submission_bundle_cannot_activate_canon_or_rewards",
    ],
    checks: [
      ...(contentReport.status === "ready_for_proposal_review" ? ["creator_submission_content_report_ready"] : []),
      ...(assetImportReport.status === "passed" ? ["creator_submission_asset_import_report_passed"] : []),
      ...(governanceHandoff.status === "ready_for_operator_review" ? ["creator_submission_governance_handoff_ready"] : []),
      "creator_submission_content_report_bound",
      "creator_submission_asset_import_report_bound",
      "creator_submission_governance_handoff_bound",
      "creator_submission_preserves_non_canonical_boundary",
      "creator_submission_marketplace_live_publishing_external",
    ],
  };
  return finalizePhase17CreatorSubmissionBundleReport({
    ...reportWithoutHash,
    reportHash: "",
    bundleHash: `sha256:${stableHashJson(reportWithoutHash)}`,
  });
}

function blockedReport(
  input: Phase17CreatorSubmissionBundleInput,
  blockers: string[],
): Phase17CreatorSubmissionBundleReport {
  return finalizePhase17CreatorSubmissionBundleReport({
    schemaVersion: "phase17.creator_submission_bundle.v1",
    authority: "non_canonical_creator_portal_submission_bundle",
    canonicalAuthority: false,
    settlementAuthority: false,
    activationAuthority: false,
    marketplaceAuthority: false,
    status: "blocked",
    contentPackPath: input.contentPackPath,
    manifestPath: input.manifestPath,
    assetManifestPath: input.assetManifestPath,
    validationReportPath: input.validationReportPath,
    assetImportFixturePath: input.assetImportFixturePath,
    externalBoundaries: ["local_creator_inputs_required_before_portal_submission_bundle"],
    blockers,
    warnings: ["creator_submission_bundle_is_local_operator_packaging_not_live_creator_portal"],
    checks: ["creator_submission_preserves_non_canonical_boundary"],
    reportHash: "",
  });
}

function missingPathBlockers(input: Phase17CreatorSubmissionBundleInput): string[] {
  const blockers: string[] = [];
  if (!input.contentPackPath) blockers.push("content_pack_path_missing");
  if (!input.manifestPath) blockers.push("manifest_path_missing");
  if (!input.assetManifestPath) blockers.push("asset_manifest_path_missing");
  if (!input.validationReportPath) blockers.push("validation_report_path_missing");
  if (!input.assetImportFixturePath) blockers.push("asset_import_fixture_path_missing");
  return blockers;
}

function parseArgs(argv: string[]): Phase17CreatorSubmissionBundleInput {
  const input: Phase17CreatorSubmissionBundleInput = {
    assetImportFixturePath: PHASE17_ASSET_IMPORT_FIXTURE_PATH,
    pretty: false,
  };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--content-pack") input.contentPackPath = requireValue(argv, ++index, arg);
    else if (arg === "--manifest") input.manifestPath = requireValue(argv, ++index, arg);
    else if (arg === "--asset-manifest") input.assetManifestPath = requireValue(argv, ++index, arg);
    else if (arg === "--validation-report") input.validationReportPath = requireValue(argv, ++index, arg);
    else if (arg === "--asset-import-fixture") input.assetImportFixturePath = requireValue(argv, ++index, arg);
    else if (arg === "--out") input.outPath = requireValue(argv, ++index, arg);
    else if (arg === "--pretty") input.pretty = true;
    else if (arg === "--help" || arg === "-h") {
      throw new Error(
        "usage: npm run creator:submission-bundle -- --content-pack pack.json --manifest manifest.json --asset-manifest asset-manifest.json --validation-report validation-report.json [--asset-import-fixture fixture.json] [--out bundle.json] [--pretty]",
      );
    } else {
      throw new Error(`unknown_arg:${arg}`);
    }
  }
  return input;
}

function requireValue(argv: string[], index: number, flag: string): string {
  const value = argv[index];
  if (!value || value.startsWith("--")) throw new Error(`missing_value:${flag}`);
  return value;
}

async function renderReport(
  report: Phase17CreatorSubmissionBundleReport,
  input: Phase17CreatorSubmissionBundleInput,
  writeText: (path: string, text: string) => Promise<void>,
  stdout: (text: string) => void,
): Promise<void> {
  const text = `${JSON.stringify(report, null, input.pretty ? 2 : 0)}\n`;
  if (input.outPath) {
    await mkdir(dirname(input.outPath), { recursive: true });
    await writeText(input.outPath, text);
  } else {
    stdout(text);
  }
}

function messageFromError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  runPhase17CreatorSubmissionBundleCli().then((report) => {
    if (report.status !== "ready_for_operator_review") process.exitCode = 1;
  });
}
