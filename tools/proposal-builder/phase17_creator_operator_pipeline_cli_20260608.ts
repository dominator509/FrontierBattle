import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { tmpdir } from "node:os";
import { pathToFileURL } from "node:url";
import {
  runPhase17CreatorManifestSignCli,
  type Phase17CreatorManifestSignReport,
} from "./phase17_creator_manifest_sign_cli_20260608";
import {
  computePhase17CreatorSubmissionBundleReportHash,
  runPhase17CreatorSubmissionBundleCli,
  type Phase17CreatorSubmissionBundleReport,
} from "./phase17_creator_submission_bundle_cli_20260608";
import { stableHashJson } from "./phase17_content_packager_20260521";
import { PHASE17_ASSET_IMPORT_FIXTURE_PATH } from "../editor/phase17_asset_import_transcode_cli_20260608";

export interface Phase17CreatorOperatorPipelineReport {
  schemaVersion: "phase17.creator_operator_pipeline.v1";
  authority: "non_canonical_creator_operator_pipeline";
  canonicalAuthority: false;
  settlementAuthority: false;
  activationAuthority: false;
  marketplaceAuthority: false;
  status: "ready_for_operator_review" | "blocked" | "failed";
  contentPackPath?: string;
  manifestPath?: string;
  assetManifestPath?: string;
  validationReportPath?: string;
  assetImportFixturePath?: string;
  outputs: {
    contentReportPath?: string;
    submissionBundlePath?: string;
    creatorManifestPath?: string;
    signaturePath?: string;
  };
  submissionBundle?: Phase17CreatorSubmissionBundleReport;
  manifestSignature?: Phase17CreatorManifestSignReport;
  submissionBundleHash?: string;
  creatorManifestSignatureHash?: string;
  externalBoundaries: string[];
  blockers: string[];
  warnings: string[];
  checks: string[];
  reportHash: string;
}

interface Phase17CreatorOperatorPipelineInput {
  contentPackPath?: string;
  manifestPath?: string;
  assetManifestPath?: string;
  validationReportPath?: string;
  assetImportFixturePath?: string;
  contentReportOutPath?: string;
  submissionBundleOutPath?: string;
  creatorManifestOut?: string;
  signatureOut?: string;
  privateKeyPath?: string;
  publicKeyPath?: string;
  outPath?: string;
  signManifest: boolean;
  pretty: boolean;
}

const USAGE = [
  "Usage: npm run creator:operator-pipeline -- --content-pack <pack.json> --manifest <manifest.json> --asset-manifest <asset-manifest.json> --validation-report <validation-report.json> [--asset-import-fixture <fixture.json>] [--submission-bundle-out <submission-bundle.json>] [--content-report-out <content-report.json>] [--creator-manifest-out <creator-manifest.json>] [--signature-out <creator-signature.sig>] [--sign-manifest] [--private-key-pem <creator-key.pem>] [--public-key-pem <creator-key.pub>] [--out <pipeline-report.json>] [--pretty]",
  "",
  "Environment fallbacks: CREATOR_MANIFEST_PRIVATE_KEY_PEM, CREATOR_MANIFEST_PUBLIC_KEY_PEM, PHASE17_ASSET_IMPORT_FIXTURE_JSON.",
  "Signing is only executed when --sign-manifest is passed.",
].join("\n");

export async function runPhase17CreatorOperatorPipelineCli(
  args: readonly string[] = process.argv.slice(2),
  io: Partial<Phase17CreatorOperatorPipelineIo> = nodeIo,
): Promise<Phase17CreatorOperatorPipelineReport> {
  const resolvedIo: Phase17CreatorOperatorPipelineIo = {
    readText: io.readText ?? nodeIo.readText,
    readBytes: io.readBytes ?? nodeIo.readBytes,
    writeText: io.writeText ?? nodeIo.writeText,
    stdout: io.stdout ?? nodeIo.stdout,
    stderr: io.stderr ?? nodeIo.stderr,
    env: io.env ?? nodeIo.env,
  };
  const parsed = parseArgs(args, resolvedIo.env);
  const report = await buildPhase17CreatorOperatorPipelineReport(parsed, resolvedIo);
  const output = `${JSON.stringify(report, null, parsed.pretty ? 2 : 0)}\n`;
  if (parsed.outPath) {
    await mkdir(dirname(parsed.outPath), { recursive: true });
    await resolvedIo.writeText(parsed.outPath, output);
  } else {
    resolvedIo.stdout(output);
  }
  if (report.status !== "ready_for_operator_review") {
    resolvedIo.stderr(`Phase 17 creator operator pipeline ${report.status}: ${report.blockers.join(", ")}\n`);
  }
  return report;
}

export interface Phase17CreatorOperatorPipelineIo {
  readText(path: string): Promise<string>;
  writeText(path: string, text: string): Promise<void>;
  readBytes(path: string): Promise<Buffer>;
  stdout(text: string): void;
  stderr(text: string): void;
  env: Record<string, string | undefined>;
}

export function computePhase17CreatorOperatorPipelineReportHash(
  report: Phase17CreatorOperatorPipelineReport,
): string {
  const { reportHash: _reportHash, ...reportWithoutHash } = report;
  return `sha256:${stableHashJson(reportWithoutHash)}`;
}

function finalizePhase17CreatorOperatorPipelineReport(
  report: Phase17CreatorOperatorPipelineReport,
): Phase17CreatorOperatorPipelineReport {
  return {
    ...report,
    reportHash: computePhase17CreatorOperatorPipelineReportHash(report),
  };
}

export async function buildPhase17CreatorOperatorPipelineReport(
  input: Omit<Phase17CreatorOperatorPipelineInput, "pretty">,
  io: Pick<
    Phase17CreatorOperatorPipelineIo,
    "readText" | "writeText" | "readBytes" | "stdout" | "stderr" | "env"
  >,
): Promise<Phase17CreatorOperatorPipelineReport> {
  const checks: string[] = [];
  const blockers: string[] = [];
  const warnings = [
    "creator_operator_pipeline_is_local_noncanonical_operator_preview",
    "creator_operator_pipeline_signing_requires_managed_external_key_custody_for_production",
    "production_creator_portal_and_governance_submission_remain_external",
  ];

  const preflightBlockers = preflightBlockersForOperatorPipeline(input);
  if (preflightBlockers.length > 0) {
    return baseReport(
      input,
      "blocked",
      preflightBlockers,
      checks,
      warnings,
      undefined,
      undefined,
    );
  }

  const cleanupTargets: string[] = [];
  const safeWriteText = async (path: string, text: string): Promise<void> => {
    await mkdir(dirname(path), { recursive: true });
    return io.writeText(path, text);
  };

  try {
    const submissionBundle = await runPhase17CreatorSubmissionBundleCli(
      [
        "--content-pack",
        input.contentPackPath!,
        "--manifest",
        input.manifestPath!,
        "--asset-manifest",
        input.assetManifestPath!,
        "--validation-report",
        input.validationReportPath!,
        "--asset-import-fixture",
        input.assetImportFixturePath!,
        "--out",
        input.submissionBundleOutPath ?? join(await mkdtemp(join(tmpdir(), "phase17-creator-submission-bundle-")), "submission-bundle.json"),
        "--pretty",
      ],
      {
        readText: io.readText,
        writeText: safeWriteText,
        stdout: () => undefined,
        stderr: () => undefined,
      },
    );
    checks.push("creator_operator_pipeline_submission_bundle_stage_executed");

    let contentReportPath: string | undefined;
    if (input.contentReportOutPath) {
      if (!submissionBundle.contentReport) {
        return baseReport(
          input,
          "blocked",
          prefixBlockers("submission_bundle", ["content_report_missing"]),
          checks,
          warnings,
          submissionBundle,
          undefined,
        );
      }
      contentReportPath = input.contentReportOutPath;
      await safeWriteText(contentReportPath, `${JSON.stringify(submissionBundle.contentReport, null, 2)}\n`);
      checks.push("creator_operator_pipeline_content_report_written");
    }

    if (submissionBundle.status !== "ready_for_operator_review") {
      return baseReport(
        input,
        "blocked",
        prefixBlockers("submission_bundle", submissionBundle.blockers),
        checks,
        warnings,
        submissionBundle,
        undefined,
      );
    }

    let manifestSignature: Phase17CreatorManifestSignReport | undefined;
    if (input.signManifest) {
      const signContentReportPath =
        contentReportPath ??
        (await writeContentReportToTemp(input, io, submissionBundle, cleanupTargets));
      const signReport = await runPhase17CreatorManifestSignCli(
        [
          "--creator-report",
          signContentReportPath,
          "--private-key-pem",
          input.privateKeyPath!,
          "--public-key-pem",
          input.publicKeyPath!,
          "--out",
          input.creatorManifestOut!,
          ...(input.signatureOut ? ["--signature-out", input.signatureOut] : []),
        ],
        {
          readText: io.readText,
          readBytes: io.readBytes,
          writeText: safeWriteText,
          stdout: () => undefined,
          stderr: () => undefined,
        },
      );
      checks.push("creator_operator_pipeline_manifest_signature_stage_executed");
      if (signReport.status !== "signed") {
        return baseReport(
          input,
          "blocked",
          prefixBlockers("manifest_signature", signReport.blockers),
          checks,
          warnings,
          submissionBundle,
          signReport,
        );
      }
      manifestSignature = signReport;
      checks.push("creator_operator_pipeline_manifest_signature_ready");
    }

    checks.push("creator_operator_pipeline_ready_for_operator_review");
    return baseReport(
      input,
      "ready_for_operator_review",
      blockers,
      checks,
      warnings,
      submissionBundle,
      manifestSignature,
    );
  } catch (error) {
    blockers.push(`creator_operator_pipeline_failed:${messageFromError(error)}`);
    return baseReport(input, "failed", blockers, checks, warnings, undefined, undefined);
  } finally {
    for (const target of cleanupTargets) {
      await rm(target, { recursive: true, force: true });
    }
  }
}

async function writeContentReportToTemp(
  input: Omit<Phase17CreatorOperatorPipelineInput, "pretty">,
  io: Pick<Phase17CreatorOperatorPipelineIo, "writeText">,
  submissionBundle: Phase17CreatorSubmissionBundleReport,
  cleanupTargets: string[],
): Promise<string> {
  if (!submissionBundle.contentReport) {
    throw new Error("submission_bundle_missing_content_report");
  }
  const tempDir = await mkdtemp(join(tmpdir(), "phase17-creator-operator-pipeline-"));
  cleanupTargets.push(tempDir);
  const contentReportPath = input.contentReportOutPath ?? join(tempDir, "creator-content-report.json");
  await io.writeText(contentReportPath, `${JSON.stringify(submissionBundle.contentReport, null, 2)}\n`);
  return contentReportPath;
}

function preflightBlockersForOperatorPipeline(
  input: Omit<Phase17CreatorOperatorPipelineInput, "pretty">,
): string[] {
  const blockers: string[] = [];
  if (!input.contentPackPath) blockers.push("content_pack_path_missing");
  if (!input.manifestPath) blockers.push("manifest_path_missing");
  if (!input.assetManifestPath) blockers.push("asset_manifest_path_missing");
  if (!input.validationReportPath) blockers.push("validation_report_path_missing");
  if (!input.assetImportFixturePath) blockers.push("asset_import_fixture_path_missing");
  if (input.signManifest) {
    if (!input.privateKeyPath) blockers.push("creator_manifest_private_key_path_missing");
    if (!input.publicKeyPath) blockers.push("creator_manifest_public_key_path_missing");
    if (!input.creatorManifestOut) blockers.push("creator_manifest_output_missing");
  }
  return blockers;
}

function baseReport(
  input: Omit<Phase17CreatorOperatorPipelineInput, "pretty">,
  status: Phase17CreatorOperatorPipelineReport["status"],
  blockers: string[],
  checks: string[],
  warnings: string[],
  submissionBundle?: Phase17CreatorSubmissionBundleReport,
  manifestSignature?: Phase17CreatorManifestSignReport,
): Phase17CreatorOperatorPipelineReport {
  return finalizePhase17CreatorOperatorPipelineReport({
    schemaVersion: "phase17.creator_operator_pipeline.v1",
    authority: "non_canonical_creator_operator_pipeline",
    canonicalAuthority: false,
    settlementAuthority: false,
    activationAuthority: false,
    marketplaceAuthority: false,
    status,
    contentPackPath: input.contentPackPath,
    manifestPath: input.manifestPath,
    assetManifestPath: input.assetManifestPath,
    validationReportPath: input.validationReportPath,
    assetImportFixturePath: input.assetImportFixturePath,
    outputs: {
      contentReportPath: input.contentReportOutPath,
      submissionBundlePath: input.submissionBundleOutPath,
      creatorManifestPath: input.creatorManifestOut,
      signaturePath: input.signatureOut,
    },
    submissionBundle,
    manifestSignature,
    submissionBundleHash:
      submissionBundle?.bundleHash ??
      (submissionBundle ? computePhase17CreatorSubmissionBundleReportHash(submissionBundle) : undefined),
    creatorManifestSignatureHash:
      manifestSignature?.signatureArtifact?.signaturePayloadHash ??
      manifestSignature?.signatureArtifact?.signatureBase64,
    externalBoundaries: [
      ...(submissionBundle?.externalBoundaries ?? []),
      ...(input.signManifest ? ["creator_manifest_signature_requires_managed_external_key_custody"] : []),
      "live_governance_transaction_submission_external",
      "production_creator_identity_provider_required",
    ],
    blockers: [...new Set(blockers)],
    warnings: [...new Set(warnings)],
    checks: [...new Set(checks)],
    reportHash: "",
  });
}

function parseArgs(
  args: readonly string[],
  env: Record<string, string | undefined>,
): Omit<Phase17CreatorOperatorPipelineInput, "pretty"> & { pretty: boolean } {
  const parsed: Omit<Phase17CreatorOperatorPipelineInput, "pretty"> & { pretty: boolean } = {
    signManifest: false,
    pretty: false,
    assetImportFixturePath: PHASE17_ASSET_IMPORT_FIXTURE_PATH,
    privateKeyPath: env.CREATOR_MANIFEST_PRIVATE_KEY_PEM,
    publicKeyPath: env.CREATOR_MANIFEST_PUBLIC_KEY_PEM,
  };

  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index];
    if (arg === "--help" || arg === "-h") {
      throw new Error(USAGE);
    }
    if (arg === "--pretty") {
      parsed.pretty = true;
      continue;
    }
    if (arg === "--sign-manifest") {
      parsed.signManifest = true;
      continue;
    }

    const value = args[index + 1];
    if (!value || value.startsWith("--")) {
      throw new Error(`missing_value:${arg}`);
    }

    if (arg === "--content-pack") parsed.contentPackPath = value;
    else if (arg === "--manifest") parsed.manifestPath = value;
    else if (arg === "--asset-manifest") parsed.assetManifestPath = value;
    else if (arg === "--validation-report") parsed.validationReportPath = value;
    else if (arg === "--asset-import-fixture") parsed.assetImportFixturePath = value;
    else if (arg === "--content-report-out") parsed.contentReportOutPath = value;
    else if (arg === "--submission-bundle-out") parsed.submissionBundleOutPath = value;
    else if (arg === "--creator-manifest-out") parsed.creatorManifestOut = value;
    else if (arg === "--signature-out") parsed.signatureOut = value;
    else if (arg === "--private-key-pem") parsed.privateKeyPath = value;
    else if (arg === "--public-key-pem") parsed.publicKeyPath = value;
    else if (arg === "--out") parsed.outPath = value;
    else {
      throw new Error(`unknown_arg:${arg}`);
    }
    index += 1;
  }
  return parsed;
}

function prefixBlockers(stage: string, blockers: readonly string[]): string[] {
  return blockers.map((blocker) => `${stage}:${blocker}`);
}

function messageFromError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

const nodeIo: Phase17CreatorOperatorPipelineIo = {
  readText: (path) => readFile(path, "utf8"),
  readBytes: (path) => readFile(path),
  writeText: (path, text) => writeFile(path, text, "utf8"),
  stdout: (text) => process.stdout.write(text),
  stderr: (text) => process.stderr.write(text),
  env: process.env,
};

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  runPhase17CreatorOperatorPipelineCli().then(
    (report) => {
      process.exitCode = report.status === "ready_for_operator_review" ? 0 : 2;
    },
    (error) => {
      process.stderr.write(`${messageFromError(error)}\n`);
      process.exitCode = 1;
    },
  );
}
