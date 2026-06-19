import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import {
  evaluatePhase21ContractGasBudgets,
  evaluatePhase21FormalGasReviewReadiness,
  type Phase21ContractGasBudgetManifest,
  type Phase21ContractGasBudgetReport,
  type Phase21FormalGasReviewEvidence,
  type Phase21FormalGasReviewReadinessReport,
} from "./phase21_contract_gas_budget_gate_20260524";

export interface Phase21ContractGasReviewPackageReport {
  schemaVersion: "phase21.contract.gas_review_package.v1";
  authority: "non_canonical_contract_gas_review_package";
  canonicalAuthority: false;
  reportHash: string;
  status: "packaged_for_external_review" | "blocked";
  snapshotPathRedacted: string;
  budgetManifestPathRedacted: string;
  evidencePathRedacted?: string;
  scaffoldReport: Phase21ContractGasBudgetReport;
  formalReviewReadiness: Phase21FormalGasReviewReadinessReport;
  measurementSummary: Phase21ContractGasReviewMeasurementSummary[];
  checks: string[];
  blockers: string[];
  warnings: string[];
}

export interface Phase21ContractGasReviewMeasurementSummary {
  budgetId: string;
  snapshotName: string;
  category: string;
  gasUsed: number;
  maxGas: number;
  headroomGas: number;
  headroomPercent: number;
}

export interface Phase21ContractGasReviewPackageIo {
  readText(path: string): Promise<string>;
  writeText(path: string, text: string): Promise<void>;
  stdout(text: string): void;
  stderr(text: string): void;
  env: Record<string, string | undefined>;
}

interface ParsedArgs {
  snapshotPath: string;
  budgetManifestPath: string;
  evidencePath?: string;
  outputPath?: string;
  pretty: boolean;
}

const DEFAULT_SNAPSHOT_PATH = "chain/contracts/.gas-snapshot";
const DEFAULT_BUDGET_MANIFEST_PATH = "chain/contracts/GAS_BUDGETS_PHASE21_20260524.json";
const EMPTY_FORMAL_REVIEW_EVIDENCE: Phase21FormalGasReviewEvidence = {
  deploymentGasReportPresent: false,
  coreWriteGasReportPresent: false,
  accessControlChangeReapproval: false,
  timelockOrStorageChangeReapproval: false,
  independentAuditComplete: false,
  reviewedBudgets: [],
};
const USAGE = [
  "Usage: npm run contracts:gas-review-package -- [--snapshot <path>] [--budgets <path>] [--evidence <formal-review.json>] [--out <report.json>] [--pretty]",
  "",
  "Environment fallback:",
  "  PHASE21_GAS_SNAPSHOT_PATH",
  "  PHASE21_GAS_BUDGET_MANIFEST_PATH",
  "  PHASE21_FORMAL_GAS_REVIEW_EVIDENCE_PATH",
].join("\n");

export async function runPhase21ContractGasReviewPackageCli(
  args: readonly string[],
  io: Phase21ContractGasReviewPackageIo = nodeIo,
): Promise<Phase21ContractGasReviewPackageReport> {
  const parsed = parseArgs(args, io.env);
  const report = await buildPhase21ContractGasReviewPackageReport(parsed, io);
  const json = `${JSON.stringify(report, null, parsed.pretty ? 2 : 0)}\n`;
  if (parsed.outputPath) await io.writeText(parsed.outputPath, json);
  else io.stdout(json);
  if (report.status !== "packaged_for_external_review") {
    io.stderr(`Phase 21 gas review package blocked: ${report.blockers.join(", ")}\n`);
  }
  return report;
}

export async function buildPhase21ContractGasReviewPackageReport(
  input: {
    snapshotPath?: string;
    budgetManifestPath?: string;
    evidencePath?: string;
  },
  io: Pick<Phase21ContractGasReviewPackageIo, "readText">,
): Promise<Phase21ContractGasReviewPackageReport> {
  const snapshotPath = input.snapshotPath ?? DEFAULT_SNAPSHOT_PATH;
  const budgetManifestPath = input.budgetManifestPath ?? DEFAULT_BUDGET_MANIFEST_PATH;
  const checks = ["gas_review_package_inputs_resolved"];
  const warnings = [
    "gas_review_package_is_not_formal_reviewer_approval",
    "gas_review_package_is_not_audit_or_mainnet_release_approval",
  ];
  const blockers: string[] = [];

  const snapshotText = await io.readText(snapshotPath);
  checks.push("gas_snapshot_loaded");
  const manifest = parseJson<Phase21ContractGasBudgetManifest>(await io.readText(budgetManifestPath), "gas budget manifest");
  checks.push("gas_budget_manifest_loaded");
  const evidence = input.evidencePath
    ? parseJson<Phase21FormalGasReviewEvidence>(await io.readText(input.evidencePath), "formal gas review evidence")
    : EMPTY_FORMAL_REVIEW_EVIDENCE;
  checks.push(input.evidencePath ? "formal_gas_review_evidence_loaded" : "formal_gas_review_evidence_not_supplied");

  const scaffoldReport = evaluatePhase21ContractGasBudgets({
    manifest,
    snapshotText,
  });
  const formalReviewReadiness = evaluatePhase21FormalGasReviewReadiness({
    scaffoldReport,
    evidence,
  });
  blockers.push(...scaffoldReport.blockers.map((blocker) => `scaffold:${blocker}`));
  if (scaffoldReport.status === "passed") checks.push("scaffold_gas_budget_report_passed");
  else blockers.push("scaffold_gas_budget_report_failed");

  checks.push("formal_gas_review_readiness_evaluated");
  if (formalReviewReadiness.status !== "ready_for_release_review") {
    warnings.push("formal_gas_review_evidence_incomplete_or_external");
  } else {
    checks.push("formal_gas_review_evidence_ready_for_release_review");
  }

  const measurementSummary = scaffoldReport.measurements.map((measurement) => ({
    budgetId: measurement.budgetId,
    snapshotName: measurement.snapshotName,
    category: measurement.category,
    gasUsed: measurement.gasUsed,
    maxGas: measurement.maxGas,
    headroomGas: measurement.headroomGas,
    headroomPercent: measurement.headroomPercent,
  }));
  if (measurementSummary.length > 0) checks.push("gas_measurement_summary_built");
  else blockers.push("gas_measurement_summary_empty");

  return finalizePhase21ContractGasReviewPackageReport({
    schemaVersion: "phase21.contract.gas_review_package.v1",
    authority: "non_canonical_contract_gas_review_package",
    canonicalAuthority: false,
    status: blockers.length === 0 ? "packaged_for_external_review" : "blocked",
    snapshotPathRedacted: redactPath(snapshotPath),
    budgetManifestPathRedacted: redactPath(budgetManifestPath),
    evidencePathRedacted: input.evidencePath ? redactPath(input.evidencePath) : undefined,
    scaffoldReport,
    formalReviewReadiness,
    measurementSummary,
    checks,
    blockers: Array.from(new Set(blockers)),
    warnings,
  });
}

function finalizePhase21ContractGasReviewPackageReport(
  report: Omit<Phase21ContractGasReviewPackageReport, "reportHash">,
): Phase21ContractGasReviewPackageReport {
  return {
    ...report,
    reportHash: computePhase21ContractGasReviewPackageReportHash(report),
  };
}

export function computePhase21ContractGasReviewPackageReportHash(
  report: Phase21ContractGasReviewPackageReport | Omit<Phase21ContractGasReviewPackageReport, "reportHash">,
): string {
  const payload = { ...report } as Record<string, unknown>;
  delete payload.reportHash;
  return hashJsonRecord(payload);
}

function hashJsonRecord(payload: Record<string, unknown>): string {
  return `sha256:${createHash("sha256").update(canonicalizeJson(payload)).digest("hex")}`;
}

function canonicalizeJson(value: unknown): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map((item) => canonicalizeJson(item)).join(",")}]`;
  const record = value as Record<string, unknown>;
  return `{${Object.keys(record)
    .sort()
    .map((key) => `${JSON.stringify(key)}:${canonicalizeJson(record[key])}`)
    .join(",")}}`;
}

function parseArgs(args: readonly string[], env: Record<string, string | undefined>): ParsedArgs {
  const parsed: ParsedArgs = {
    snapshotPath: env.PHASE21_GAS_SNAPSHOT_PATH ?? DEFAULT_SNAPSHOT_PATH,
    budgetManifestPath: env.PHASE21_GAS_BUDGET_MANIFEST_PATH ?? DEFAULT_BUDGET_MANIFEST_PATH,
    evidencePath: env.PHASE21_FORMAL_GAS_REVIEW_EVIDENCE_PATH,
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
    if (arg === "--snapshot") parsed.snapshotPath = value;
    else if (arg === "--budgets") parsed.budgetManifestPath = value;
    else if (arg === "--evidence") parsed.evidencePath = value;
    else if (arg === "--out") parsed.outputPath = value;
    else throw new CliUsageError(`Unknown argument: ${arg}\n\n${USAGE}`);
    index++;
  }

  return parsed;
}

function parseJson<T>(text: string, label: string): T {
  try {
    return JSON.parse(text) as T;
  } catch (error) {
    throw new Error(`Invalid ${label} JSON: ${error instanceof Error ? error.message : String(error)}`);
  }
}

function redactPath(path: string): string {
  return path.replace(/([A-Za-z]:)?[\\/](Users|home)[\\/][^\\/]+/i, "$1/$2/<redacted>");
}

class CliUsageError extends Error {}

const nodeIo: Phase21ContractGasReviewPackageIo = {
  readText: (path) => readFile(path, "utf8"),
  writeText: (path, text) => writeFile(path, text, "utf8"),
  stdout: (text) => process.stdout.write(text),
  stderr: (text) => process.stderr.write(text),
  env: process.env,
};

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  runPhase21ContractGasReviewPackageCli(process.argv.slice(2)).then(
    (report) => {
      process.exitCode = report.status === "packaged_for_external_review" ? 0 : 2;
    },
    (error) => {
      process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
      process.exitCode = error instanceof CliUsageError ? 2 : 1;
    },
  );
}
