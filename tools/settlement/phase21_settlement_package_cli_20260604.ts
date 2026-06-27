import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import {
  buildPhase21OnChainSettlementPackage,
  type Phase21OnChainSettlementPackage,
  type Phase21OnChainSettlementPackageInput,
} from "./phase21_on_chain_settlement_package_20260531";

export interface Phase21SettlementPackageCliReport {
  schemaVersion: "phase21.settlement_package_cli_report.v1";
  authority: "settlement_execution_package_not_broadcast_authority";
  canonicalAuthority: false;
  clientSettlementAllowed: false;
  reportHash: string;
  status: "ready_for_validation" | "blocked";
  inputPath: string;
  outputPath?: string;
  packageHash: string;
  readyForBroadcast: boolean;
  checks: readonly string[];
  blockers: readonly string[];
  settlementPackage?: Phase21OnChainSettlementPackage;
}

export interface Phase21SettlementPackageCliIo {
  readText(path: string): Promise<string>;
  writeText(path: string, text: string): Promise<void>;
  stdout(text: string): void;
  stderr(text: string): void;
}

interface ParsedArgs {
  inputPath: string;
  outputPath?: string;
  reportPath?: string;
  pretty: boolean;
}

const USAGE = [
  "Usage: npm run settlement:package -- --input <package-input.json> [--out <settlement-package.json>] [--report <report.json>] [--pretty]",
  "",
  "The input JSON must match Phase21OnChainSettlementPackageInput. Numeric bigint fields should be encoded as strings.",
].join("\n");

export async function runPhase21SettlementPackageCli(
  args: readonly string[],
  io: Phase21SettlementPackageCliIo = nodeIo,
): Promise<Phase21SettlementPackageCliReport> {
  const parsed = parseArgs(args);
  const input = await readJsonFile<Phase21OnChainSettlementPackageInput>(io, parsed.inputPath, "settlement package input");
  const settlementPackage = buildPhase21OnChainSettlementPackage(input);
  const report = finalizePhase21SettlementPackageCliReport({
    schemaVersion: "phase21.settlement_package_cli_report.v1",
    authority: "settlement_execution_package_not_broadcast_authority",
    canonicalAuthority: false,
    clientSettlementAllowed: false,
    status: settlementPackage.readyForBroadcast ? "ready_for_validation" : "blocked",
    inputPath: parsed.inputPath,
    outputPath: parsed.outputPath,
    packageHash: settlementPackage.exports.settlementPackageHash,
    readyForBroadcast: settlementPackage.readyForBroadcast,
    checks: settlementPackage.checks,
    blockers: settlementPackage.blockers,
    settlementPackage: parsed.outputPath ? undefined : settlementPackage,
  });

  const json = `${JSON.stringify(settlementPackage, null, parsed.pretty ? 2 : 0)}\n`;
  if (parsed.outputPath) await io.writeText(parsed.outputPath, json);
  const reportJson = `${JSON.stringify(report, null, parsed.pretty ? 2 : 0)}\n`;
  if (parsed.reportPath) await io.writeText(parsed.reportPath, reportJson);
  else io.stdout(parsed.outputPath ? reportJson : json);
  if (report.status === "blocked") {
    io.stderr(`Phase 21 settlement package blocked: ${report.blockers.join(", ")}\n`);
  }
  return report;
}

function finalizePhase21SettlementPackageCliReport(
  report: Omit<Phase21SettlementPackageCliReport, "reportHash">,
): Phase21SettlementPackageCliReport {
  return {
    ...report,
    reportHash: computePhase21SettlementPackageCliReportHash(report),
  };
}

export function computePhase21SettlementPackageCliReportHash(
  report: Phase21SettlementPackageCliReport | Omit<Phase21SettlementPackageCliReport, "reportHash">,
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

function parseArgs(args: readonly string[]): ParsedArgs {
  const parsed: Partial<ParsedArgs> = { pretty: false };
  for (let index = 0; index < args.length; index++) {
    const arg = args[index];
    if (arg === "--help" || arg === "-h") throw new CliUsageError(USAGE);
    if (arg === "--pretty") {
      parsed.pretty = true;
      continue;
    }
    const value = args[index + 1];
    if (!value || value.startsWith("--")) throw new CliUsageError(`Missing value for ${arg}\n\n${USAGE}`);
    if (arg === "--input") parsed.inputPath = value;
    else if (arg === "--out") parsed.outputPath = value;
    else if (arg === "--report") parsed.reportPath = value;
    else throw new CliUsageError(`Unknown argument: ${arg}\n\n${USAGE}`);
    index++;
  }
  if (!parsed.inputPath) throw new CliUsageError(USAGE);
  return parsed as ParsedArgs;
}

async function readJsonFile<T>(io: Phase21SettlementPackageCliIo, path: string, label: string): Promise<T> {
  try {
    return JSON.parse(await io.readText(path)) as T;
  } catch (error) {
    throw new Error(`Failed to read ${label} JSON from ${path}: ${error instanceof Error ? error.message : String(error)}`);
  }
}

class CliUsageError extends Error {}

const nodeIo: Phase21SettlementPackageCliIo = {
  readText: (path) => readFile(path, "utf8"),
  writeText: (path, text) => writeFile(path, text, "utf8"),
  stdout: (text) => process.stdout.write(text),
  stderr: (text) => process.stderr.write(text),
};

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  runPhase21SettlementPackageCli(process.argv.slice(2)).then(
    (report) => {
      process.exitCode = report.status === "blocked" ? 2 : 0;
    },
    (error) => {
      process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
      process.exitCode = error instanceof CliUsageError ? 2 : 1;
    },
  );
}
