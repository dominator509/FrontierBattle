import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { packageProposal, type Phase13PackagedProposal } from "./phase13_proposal_packager_20260521";
import {
  PHASE13_GOVERNANCE_PROPOSAL_SCHEMA_PATH,
  validatePhase13ProposalSchema,
  type Phase13ValidationFinding,
} from "./phase13_proposal_validator_20260521";

export interface Phase13GovernanceProposalCliReport {
  schemaVersion: "phase13.governance_proposal_cli.v1";
  authority: "non_canonical_governance_proposal_operator_cli";
  canonicalAuthority: false;
  settlementAuthority: false;
  activationAuthority: false;
  status: "ready_for_governance_review" | "blocked" | "failed";
  proposalPath?: string;
  schemaPath: string;
  proposalId?: string;
  proposalType?: string;
  proposalHash?: string;
  packageHash?: string;
  schemaValidation: {
    ok: boolean;
    errorCount: number;
    errors: Phase13ValidationFinding[];
  };
  package?: Phase13PackagedProposal;
  blockers: string[];
  warnings: string[];
  checks: string[];
  reportHash: string;
}

interface Phase13GovernanceProposalCliInput {
  proposalPath?: string;
  schemaPath: string;
  outPath?: string;
  packageOutPath?: string;
  pretty: boolean;
}

export async function runPhase13GovernanceProposalCli(
  argv = process.argv.slice(2),
  io: {
    readText?: (path: string) => Promise<string>;
    writeText?: (path: string, text: string) => Promise<void>;
    stdout?: (text: string) => void;
    stderr?: (text: string) => void;
  } = {},
): Promise<Phase13GovernanceProposalCliReport> {
  const input = parseArgs(argv);
  const readText = io.readText ?? ((path) => readFile(path, "utf8"));
  const writeText = io.writeText ?? ((path, text) => writeFile(path, text, "utf8"));
  const stdout = io.stdout ?? ((text) => process.stdout.write(text));
  const stderr = io.stderr ?? ((text) => process.stderr.write(text));

  try {
    if (!input.proposalPath) {
      const report = buildBlockedReport(input, ["proposal_path_missing"], []);
      await renderReport(report, input, writeText, stdout);
      stderr("Phase 13 governance proposal blocked: proposal_path_missing\n");
      return report;
    }

    const [schemaText, proposalText] = await Promise.all([readText(input.schemaPath), readText(input.proposalPath)]);
    const schema = JSON.parse(schemaText);
    const proposal = JSON.parse(proposalText);
    const schemaValidation = validatePhase13ProposalSchema(proposal, schema);
    const packaged = packageProposal(proposal, schema);
    const report = finalizePhase13GovernanceProposalCliReport({
      schemaVersion: "phase13.governance_proposal_cli.v1",
      authority: "non_canonical_governance_proposal_operator_cli",
      canonicalAuthority: false,
      settlementAuthority: false,
      activationAuthority: false,
      status: packaged.status,
      proposalPath: input.proposalPath,
      schemaPath: input.schemaPath,
      proposalId: packaged.proposal_id,
      proposalType: packaged.proposal_type,
      proposalHash: packaged.canonical_payload_hash,
      packageHash: packaged.package_hash,
      schemaValidation: {
        ok: schemaValidation.ok,
        errorCount: schemaValidation.errorCount,
        errors: schemaValidation.errors,
      },
      package: packaged,
      blockers: packaged.blockers,
      warnings: ["governance_proposal_cli_is_review_preview_only", ...packaged.warnings],
      checks: Array.from(new Set([
        ...(schemaValidation.ok ? ["governance_proposal_json_schema_valid"] : []),
        ...packaged.checks,
        "governance_proposal_cli_preserves_non_canonical_boundary",
      ])),
    });
    if (input.packageOutPath && packaged.status === "ready_for_governance_review") {
      await writeText(input.packageOutPath, `${JSON.stringify(packaged, null, input.pretty ? 2 : 0)}\n`);
    }
    await renderReport(report, input, writeText, stdout);
    if (report.status !== "ready_for_governance_review") {
      stderr(`Phase 13 governance proposal ${report.status}: ${report.blockers.join(", ")}\n`);
    }
    return report;
  } catch (error) {
    const report = finalizePhase13GovernanceProposalCliReport({
      schemaVersion: "phase13.governance_proposal_cli.v1",
      authority: "non_canonical_governance_proposal_operator_cli",
      canonicalAuthority: false,
      settlementAuthority: false,
      activationAuthority: false,
      status: "failed",
      proposalPath: input.proposalPath,
      schemaPath: input.schemaPath,
      schemaValidation: { ok: false, errorCount: 0, errors: [] },
      blockers: [`governance_proposal_cli_failed:${messageFromError(error)}`],
      warnings: [],
      checks: [],
    });
    await renderReport(report, input, writeText, stdout);
    stderr(`Phase 13 governance proposal failed: ${messageFromError(error)}\n`);
    return report;
  }
}

export function computePhase13GovernanceProposalCliReportHash(
  report: Phase13GovernanceProposalCliReport | Omit<Phase13GovernanceProposalCliReport, "reportHash">,
): string {
  const payload = structuredClone(report) as Record<string, unknown>;
  delete payload.reportHash;
  return stableHash(payload);
}

function finalizePhase13GovernanceProposalCliReport(
  report: Omit<Phase13GovernanceProposalCliReport, "reportHash">,
): Phase13GovernanceProposalCliReport {
  return {
    ...report,
    reportHash: computePhase13GovernanceProposalCliReportHash(report),
  };
}

function buildBlockedReport(
  input: Phase13GovernanceProposalCliInput,
  blockers: string[],
  checks: string[],
): Phase13GovernanceProposalCliReport {
  return finalizePhase13GovernanceProposalCliReport({
    schemaVersion: "phase13.governance_proposal_cli.v1",
    authority: "non_canonical_governance_proposal_operator_cli",
    canonicalAuthority: false,
    settlementAuthority: false,
    activationAuthority: false,
    status: "blocked",
    proposalPath: input.proposalPath,
    schemaPath: input.schemaPath,
    schemaValidation: { ok: false, errorCount: 0, errors: [] },
    blockers,
    warnings: ["governance_proposal_cli_is_review_preview_only"],
    checks,
  });
}

async function renderReport(
  report: Phase13GovernanceProposalCliReport,
  input: Phase13GovernanceProposalCliInput,
  writeText: (path: string, text: string) => Promise<void>,
  stdout: (text: string) => void,
): Promise<void> {
  const text = `${JSON.stringify(report, null, input.pretty ? 2 : 0)}\n`;
  if (input.outPath) await writeText(input.outPath, text);
  else stdout(text);
}

function parseArgs(argv: string[]): Phase13GovernanceProposalCliInput {
  const input: Phase13GovernanceProposalCliInput = {
    schemaPath: PHASE13_GOVERNANCE_PROPOSAL_SCHEMA_PATH,
    pretty: false,
  };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--proposal") input.proposalPath = requireValue(argv, ++index, arg);
    else if (arg === "--schema") input.schemaPath = requireValue(argv, ++index, arg);
    else if (arg === "--out") input.outPath = requireValue(argv, ++index, arg);
    else if (arg === "--package-out") input.packageOutPath = requireValue(argv, ++index, arg);
    else if (arg === "--pretty") input.pretty = true;
    else if (arg === "--help" || arg === "-h") {
      throw new Error(
        "usage: npm run governance:proposal -- --proposal <proposal.json> [--schema schema.json] [--package-out package.json] [--out report.json] [--pretty]",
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

function messageFromError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function stableHash(value: unknown): string {
  return `sha256:${createHash("sha256").update(JSON.stringify(stableJson(value))).digest("hex")}`;
}

function stableJson(value: unknown): unknown {
  if (Array.isArray(value)) return value.map((item) => stableJson(item));
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>)
        .sort(([left], [right]) => left.localeCompare(right))
        .map(([key, entry]) => [key, stableJson(entry)]),
    );
  }
  return value;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  runPhase13GovernanceProposalCli().then((report) => {
    if (report.status !== "ready_for_governance_review") process.exitCode = 1;
  });
}
