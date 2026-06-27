import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import {
  evaluatePhase21SettlementValidatorService,
  type Phase21SettlementValidatorDecision,
  type Phase21SettlementValidatorPolicy,
} from "./phase21_settlement_validator_service_20260531";
import type { Phase21SettlementIndexerDiff } from "../../indexer/settlement/phase21_settlement_event_indexer_20260531";
import type { Phase15ReplayOperatorReviewQueueReport } from "../../networking/anti-cheat/phase15_replay_operator_review_cli_20260608";
import type { Phase15RiskPolicyDecision } from "../../networking/anti-cheat/phase15_account_device_session_risk_policy_20260601";
import type { Phase21OnChainSettlementPackage } from "./phase21_on_chain_settlement_package_20260531";

export interface Phase21SettlementValidatorCliResult {
  decision: Phase21SettlementValidatorDecision;
  exitCode: 0 | 2;
  outputPath?: string;
}

export interface Phase21SettlementValidatorCliIo {
  readText(path: string): Promise<string>;
  writeText(path: string, text: string): Promise<void>;
  stdout(text: string): void;
  stderr(text: string): void;
}

interface ParsedArgs {
  packagePath: string;
  policyPath: string;
  indexerDiffPath?: string;
  riskPolicyDecisionPath?: string;
  replayOperatorReviewPath?: string;
  outputPath?: string;
  pretty: boolean;
}

const USAGE = [
  "Usage: npm run settlement:validate -- --package <package.json> --policy <policy.json> [--indexer-diff <diff.json>] [--risk-policy-decision <risk.json>] [--replay-operator-review <review.json>] [--out <decision.json>] [--pretty]",
  "",
  "Exit codes:",
  "  0 approved_for_broadcast",
  "  2 quarantine_for_review or rejected",
].join("\n");

export async function runPhase21SettlementValidatorCli(
  args: readonly string[],
  io: Phase21SettlementValidatorCliIo = nodeIo,
): Promise<Phase21SettlementValidatorCliResult> {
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
  const json = `${JSON.stringify(decision, null, parsed.pretty ? 2 : 0)}\n`;
  if (parsed.outputPath) await io.writeText(parsed.outputPath, json);
  else io.stdout(json);
  if (!decision.broadcastAllowed) {
    io.stderr(`Phase 21 settlement validation ${decision.status}: ${decision.blockers.join(", ") || decision.riskFlags.join(", ")}\n`);
  }
  return {
    decision,
    exitCode: decision.broadcastAllowed ? 0 : 2,
    outputPath: parsed.outputPath,
  };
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
    if (arg === "--package") parsed.packagePath = value;
    else if (arg === "--policy") parsed.policyPath = value;
    else if (arg === "--indexer-diff") parsed.indexerDiffPath = value;
    else if (arg === "--risk-policy-decision") parsed.riskPolicyDecisionPath = value;
    else if (arg === "--replay-operator-review") parsed.replayOperatorReviewPath = value;
    else if (arg === "--out") parsed.outputPath = value;
    else throw new CliUsageError(`Unknown argument: ${arg}\n\n${USAGE}`);
    index++;
  }
  if (!parsed.packagePath || !parsed.policyPath) throw new CliUsageError(USAGE);
  return parsed as ParsedArgs;
}

async function readJsonFile<T>(io: Phase21SettlementValidatorCliIo, path: string, label: string): Promise<T> {
  try {
    return JSON.parse(await io.readText(path)) as T;
  } catch (error) {
    throw new Error(`Failed to read ${label} JSON from ${path}: ${error instanceof Error ? error.message : String(error)}`);
  }
}

class CliUsageError extends Error {}

const nodeIo: Phase21SettlementValidatorCliIo = {
  readText: (path) => readFile(path, "utf8"),
  writeText: (path, text) => writeFile(path, text, "utf8"),
  stdout: (text) => process.stdout.write(text),
  stderr: (text) => process.stderr.write(text),
};

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  runPhase21SettlementValidatorCli(process.argv.slice(2)).then(
    (result) => {
      process.exitCode = result.exitCode;
    },
    (error) => {
      process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
      process.exitCode = error instanceof CliUsageError ? 2 : 1;
    },
  );
}
