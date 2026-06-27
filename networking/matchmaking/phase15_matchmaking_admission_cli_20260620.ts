import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import {
  computePhase15MatchmakingAdmissionReportHash,
  evaluatePhase15MatchmakingAdmission,
  type Phase15MatchRequest,
  type Phase15MatchmakingAdmissionPolicy,
  type Phase15MatchmakingAdmissionReport,
  type Phase15RelayCandidate,
} from "./phase15_matchmaking_service_20260521";

export interface Phase15MatchmakingAdmissionCliIo {
  readText(path: string): Promise<string>;
  writeText(path: string, text: string): Promise<void>;
  stdout(text: string): void;
  stderr(text: string): void;
}

interface ParsedArgs {
  requestPath?: string;
  candidatesPath?: string;
  policyPath?: string;
  outPath?: string;
  pretty: boolean;
}

const USAGE =
  "Usage: npm run network:matchmaking-admission -- --request <request.json> --candidates <candidates.json> [--policy <policy.json>] [--out <report.json>] [--pretty]";

export async function runPhase15MatchmakingAdmissionCli(
  args: readonly string[],
  io: Phase15MatchmakingAdmissionCliIo = defaultIo(),
): Promise<Phase15MatchmakingAdmissionReport> {
  const parsed = parseArgs(args);
  const preReadBlockers = validateParsedArgs(parsed);
  if (preReadBlockers.length > 0) {
    const report = buildFailedReport(preReadBlockers);
    await emitReport(report, parsed, io);
    io.stderr(`Phase 15 matchmaking admission blocked: ${preReadBlockers.join(", ")}\n`);
    return report;
  }

  try {
    const request = parseRequestJson(await io.readText(parsed.requestPath!));
    const candidates = parseCandidatesJson(await io.readText(parsed.candidatesPath!));
    const policy = parsed.policyPath ? parsePolicyJson(await io.readText(parsed.policyPath)) : undefined;
    const report = evaluatePhase15MatchmakingAdmission(request, candidates, policy);
    await emitReport(report, parsed, io);
    if (report.status !== "matched") {
      io.stderr(`Phase 15 matchmaking admission blocked: ${report.blockers.join(", ")}\n`);
    }
    return report;
  } catch (error) {
    const report = buildFailedReport([`matchmaking_admission_cli_failed:${messageFromError(error)}`]);
    await emitReport(report, parsed, io);
    io.stderr(`Phase 15 matchmaking admission failed: ${messageFromError(error)}\n`);
    return report;
  }
}

function parseArgs(args: readonly string[]): ParsedArgs {
  const parsed: ParsedArgs = { pretty: false };
  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index];
    const value = args[index + 1];
    if (arg === "--pretty") parsed.pretty = true;
    else if (arg === "--request") {
      parsed.requestPath = requireValue(arg, value);
      index += 1;
    } else if (arg === "--candidates") {
      parsed.candidatesPath = requireValue(arg, value);
      index += 1;
    } else if (arg === "--policy") {
      parsed.policyPath = requireValue(arg, value);
      index += 1;
    } else if (arg === "--out") {
      parsed.outPath = requireValue(arg, value);
      index += 1;
    } else {
      throw new Error(`Unknown argument: ${arg}\n${USAGE}`);
    }
  }
  return parsed;
}

function validateParsedArgs(parsed: ParsedArgs): string[] {
  const blockers: string[] = [];
  if (!parsed.requestPath) blockers.push("matchmaking_request_path_missing");
  if (!parsed.candidatesPath) blockers.push("matchmaking_candidates_path_missing");
  return blockers;
}

function parseRequestJson(text: string): Phase15MatchRequest {
  const value = parseJsonObject(text, "matchmaking_request_json_invalid");
  if (!isRecord(value)) throw new Error("matchmaking_request_not_object");
  return value as unknown as Phase15MatchRequest;
}

function parseCandidatesJson(text: string): Phase15RelayCandidate[] {
  const value = parseJsonObject(text, "matchmaking_candidates_json_invalid");
  const candidates = Array.isArray(value) ? value : isRecord(value) && Array.isArray(value.candidates) ? value.candidates : undefined;
  if (!candidates) throw new Error("matchmaking_candidates_not_array");
  return candidates as Phase15RelayCandidate[];
}

function parsePolicyJson(text: string): Phase15MatchmakingAdmissionPolicy {
  const value = parseJsonObject(text, "matchmaking_policy_json_invalid");
  if (!isRecord(value)) throw new Error("matchmaking_policy_not_object");
  return value as unknown as Phase15MatchmakingAdmissionPolicy;
}

function parseJsonObject(text: string, errorCode: string): unknown {
  try {
    return JSON.parse(text) as unknown;
  } catch {
    throw new Error(errorCode);
  }
}

function buildFailedReport(blockers: readonly string[]): Phase15MatchmakingAdmissionReport {
  const reportWithoutHash: Omit<Phase15MatchmakingAdmissionReport, "reportHash"> = {
    schemaVersion: "phase15.matchmaking_admission_report.v1",
    authority: "non_canonical_matchmaking_admission_rehearsal",
    canonicalAuthority: false,
    settlementAuthority: false,
    productionRelayAuthority: false,
    status: "blocked",
    compatibleCandidateIds: [],
    rejectedCandidates: [],
    checks: [],
    blockers,
    warnings: [
      "matchmaking_admission_is_local_rehearsal_not_deployed_relay",
      "deployed_relay_matchmaking_required_for_production",
      "validator_replay_service_required_for_production",
    ],
  };
  return {
    ...reportWithoutHash,
    reportHash: computePhase15MatchmakingAdmissionReportHash(reportWithoutHash),
  };
}

async function emitReport(
  report: Phase15MatchmakingAdmissionReport,
  parsed: ParsedArgs,
  io: Phase15MatchmakingAdmissionCliIo,
): Promise<void> {
  const text = JSON.stringify(report, null, parsed.pretty ? 2 : 0);
  if (parsed.outPath) await io.writeText(parsed.outPath, `${text}\n`);
  else io.stdout(`${text}\n`);
}

function requireValue(arg: string, value: string | undefined): string {
  if (!value || value.startsWith("--")) throw new Error(`${arg} requires a value\n${USAGE}`);
  return value;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function messageFromError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function defaultIo(): Phase15MatchmakingAdmissionCliIo {
  return {
    readText: (path) => readFile(path, "utf8"),
    writeText: (path, text) => writeFile(path, text, "utf8"),
    stdout: (text) => process.stdout.write(text),
    stderr: (text) => process.stderr.write(text),
  };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  runPhase15MatchmakingAdmissionCli(process.argv.slice(2)).then((report) => {
    if (report.status !== "matched") process.exitCode = 1;
  });
}
