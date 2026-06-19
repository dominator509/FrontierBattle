import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { stableHashJson } from "./phase17_content_packager_20260521";
import type { Phase17CreatorContentCliReport } from "../content-validator/phase17_creator_content_cli_20260606";

export interface Phase17CreatorGovernanceHandoffAction {
  actionId: string;
  actionKind:
    | "creator_content_review"
    | "identity_and_wallet_review"
    | "moderation_legal_ip_review"
    | "phase13_packaging"
    | "custody_signature_cas"
    | "governance_submission_external";
  requiredInputs: string[];
  commandTemplate?: string;
  externalExecutionRequired: boolean;
  canonicalAuthority: false;
  settlementAuthority: false;
  activationAuthority: false;
  actionHash: string;
}

export interface Phase17CreatorGovernanceHandoffReport {
  schemaVersion: "phase17.creator_governance_handoff.v1";
  authority: "non_canonical_creator_governance_submission_handoff";
  reportHash: string;
  canonicalAuthority: false;
  settlementAuthority: false;
  activationAuthority: false;
  status: "ready_for_operator_review" | "blocked" | "failed";
  creatorReportPath?: string;
  contentPackId?: string;
  creatorReportHash?: string;
  readinessHash?: string;
  proposalPreviewHash?: string;
  handoffActionCount: number;
  actions: Phase17CreatorGovernanceHandoffAction[];
  externalBoundaries: string[];
  blockers: string[];
  warnings: string[];
  checks: string[];
  handoffHash?: string;
}

export function computePhase17CreatorGovernanceHandoffReportHash(
  report: Phase17CreatorGovernanceHandoffReport,
): string {
  const { reportHash: _reportHash, ...payload } = report;
  return `sha256:${stableHashJson(payload)}`;
}

interface Phase17CreatorGovernanceHandoffInput {
  creatorReportPath?: string;
  outPath?: string;
  pretty: boolean;
}

export async function runPhase17CreatorGovernanceHandoffCli(
  argv = process.argv.slice(2),
  io: {
    readText?: (path: string) => Promise<string>;
    writeText?: (path: string, text: string) => Promise<void>;
    stdout?: (text: string) => void;
    stderr?: (text: string) => void;
  } = {},
): Promise<Phase17CreatorGovernanceHandoffReport> {
  const input = parseArgs(argv);
  const readText = io.readText ?? ((path) => readFile(path, "utf8"));
  const writeText = io.writeText ?? ((path, text) => writeFile(path, text, "utf8"));
  const stdout = io.stdout ?? ((text) => process.stdout.write(text));
  const stderr = io.stderr ?? ((text) => process.stderr.write(text));

  try {
    if (!input.creatorReportPath) {
      const report = blockedReport(input, ["creator_report_path_missing"]);
      await renderReport(report, input, writeText, stdout);
      stderr("Phase 17 creator governance handoff blocked: creator_report_path_missing\n");
      return report;
    }

    const reportText = await readText(input.creatorReportPath);
    const creatorReport = parsePhase17CreatorContentCliReport(reportText);
    const report = buildPhase17CreatorGovernanceHandoff(creatorReport, input.creatorReportPath);
    await renderReport(report, input, writeText, stdout);
    if (report.status !== "ready_for_operator_review") {
      stderr(`Phase 17 creator governance handoff ${report.status}: ${report.blockers.join(", ")}\n`);
    }
    return report;
  } catch (error) {
    const report = finalizePhase17CreatorGovernanceHandoffReport({
      ...blockedReport(input, [`creator_governance_handoff_failed:${messageFromError(error)}`]),
      status: "failed",
    });
    await renderReport(report, input, writeText, stdout);
    stderr(`Phase 17 creator governance handoff failed: ${messageFromError(error)}\n`);
    return report;
  }
}

export function parsePhase17CreatorContentCliReport(text: string): Phase17CreatorContentCliReport {
  return JSON.parse(text) as Phase17CreatorContentCliReport;
}

export function buildPhase17CreatorGovernanceHandoff(
  creatorReport: Phase17CreatorContentCliReport,
  creatorReportPath?: string,
): Phase17CreatorGovernanceHandoffReport {
  const blockers: string[] = [];
  if (creatorReport.schemaVersion !== "phase17.creator_content_cli.v1") {
    blockers.push("creator_report_schema_invalid");
  }
  if (creatorReport.authority !== "non_canonical_creator_content_operator_cli") {
    blockers.push("creator_report_authority_invalid");
  }
  if (creatorReport.status !== "ready_for_proposal_review") {
    blockers.push("creator_report_not_ready_for_proposal_review");
  }
  if (creatorReport.canonicalAuthority !== false) blockers.push("creator_report_claims_canonical_authority");
  if (creatorReport.settlementAuthority !== false) blockers.push("creator_report_claims_settlement_authority");
  if (!creatorReport.proposalPreview) blockers.push("creator_report_proposal_preview_missing");
  if (creatorReport.proposalPreview?.activationAuthority !== false) {
    blockers.push("creator_report_claims_activation_authority");
  }
  if (creatorReport.blockers.length > 0) blockers.push("creator_report_has_blockers");
  if (!creatorReport.contentPackId) blockers.push("creator_report_content_pack_id_missing");

  const creatorReportHash = `sha256:${stableHashJson(creatorReport)}`;
  const readinessHash = creatorReport.readiness ? `sha256:${stableHashJson(creatorReport.readiness)}` : undefined;
  const proposalPreviewHash = creatorReport.proposalPreview
    ? `sha256:${stableHashJson(creatorReport.proposalPreview)}`
    : undefined;
  const actions =
    blockers.length === 0
      ? buildHandoffActions(creatorReport.contentPackId!, creatorReportHash, proposalPreviewHash!)
      : [];
  const checks = [
    ...(blockers.length === 0 ? ["creator_governance_handoff_ready_for_operator_review"] : []),
    ...(creatorReport.proposalPreview ? ["creator_governance_handoff_proposal_preview_bound"] : []),
    ...(readinessHash ? ["creator_governance_handoff_readiness_hash_bound"] : []),
    "creator_governance_handoff_preserves_non_canonical_boundary",
    "phase13_governance_submission_requires_external_execution",
  ];
  const handoff: Phase17CreatorGovernanceHandoffReport = {
    schemaVersion: "phase17.creator_governance_handoff.v1",
    authority: "non_canonical_creator_governance_submission_handoff",
    reportHash: "",
    canonicalAuthority: false,
    settlementAuthority: false,
    activationAuthority: false,
    status: blockers.length === 0 ? "ready_for_operator_review" : "blocked",
    creatorReportPath,
    contentPackId: creatorReport.contentPackId,
    creatorReportHash,
    readinessHash,
    proposalPreviewHash,
    handoffActionCount: actions.length,
    actions,
    externalBoundaries: [
      "production_creator_identity_provider_required",
      "moderation_legal_ip_review_required",
      "production_cas_or_content_hosting_required",
      "phase13_governance_transaction_submission_required",
      "on_chain_activation_and_indexer_confirmation_required",
      "marketplace_revenue_and_live_activation_remain_external",
    ],
    blockers: [...new Set(blockers)],
    warnings: [
      "creator_governance_handoff_is_local_review_not_live_governance_submission",
      "creator_content_activation_requires_moderation_identity_custody_governance_and_on_chain_confirmation",
    ],
    checks: [...new Set(checks)],
  };
  handoff.handoffHash = `sha256:${stableHashJson({ ...handoff, reportHash: undefined, handoffHash: undefined })}`;
  return finalizePhase17CreatorGovernanceHandoffReport(handoff);
}

function buildHandoffActions(
  contentPackId: string,
  creatorReportHash: string,
  proposalPreviewHash: string,
): Phase17CreatorGovernanceHandoffAction[] {
  const actionInputs = {
    contentPackId,
    creatorReportHash,
    proposalPreviewHash,
  };
  return [
    buildAction("creator_content_readiness_review", "creator_content_review", [
      "phase17.creator_content_cli.v1 report",
      "content pack manifest hash",
      "asset manifest hash",
      "validation report hash",
    ]),
    buildAction("creator_identity_wallet_custody_review", "identity_and_wallet_review", [
      "creator identity provider approval",
      "proposer wallet custody evidence",
      "account authorization record",
    ]),
    buildAction("creator_moderation_legal_ip_review", "moderation_legal_ip_review", [
      "unsafe content scan result",
      "legal/IP provenance review",
      "moderation decision record",
    ]),
    buildAction(
      "phase13_governance_proposal_packaging",
      "phase13_packaging",
      ["Phase 13 governance proposal JSON", "Phase 13 proposal schema", creatorReportHash],
      "npm run governance:proposal -- --proposal <proposal.json> --out <proposal-review.json> --pretty",
    ),
    buildAction(
      "phase13_proposal_signature_cas_custody",
      "custody_signature_cas",
      ["Phase 13 packaged proposal", "non-production or managed signing key", "CAS/content-hosting target"],
      "npm run governance:proposal-custody -- --proposal <proposal.json> --signing-key <key.pem> --public-key <pub.pem> --cas-dir <cas-dir> --out <custody-report.json> --pretty",
    ),
    buildAction("external_governance_submission_execution", "governance_submission_external", [
      "moderation approval",
      "identity/custody approval",
      "Phase 13 custody report",
      "governance transaction signer",
      "on-chain confirmation and indexer mirror evidence",
      JSON.stringify(actionInputs),
    ]),
  ];
}

function buildAction(
  actionId: string,
  actionKind: Phase17CreatorGovernanceHandoffAction["actionKind"],
  requiredInputs: string[],
  commandTemplate?: string,
): Phase17CreatorGovernanceHandoffAction {
  const action = {
    actionId,
    actionKind,
    requiredInputs,
    commandTemplate,
    externalExecutionRequired: actionKind !== "creator_content_review" && actionKind !== "phase13_packaging",
    canonicalAuthority: false as const,
    settlementAuthority: false as const,
    activationAuthority: false as const,
  };
  return {
    ...action,
    actionHash: `sha256:${stableHashJson(action)}`,
  };
}

function blockedReport(
  input: Phase17CreatorGovernanceHandoffInput,
  blockers: string[],
): Phase17CreatorGovernanceHandoffReport {
  return finalizePhase17CreatorGovernanceHandoffReport({
    schemaVersion: "phase17.creator_governance_handoff.v1",
    authority: "non_canonical_creator_governance_submission_handoff",
    reportHash: "",
    canonicalAuthority: false,
    settlementAuthority: false,
    activationAuthority: false,
    status: "blocked",
    creatorReportPath: input.creatorReportPath,
    handoffActionCount: 0,
    actions: [],
    externalBoundaries: ["creator_report_required_before_governance_handoff"],
    blockers,
    warnings: ["creator_governance_handoff_is_local_review_not_live_governance_submission"],
    checks: ["creator_governance_handoff_preserves_non_canonical_boundary"],
  });
}

function finalizePhase17CreatorGovernanceHandoffReport(
  report: Phase17CreatorGovernanceHandoffReport,
): Phase17CreatorGovernanceHandoffReport {
  return {
    ...report,
    reportHash: computePhase17CreatorGovernanceHandoffReportHash(report),
  };
}

function parseArgs(argv: string[]): Phase17CreatorGovernanceHandoffInput {
  const input: Phase17CreatorGovernanceHandoffInput = { pretty: false };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--creator-report") input.creatorReportPath = requireValue(argv, ++index, arg);
    else if (arg === "--out") input.outPath = requireValue(argv, ++index, arg);
    else if (arg === "--pretty") input.pretty = true;
    else if (arg === "--help" || arg === "-h") {
      throw new Error(
        "usage: npm run creator:governance-handoff -- --creator-report creator-report.json [--out handoff.json] [--pretty]",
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
  report: Phase17CreatorGovernanceHandoffReport,
  input: Phase17CreatorGovernanceHandoffInput,
  writeText: (path: string, text: string) => Promise<void>,
  stdout: (text: string) => void,
): Promise<void> {
  const text = `${JSON.stringify(report, null, input.pretty ? 2 : 0)}\n`;
  if (input.outPath) await writeText(input.outPath, text);
  else stdout(text);
}

function messageFromError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  runPhase17CreatorGovernanceHandoffCli().then((report) => {
    if (report.status !== "ready_for_operator_review") process.exitCode = 1;
  });
}
