import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { promisify } from "node:util";
import { Pool } from "pg";
import type { Phase21SettlementIndexerDiff } from "../../indexer/settlement/phase21_settlement_event_indexer_20260531";
import type { Phase15ReplayOperatorReviewQueueReport } from "../../networking/anti-cheat/phase15_replay_operator_review_cli_20260608";
import type { Phase15RiskPolicyDecision } from "../../networking/anti-cheat/phase15_account_device_session_risk_policy_20260601";
import {
  evaluatePhase21SettlementValidatorService,
  type Phase21SettlementValidatorDecision,
  type Phase21SettlementValidatorPolicy,
} from "./phase21_settlement_validator_service_20260531";
import type { Phase21OnChainSettlementPackage } from "./phase21_on_chain_settlement_package_20260531";
import {
  runPhase21SettlementBroadcastCli,
  type Phase21SettlementBroadcastMode,
  type Phase21SettlementBroadcastReceipt,
} from "./phase21_settlement_broadcast_cli_20260531";
import {
  runPhase21SettlementConfirmCli,
  type Phase21SettlementConfirmationArtifact,
} from "./phase21_settlement_confirm_cli_20260531";
import {
  runPhase21SettlementPersistCli,
  type Phase21SettlementPersistPool,
  type Phase21SettlementPersistReport,
} from "./phase21_settlement_persist_cli_20260531";

export interface Phase21SettlementExecuteReport {
  schemaVersion: "phase21.settlement_execute_report.v1";
  authority: "non_canonical_settlement_operator_orchestration";
  canonicalAuthority: false;
  reportHash: string;
  status:
    | "validation_blocked"
    | "broadcast_blocked"
    | "simulated"
    | "submitted"
    | "confirmation_blocked"
    | "confirmed"
    | "persistence_blocked"
    | "persisted";
  mode: Phase21SettlementBroadcastMode;
  settlementPackageHash: string;
  validatorDecision: Phase21SettlementValidatorDecision;
  broadcastReceipt?: Phase21SettlementBroadcastReceipt;
  confirmation?: Phase21SettlementConfirmationArtifact;
  persistence?: Phase21SettlementPersistReport;
  confirmationAttempts: number;
  blockers: string[];
  warnings: string[];
}

export interface Phase21SettlementExecuteIo {
  readText(path: string): Promise<string>;
  writeText(path: string, text: string): Promise<void>;
  exec(command: string, args: readonly string[]): Promise<{ stdout: string; stderr: string }>;
  createPool(databaseUrl: string): Phase21SettlementPersistPool;
  sleep(ms: number): Promise<void>;
  stdout(text: string): void;
  stderr(text: string): void;
  env: Record<string, string | undefined>;
}

interface ParsedArgs {
  packagePath: string;
  policyPath: string;
  mode: Phase21SettlementBroadcastMode;
  indexerDiffPath?: string;
  riskPolicyDecisionPath?: string;
  replayOperatorReviewPath?: string;
  rpcUrl?: string;
  privateKey?: string;
  from?: string;
  databaseUrl?: string;
  outputPath?: string;
  pretty: boolean;
  planOnly: boolean;
  allowEmptyDiff: boolean;
  confirmationAttempts: number;
  confirmationDelayMs: number;
}

const execFileAsync = promisify(execFile);
const PACKAGE_PATH = "__settlement_package.json";
const DECISION_PATH = "__validator_decision.json";
const BROADCAST_RECEIPT_PATH = "__broadcast_receipt.json";
const CONFIRMATION_PATH = "__confirmation.json";
const PERSIST_REPORT_PATH = "__persist_report.json";
const USAGE = [
  "Usage: npm run settlement:execute -- --package <package.json> --policy <policy.json> --mode <dry-run|base-sepolia> [options]",
  "",
  "Options:",
  "  --indexer-diff <diff.json>",
  "  --risk-policy-decision <risk.json>",
  "  --replay-operator-review <review.json>",
  "  --rpc-url <url>",
  "  --private-key <key>",
  "  --from <address>",
  "  --database-url <url>",
  "  --confirmation-attempts <count>",
  "  --confirmation-delay-ms <ms>",
  "  --allow-empty-diff",
  "  --plan-only",
  "  --out <report.json>",
  "  --pretty",
  "",
  "Environment fallbacks:",
  "  BASE_SEPOLIA_RPC_URL or RPC_URL",
  "  DEPLOYER_PRIVATE_KEY or VALIDATOR_PRIVATE_KEY",
  "  DATABASE_URL or PHASE08_INDEXER_DATABASE_URL",
].join("\n");

export async function runPhase21SettlementExecuteCli(
  args: readonly string[],
  io: Phase21SettlementExecuteIo = nodeIo,
): Promise<Phase21SettlementExecuteReport> {
  const parsed = parseArgs(args);
  const [settlementPackage, policy, indexedSettlementDiff, riskPolicyDecision, replayOperatorReview] = await Promise.all([
    readJsonFile<Phase21OnChainSettlementPackage>(io, parsed.packagePath, "settlement package"),
    readJsonFile<Phase21SettlementValidatorPolicy>(io, parsed.policyPath, "validator policy"),
    parsed.indexerDiffPath
      ? readJsonFile<Phase21SettlementIndexerDiff>(io, parsed.indexerDiffPath, "settlement indexer diff")
      : Promise.resolve(undefined),
    parsed.riskPolicyDecisionPath
      ? readJsonFile<Phase15RiskPolicyDecision>(io, parsed.riskPolicyDecisionPath, "risk policy decision")
      : Promise.resolve(undefined),
    parsed.replayOperatorReviewPath
      ? readJsonFile<Phase15ReplayOperatorReviewQueueReport>(io, parsed.replayOperatorReviewPath, "replay operator review")
      : Promise.resolve(undefined),
  ]);
  const decision = evaluatePhase21SettlementValidatorService({
    settlementPackage,
    policy,
    indexedSettlementDiff,
    riskPolicyDecision,
    replayOperatorReview,
  });

  if (!decision.broadcastAllowed) {
    const report = buildReport({
      parsed,
      settlementPackage,
      decision,
      status: "validation_blocked",
      blockers: decision.blockers.length > 0 ? decision.blockers : decision.riskFlags,
      warnings: ["validator_decision_is_prebroadcast_not_chain_finality"],
    });
    await emitReport(io, parsed, report);
    io.stderr(`Phase 21 settlement execution validation blocked: ${report.blockers.join(", ")}\n`);
    return report;
  }

  const memory = new Map<string, string>([
    [PACKAGE_PATH, JSON.stringify(settlementPackage)],
    [DECISION_PATH, JSON.stringify(decision)],
  ]);
  const broadcastArgs = [
    "--package",
    PACKAGE_PATH,
    "--decision",
    DECISION_PATH,
    "--mode",
    parsed.mode,
    "--out",
    BROADCAST_RECEIPT_PATH,
    ...(parsed.rpcUrl ? ["--rpc-url", parsed.rpcUrl] : []),
    ...(parsed.privateKey ? ["--private-key", parsed.privateKey] : []),
    ...(parsed.from ? ["--from", parsed.from] : []),
    ...(parsed.planOnly ? ["--plan-only"] : []),
  ];
  const broadcastReceipt = await runPhase21SettlementBroadcastCli(broadcastArgs, buildMemoryIo(io, memory));
  if (broadcastReceipt.status === "blocked") {
    const report = buildReport({
      parsed,
      settlementPackage,
      decision,
      broadcastReceipt,
      status: "broadcast_blocked",
      blockers: broadcastReceipt.blockers,
      warnings: ["broadcast_receipt_is_not_confirmation_or_chain_finality"],
    });
    await emitReport(io, parsed, report);
    io.stderr(`Phase 21 settlement execution broadcast blocked: ${report.blockers.join(", ")}\n`);
    return report;
  }
  if (parsed.mode === "dry-run" || parsed.planOnly) {
    const report = buildReport({
      parsed,
      settlementPackage,
      decision,
      broadcastReceipt,
      status: broadcastReceipt.status === "simulated" ? "simulated" : "submitted",
      warnings: ["dry_run_or_plan_only_does_not_submit_or_confirm_chain_state"],
    });
    await emitReport(io, parsed, report);
    return report;
  }

  const confirmationResult = await confirmWithRetry(parsed, io, memory);
  const confirmation = confirmationResult.confirmation;
  if (!confirmation || confirmation.blockers.length > 0) {
    const blockers = confirmation?.blockers ?? confirmationResult.errors;
    const report = buildReport({
      parsed,
      settlementPackage,
      decision,
      broadcastReceipt,
      confirmation,
      confirmationAttempts: confirmationResult.attempts,
      status: "confirmation_blocked",
      blockers,
      warnings: [
        "confirmation_polling_allows_for_delayed_receipt_or_log_availability",
        "settlement_is_canonical_only_after_successful_on_chain_recordSettlement",
      ],
    });
    await emitReport(io, parsed, report);
    io.stderr(`Phase 21 settlement execution confirmation blocked: ${report.blockers.join(", ")}\n`);
    return report;
  }

  const databaseUrl = parsed.databaseUrl ?? io.env.DATABASE_URL ?? io.env.PHASE08_INDEXER_DATABASE_URL;
  if (!databaseUrl) {
    const report = buildReport({
      parsed,
      settlementPackage,
      decision,
      broadcastReceipt,
      confirmation,
      confirmationAttempts: confirmationResult.attempts,
      status: "confirmed",
      warnings: [
        "database_url_missing_persistence_skipped",
        "settlement_persistence_is_rebuildable_indexer_mirror_not_chain_finality",
      ],
    });
    await emitReport(io, parsed, report);
    return report;
  }

  memory.set(CONFIRMATION_PATH, JSON.stringify(confirmation));
  const persistence = await runPhase21SettlementPersistCli(
    [
      "--confirmation",
      CONFIRMATION_PATH,
      "--database-url",
      databaseUrl,
      "--out",
      PERSIST_REPORT_PATH,
      ...(parsed.allowEmptyDiff ? ["--allow-empty-diff"] : []),
    ],
    {
      readText: (path) => readFromMemory(memory, path),
      writeText: (path, text) => writeToMemory(memory, path, text),
      createPool: io.createPool,
      stdout: () => undefined,
      stderr: () => undefined,
      env: io.env,
    },
  );
  const report = buildReport({
    parsed,
    settlementPackage,
    decision,
    broadcastReceipt,
    confirmation,
    persistence,
    confirmationAttempts: confirmationResult.attempts,
    status: persistence.status === "persisted" ? "persisted" : "persistence_blocked",
    blockers: [...persistence.blockers],
    warnings: [
      "settlement_persistence_is_rebuildable_indexer_mirror_not_chain_finality",
      ...persistence.warnings,
    ],
  });
  await emitReport(io, parsed, report);
  return report;
}

async function confirmWithRetry(
  parsed: ParsedArgs,
  io: Phase21SettlementExecuteIo,
  memory: Map<string, string>,
): Promise<{ confirmation?: Phase21SettlementConfirmationArtifact; attempts: number; errors: string[] }> {
  const errors: string[] = [];
  let lastConfirmation: Phase21SettlementConfirmationArtifact | undefined;
  for (let attempt = 1; attempt <= parsed.confirmationAttempts; attempt++) {
    try {
      lastConfirmation = await runPhase21SettlementConfirmCli(
        [
          "--broadcast-receipt",
          BROADCAST_RECEIPT_PATH,
          ...(parsed.rpcUrl ? ["--rpc-url", parsed.rpcUrl] : []),
          "--out",
          CONFIRMATION_PATH,
        ],
        buildMemoryIo(io, memory),
      );
      if (lastConfirmation.blockers.length === 0 || !isRetryableConfirmation(lastConfirmation)) {
        return { confirmation: lastConfirmation, attempts: attempt, errors };
      }
    } catch (error) {
      errors.push(`confirmation_attempt_${attempt}_failed:${messageFromError(error)}`);
    }
    if (attempt < parsed.confirmationAttempts) await io.sleep(parsed.confirmationDelayMs);
  }
  return { confirmation: lastConfirmation, attempts: parsed.confirmationAttempts, errors };
}

function isRetryableConfirmation(confirmation: Phase21SettlementConfirmationArtifact): boolean {
  return confirmation.blockers.every((blocker) => blocker === "settlement_registry_logs_missing");
}

function buildMemoryIo(io: Phase21SettlementExecuteIo, memory: Map<string, string>) {
  return {
    readText: (path: string) => readFromMemory(memory, path),
    writeText: (path: string, text: string) => writeToMemory(memory, path, text),
    exec: io.exec,
    stdout: () => undefined,
    stderr: () => undefined,
    env: io.env,
  };
}

function readFromMemory(memory: Map<string, string>, path: string): Promise<string> {
  const value = memory.get(path);
  if (value === undefined) throw new Error(`Missing in-memory artifact: ${path}`);
  return Promise.resolve(value);
}

function writeToMemory(memory: Map<string, string>, path: string, text: string): Promise<void> {
  memory.set(path, text);
  return Promise.resolve();
}

function buildReport(input: {
  parsed: ParsedArgs;
  settlementPackage: Phase21OnChainSettlementPackage;
  decision: Phase21SettlementValidatorDecision;
  status: Phase21SettlementExecuteReport["status"];
  broadcastReceipt?: Phase21SettlementBroadcastReceipt;
  confirmation?: Phase21SettlementConfirmationArtifact;
  persistence?: Phase21SettlementPersistReport;
  confirmationAttempts?: number;
  blockers?: readonly string[];
  warnings?: readonly string[];
}): Phase21SettlementExecuteReport {
  return finalizePhase21SettlementExecuteReport({
    schemaVersion: "phase21.settlement_execute_report.v1",
    authority: "non_canonical_settlement_operator_orchestration",
    canonicalAuthority: false,
    status: input.status,
    mode: input.parsed.mode,
    settlementPackageHash: input.settlementPackage.exports.settlementPackageHash,
    validatorDecision: input.decision,
    broadcastReceipt: input.broadcastReceipt,
    confirmation: input.confirmation,
    persistence: input.persistence,
    confirmationAttempts: input.confirmationAttempts ?? 0,
    blockers: [...new Set(input.blockers ?? [])].sort(),
    warnings: [
      "validator_decision_is_prebroadcast_not_chain_finality",
      "indexer_database_is_rebuildable_mirror_not_canonical_authority",
      ...(input.warnings ?? []),
    ],
  });
}

function finalizePhase21SettlementExecuteReport(
  report: Omit<Phase21SettlementExecuteReport, "reportHash">,
): Phase21SettlementExecuteReport {
  return {
    ...report,
    reportHash: computePhase21SettlementExecuteReportHash(report),
  };
}

export function computePhase21SettlementExecuteReportHash(
  report: Phase21SettlementExecuteReport | Omit<Phase21SettlementExecuteReport, "reportHash">,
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
  const parsed: Partial<ParsedArgs> = {
    pretty: false,
    planOnly: false,
    allowEmptyDiff: false,
    confirmationAttempts: 6,
    confirmationDelayMs: 5000,
  };
  for (let index = 0; index < args.length; index++) {
    const arg = args[index];
    if (arg === "--help" || arg === "-h") throw new CliUsageError(USAGE);
    if (arg === "--pretty") {
      parsed.pretty = true;
      continue;
    }
    if (arg === "--plan-only") {
      parsed.planOnly = true;
      continue;
    }
    if (arg === "--allow-empty-diff") {
      parsed.allowEmptyDiff = true;
      continue;
    }
    const value = args[index + 1];
    if (!value || value.startsWith("--")) throw new CliUsageError(`Missing value for ${arg}\n\n${USAGE}`);
    if (arg === "--package") parsed.packagePath = value;
    else if (arg === "--policy") parsed.policyPath = value;
    else if (arg === "--indexer-diff") parsed.indexerDiffPath = value;
    else if (arg === "--risk-policy-decision") parsed.riskPolicyDecisionPath = value;
    else if (arg === "--replay-operator-review") parsed.replayOperatorReviewPath = value;
    else if (arg === "--mode") parsed.mode = parseMode(value);
    else if (arg === "--rpc-url") parsed.rpcUrl = value;
    else if (arg === "--private-key") parsed.privateKey = value;
    else if (arg === "--from") parsed.from = value;
    else if (arg === "--database-url") parsed.databaseUrl = value;
    else if (arg === "--confirmation-attempts") parsed.confirmationAttempts = positiveInteger(value, "confirmation-attempts");
    else if (arg === "--confirmation-delay-ms") parsed.confirmationDelayMs = nonNegativeInteger(value, "confirmation-delay-ms");
    else if (arg === "--out") parsed.outputPath = value;
    else throw new CliUsageError(`Unknown argument: ${arg}\n\n${USAGE}`);
    index++;
  }
  if (!parsed.packagePath || !parsed.policyPath || !parsed.mode) throw new CliUsageError(USAGE);
  return parsed as ParsedArgs;
}

function parseMode(value: string): Phase21SettlementBroadcastMode {
  if (value === "dry-run" || value === "base-sepolia") return value;
  throw new CliUsageError(`Invalid mode: ${value}\n\n${USAGE}`);
}

function positiveInteger(value: string, label: string): number {
  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed) || parsed <= 0) throw new CliUsageError(`Invalid ${label}: ${value}\n\n${USAGE}`);
  return parsed;
}

function nonNegativeInteger(value: string, label: string): number {
  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed) || parsed < 0) throw new CliUsageError(`Invalid ${label}: ${value}\n\n${USAGE}`);
  return parsed;
}

async function readJsonFile<T>(io: Phase21SettlementExecuteIo, path: string, label: string): Promise<T> {
  try {
    return JSON.parse(await io.readText(path)) as T;
  } catch (error) {
    throw new Error(`Failed to read ${label} JSON from ${path}: ${messageFromError(error)}`);
  }
}

async function emitReport(
  io: Phase21SettlementExecuteIo,
  parsed: ParsedArgs,
  report: Phase21SettlementExecuteReport,
): Promise<void> {
  const json = `${JSON.stringify(report, null, parsed.pretty ? 2 : 0)}\n`;
  if (parsed.outputPath) await io.writeText(parsed.outputPath, json);
  else io.stdout(json);
}

function messageFromError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

class CliUsageError extends Error {}

const nodeIo: Phase21SettlementExecuteIo = {
  readText: (path) => readFile(path, "utf8"),
  writeText: (path, text) => writeFile(path, text, "utf8"),
  exec: async (command, args) => {
    const { stdout, stderr } = await execFileAsync(command, [...args], { encoding: "utf8" });
    return { stdout, stderr };
  },
  createPool: (databaseUrl) => new Pool({ connectionString: databaseUrl }),
  sleep: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
  stdout: (text) => process.stdout.write(text),
  stderr: (text) => process.stderr.write(text),
  env: process.env,
};

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  runPhase21SettlementExecuteCli(process.argv.slice(2)).then(
    (report) => {
      process.exitCode =
        report.status === "simulated" ||
        report.status === "submitted" ||
        report.status === "confirmed" ||
        report.status === "persisted"
          ? 0
          : 2;
    },
    (error) => {
      process.stderr.write(`${messageFromError(error)}\n`);
      process.exitCode = error instanceof CliUsageError ? 2 : 1;
    },
  );
}
