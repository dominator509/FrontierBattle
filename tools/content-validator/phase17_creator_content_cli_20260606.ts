import Ajv2020, { type ErrorObject } from "ajv/dist/2020";
import type { AnySchema } from "ajv";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import {
  evaluatePhase17CreatorContentReadiness,
  type Phase17ContentValidationReportInput,
  type Phase17EditorContentPack,
  type Phase17CreatorContentReadinessReport,
} from "./phase17_content_validation_pipeline_20260521";
import { type Phase17AssetReference } from "./phase17_asset_reference_validator_20260521";
import { packageDraftContent, stableHashJson } from "../proposal-builder/phase17_content_packager_20260521";
import {
  buildSubmissionDraft,
  type Phase17GovernanceSubmissionDraft,
} from "../proposal-builder/phase17_governance_submission_adapter_20260521";

export const PHASE17_EDITOR_CONTENT_PACK_SCHEMA_PATH =
  "content/schemas/editor_content_pack_phase17_20260521.schema.json";
export const PHASE17_CONTENT_VALIDATION_REPORT_SCHEMA_PATH =
  "content/schemas/content_validation_report_phase17_20260521.schema.json";

export interface Phase17CreatorContentCliReport {
  schemaVersion: "phase17.creator_content_cli.v1";
  authority: "non_canonical_creator_content_operator_cli";
  canonicalAuthority: false;
  settlementAuthority: false;
  status: "ready_for_proposal_review" | "blocked" | "failed";
  contentPackPath?: string;
  manifestPath?: string;
  assetManifestPath?: string;
  validationReportPath?: string;
  contentPackId?: string;
  schemaValidation: {
    contentPack: Phase17JsonSchemaValidationReport;
    validationReport: Phase17JsonSchemaValidationReport;
  };
  contentPackage?: {
    contentPackId: string;
    canonStatus: string;
    manifestHash: string;
    assetManifestHash: string;
  };
  readiness?: Phase17CreatorContentReadinessReport;
  proposalPreview?: Phase17GovernanceSubmissionDraft & {
    canonicalAuthority: false;
    settlementAuthority: false;
    activationAuthority: false;
  };
  blockers: string[];
  warnings: string[];
  checks: string[];
}

export interface Phase17JsonSchemaValidationReport {
  schemaPath: string;
  ok: boolean;
  errorCount: number;
  errors: string[];
}

interface Phase17CreatorContentCliInput {
  contentPackPath?: string;
  manifestPath?: string;
  assetManifestPath?: string;
  validationReportPath?: string;
  outPath?: string;
  proposalOutPath?: string;
  pretty: boolean;
}

export async function runPhase17CreatorContentCli(
  argv = process.argv.slice(2),
  io: {
    readText?: (path: string) => Promise<string>;
    writeText?: (path: string, text: string) => Promise<void>;
    stdout?: (text: string) => void;
    stderr?: (text: string) => void;
  } = {},
): Promise<Phase17CreatorContentCliReport> {
  const input = parseArgs(argv);
  const readText = io.readText ?? ((path) => readFile(path, "utf8"));
  const writeText = io.writeText ?? ((path, text) => writeFile(path, text, "utf8"));
  const stdout = io.stdout ?? ((text) => process.stdout.write(text));
  const stderr = io.stderr ?? ((text) => process.stderr.write(text));

  try {
    const requiredPathBlockers = missingPathBlockers(input);
    if (requiredPathBlockers.length > 0) {
      const report = blockedReport(input, requiredPathBlockers, [], []);
      await renderReport(report, input, writeText, stdout);
      stderr(`Phase 17 creator content blocked: ${requiredPathBlockers.join(", ")}\n`);
      return report;
    }

    const [
      contentPackSchemaText,
      validationReportSchemaText,
      contentPackText,
      manifestText,
      assetManifestText,
      validationReportText,
    ] = await Promise.all([
      readText(PHASE17_EDITOR_CONTENT_PACK_SCHEMA_PATH),
      readText(PHASE17_CONTENT_VALIDATION_REPORT_SCHEMA_PATH),
      readText(input.contentPackPath!),
      readText(input.manifestPath!),
      readText(input.assetManifestPath!),
      readText(input.validationReportPath!),
    ]);
    const contentPackSchema = JSON.parse(contentPackSchemaText);
    const validationReportSchema = JSON.parse(validationReportSchemaText);
    const contentPack = JSON.parse(contentPackText) as Phase17EditorContentPack;
    const manifest = JSON.parse(manifestText);
    const assetManifest = JSON.parse(assetManifestText);
    const validationReport = JSON.parse(validationReportText) as Phase17ContentValidationReportInput;
    const schemaValidation = validatePhase17Schemas(
      contentPack,
      validationReport,
      contentPackSchema,
      validationReportSchema,
    );
    const assetReferences = extractAssetReferences(assetManifest);
    const contentPackage = packageDraftContent(contentPack.content_pack_id, manifest, assetManifest);
    const packagedContentPack: Phase17EditorContentPack = {
      ...contentPack,
      canon_status: contentPack.canon_status === "submitted" ? contentPack.canon_status : "submitted",
      manifest_hash: `sha256:${contentPackage.manifestHash}`,
      asset_manifest_hash: `sha256:${contentPackage.assetManifestHash}`,
    };
    const readiness = evaluatePhase17CreatorContentReadiness({
      contentPack: packagedContentPack,
      manifest,
      assetManifest,
      assetReferences,
      validationReport,
    });
    const blockers = [
      ...schemaValidation.contentPack.errors.map((error) => `content_pack_schema:${error}`),
      ...schemaValidation.validationReport.errors.map((error) => `validation_report_schema:${error}`),
      ...readiness.blockers,
    ];
    const warnings = [
      "creator_content_cli_is_non_canonical_preview",
      ...readiness.warnings,
    ];
    const checks = [
      ...(schemaValidation.contentPack.ok ? ["content_pack_json_schema_valid"] : []),
      ...(schemaValidation.validationReport.ok ? ["validation_report_json_schema_valid"] : []),
      ...readiness.checks,
    ];
    const proposalPreview =
      blockers.length === 0
        ? {
            ...buildSubmissionDraft({
              proposalTitle: `Creator content review: ${packagedContentPack.content_pack_id}`,
              contentPackId: packagedContentPack.content_pack_id,
              manifestHash: packagedContentPack.manifest_hash,
              validationReportHash:
                validationReport.validation_report_hash ?? `sha256:${stableHashJson(validationReport)}`,
              requestedAction: "submit_for_review",
            }),
            canonicalAuthority: false as const,
            settlementAuthority: false as const,
            activationAuthority: false as const,
          }
        : undefined;

    const report: Phase17CreatorContentCliReport = {
      schemaVersion: "phase17.creator_content_cli.v1",
      authority: "non_canonical_creator_content_operator_cli",
      canonicalAuthority: false,
      settlementAuthority: false,
      status: blockers.length === 0 ? "ready_for_proposal_review" : "blocked",
      contentPackPath: input.contentPackPath,
      manifestPath: input.manifestPath,
      assetManifestPath: input.assetManifestPath,
      validationReportPath: input.validationReportPath,
      contentPackId: packagedContentPack.content_pack_id,
      schemaValidation,
      contentPackage: {
        contentPackId: contentPackage.contentPackId,
        canonStatus: "submitted",
        manifestHash: packagedContentPack.manifest_hash,
        assetManifestHash: packagedContentPack.asset_manifest_hash,
      },
      readiness,
      proposalPreview,
      blockers: Array.from(new Set(blockers)),
      warnings,
      checks,
    };
    if (proposalPreview && input.proposalOutPath) {
      await writeText(input.proposalOutPath, `${JSON.stringify(proposalPreview, null, input.pretty ? 2 : 0)}\n`);
    }
    await renderReport(report, input, writeText, stdout);
    if (report.status !== "ready_for_proposal_review") {
      stderr(`Phase 17 creator content ${report.status}: ${report.blockers.join(", ")}\n`);
    }
    return report;
  } catch (error) {
    const report: Phase17CreatorContentCliReport = {
      schemaVersion: "phase17.creator_content_cli.v1",
      authority: "non_canonical_creator_content_operator_cli",
      canonicalAuthority: false,
      settlementAuthority: false,
      status: "failed",
      contentPackPath: input.contentPackPath,
      manifestPath: input.manifestPath,
      assetManifestPath: input.assetManifestPath,
      validationReportPath: input.validationReportPath,
      schemaValidation: emptySchemaValidation(),
      blockers: [`creator_content_cli_failed:${messageFromError(error)}`],
      warnings: [],
      checks: [],
    };
    await renderReport(report, input, writeText, stdout);
    stderr(`Phase 17 creator content failed: ${messageFromError(error)}\n`);
    return report;
  }
}

function validatePhase17Schemas(
  contentPack: unknown,
  validationReport: unknown,
  contentPackSchema: unknown,
  validationReportSchema: unknown,
): Phase17CreatorContentCliReport["schemaValidation"] {
  const ajv = new Ajv2020({ allErrors: true, strict: false });
  const validateContentPack = ajv.compile(contentPackSchema as AnySchema);
  const validateValidationReport = ajv.compile(validationReportSchema as AnySchema);
  const contentPackOk = validateContentPack(contentPack);
  const validationReportOk = validateValidationReport(validationReport);
  return {
    contentPack: {
      schemaPath: PHASE17_EDITOR_CONTENT_PACK_SCHEMA_PATH,
      ok: Boolean(contentPackOk),
      errorCount: validateContentPack.errors?.length ?? 0,
      errors: formatAjvErrors(validateContentPack.errors),
    },
    validationReport: {
      schemaPath: PHASE17_CONTENT_VALIDATION_REPORT_SCHEMA_PATH,
      ok: Boolean(validationReportOk),
      errorCount: validateValidationReport.errors?.length ?? 0,
      errors: formatAjvErrors(validateValidationReport.errors),
    },
  };
}

function extractAssetReferences(assetManifest: unknown): Phase17AssetReference[] {
  if (!assetManifest || typeof assetManifest !== "object") return [];
  const assets = (assetManifest as { assets?: unknown }).assets;
  if (!Array.isArray(assets)) return [];
  return assets.map((asset) => ({
    assetId: String((asset as { assetId?: unknown }).assetId ?? ""),
    contentHash: String((asset as { contentHash?: unknown }).contentHash ?? ""),
    licenseStatus: (asset as { licenseStatus?: Phase17AssetReference["licenseStatus"] }).licenseStatus ?? "unknown",
  }));
}

function formatAjvErrors(errors: ErrorObject[] | null | undefined): string[] {
  return (errors ?? []).map((error) => {
    const path = error.instancePath || "/";
    return `${path}:${error.keyword}:${error.message ?? "schema validation failed"}`;
  });
}

function missingPathBlockers(input: Phase17CreatorContentCliInput): string[] {
  const blockers: string[] = [];
  if (!input.contentPackPath) blockers.push("content_pack_path_missing");
  if (!input.manifestPath) blockers.push("manifest_path_missing");
  if (!input.assetManifestPath) blockers.push("asset_manifest_path_missing");
  if (!input.validationReportPath) blockers.push("validation_report_path_missing");
  return blockers;
}

function blockedReport(
  input: Phase17CreatorContentCliInput,
  blockers: string[],
  warnings: string[],
  checks: string[],
): Phase17CreatorContentCliReport {
  return {
    schemaVersion: "phase17.creator_content_cli.v1",
    authority: "non_canonical_creator_content_operator_cli",
    canonicalAuthority: false,
    settlementAuthority: false,
    status: "blocked",
    contentPackPath: input.contentPackPath,
    manifestPath: input.manifestPath,
    assetManifestPath: input.assetManifestPath,
    validationReportPath: input.validationReportPath,
    schemaValidation: emptySchemaValidation(),
    blockers,
    warnings,
    checks,
  };
}

function emptySchemaValidation(): Phase17CreatorContentCliReport["schemaValidation"] {
  return {
    contentPack: {
      schemaPath: PHASE17_EDITOR_CONTENT_PACK_SCHEMA_PATH,
      ok: false,
      errorCount: 0,
      errors: [],
    },
    validationReport: {
      schemaPath: PHASE17_CONTENT_VALIDATION_REPORT_SCHEMA_PATH,
      ok: false,
      errorCount: 0,
      errors: [],
    },
  };
}

async function renderReport(
  report: Phase17CreatorContentCliReport,
  input: Phase17CreatorContentCliInput,
  writeText: (path: string, text: string) => Promise<void>,
  stdout: (text: string) => void,
): Promise<void> {
  const rendered = JSON.stringify(report, null, input.pretty ? 2 : 0);
  if (input.outPath) await writeText(input.outPath, `${rendered}\n`);
  else stdout(`${rendered}\n`);
}

function parseArgs(argv: string[]): Phase17CreatorContentCliInput {
  const parsed: Phase17CreatorContentCliInput = { pretty: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    const value = argv[i + 1];
    if (arg === "--content-pack") {
      parsed.contentPackPath = value;
      i += 1;
    } else if (arg === "--manifest") {
      parsed.manifestPath = value;
      i += 1;
    } else if (arg === "--asset-manifest") {
      parsed.assetManifestPath = value;
      i += 1;
    } else if (arg === "--validation-report") {
      parsed.validationReportPath = value;
      i += 1;
    } else if (arg === "--out") {
      parsed.outPath = value;
      i += 1;
    } else if (arg === "--proposal-out") {
      parsed.proposalOutPath = value;
      i += 1;
    } else if (arg === "--pretty") {
      parsed.pretty = true;
    } else if (arg === "--help" || arg === "-h") {
      throw new Error(
        "usage: npm run creator:content -- --content-pack pack.json --manifest manifest.json --asset-manifest assets.json --validation-report report.json [--out report.json] [--proposal-out proposal.json] [--pretty]",
      );
    } else {
      throw new Error(`unknown_arg:${arg}`);
    }
  }
  return parsed;
}

function messageFromError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  runPhase17CreatorContentCli().then((report) => {
    process.exitCode = report.status === "ready_for_proposal_review" ? 0 : 2;
  });
}
