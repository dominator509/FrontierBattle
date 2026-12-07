import { createHash } from "node:crypto";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { spawn } from "node:child_process";
import { pathToFileURL } from "node:url";
import { godotExitCode } from "./godot_command";

export interface Phase21GodotRuntimeSnapshot {
  schema_version: "phase21.godot_runtime_snapshot.v1";
  authority: "PHASE21_GODOT_RUNTIME_SNAPSHOT_NOT_CANONICAL";
  canonical_authority: false;
  settlement_authority: false;
  status: "passed" | "failed";
  flow_hash: string;
  origin_pipeline_hash: string;
  handoff_matrix_hash: string;
  species_resolution_count: number;
  starting_area_count: number;
  act_i_progression_preview_count: number;
  parallax_destination_preview_count: number;
  origin_encounter_chain_count: number;
  origin_pipeline_all_ok: boolean;
  handoff_matrix_all_ok: boolean;
  checks: string[];
  blockers: string[];
  warnings: string[];
}

export interface Phase21GodotRuntimeSnapshotCliReport {
  schemaVersion: "phase21.godot_runtime_snapshot_cli.v1";
  authority: "non_canonical_godot_runtime_snapshot_evidence";
  canonicalAuthority: false;
  settlementAuthority: false;
  status: "passed" | "blocked" | "failed";
  projectPath: string;
  godotExecutable: string;
  snapshotScript: "res://tests/Phase21RuntimeSnapshotRunner.gd";
  snapshots: Phase21GodotRuntimeSnapshot[];
  checks: string[];
  blockers: string[];
  warnings: string[];
  reportHash: string;
}

export interface Phase21GodotRuntimeSnapshotCliIo {
  runCommand(command: string, args: readonly string[], cwd: string, env?: Record<string, string>): Promise<Phase21CommandResult>;
  readText(path: string): Promise<string>;
  writeText(path: string, text: string): Promise<void>;
  makeTempDir(prefix: string): Promise<string>;
  removeDir(path: string): Promise<void>;
  stdout(text: string): void;
  stderr(text: string): void;
  env: Record<string, string | undefined>;
}

export interface Phase21CommandResult {
  exitCode: number;
  stdout: string;
  stderr: string;
}

interface ParsedArgs {
  projectPath: string;
  godotExecutable: string;
  outputPath?: string;
  pretty: boolean;
}

const DEFAULT_PROJECT_PATH = "apps/godot-client/project";
const SNAPSHOT_SCRIPT = "res://tests/Phase21RuntimeSnapshotRunner.gd" as const;
const PHASE21_RUNTIME_SNAPSHOT_DRIFT_BLOCKERS = [
  "godot_runtime_snapshot_drift:flow_hash",
  "godot_runtime_snapshot_drift:origin_pipeline_hash",
  "godot_runtime_snapshot_drift:handoff_matrix_hash",
] as const;
const PHASE21_RUNTIME_SNAPSHOT_STABLE_CHECKS = [
  "godot_runtime_snapshot_stable:flow_hash",
  "godot_runtime_snapshot_stable:origin_pipeline_hash",
  "godot_runtime_snapshot_stable:handoff_matrix_hash",
] as const;
const USAGE = [
  "Usage: npm run release:godot-runtime-snapshot -- [--project-path <path>] [--godot <path-or-command>] [--out <report.json>] [--pretty]",
  "",
  "Runs the Phase 21 integrated Godot runtime snapshot twice and verifies deterministic non-canonical hashes.",
].join("\n");

export function computePhase21GodotRuntimeSnapshotCliReportHash(
  report: Phase21GodotRuntimeSnapshotCliReport | Omit<Phase21GodotRuntimeSnapshotCliReport, "reportHash">,
): string {
  const payload = { ...report } as Record<string, unknown>;
  delete payload.reportHash;
  return hashJsonRecord(payload);
}

export async function runPhase21GodotRuntimeSnapshotCli(
  args: readonly string[],
  io: Phase21GodotRuntimeSnapshotCliIo = nodeIo,
): Promise<Phase21GodotRuntimeSnapshotCliReport> {
  const parsed = parseArgs(args, io.env);
  const report = await buildPhase21GodotRuntimeSnapshotCliReport(parsed, io);
  const json = `${JSON.stringify(report, null, parsed.pretty ? 2 : 0)}\n`;
  if (parsed.outputPath) await io.writeText(parsed.outputPath, json);
  else io.stdout(json);
  if (report.status !== "passed") {
    io.stderr(`Phase 21 Godot runtime snapshot ${report.status}: ${report.blockers.join(", ")}\n`);
  }
  return report;
}

export async function buildPhase21GodotRuntimeSnapshotCliReport(
  input: Pick<ParsedArgs, "projectPath" | "godotExecutable">,
  io: Pick<Phase21GodotRuntimeSnapshotCliIo, "runCommand" | "readText" | "makeTempDir" | "removeDir">,
): Promise<Phase21GodotRuntimeSnapshotCliReport> {
  const checks: string[] = [];
  const blockers: string[] = [];
  const warnings = [
    "godot_runtime_snapshot_is_local_headless_evidence_not_device_store_or_platform_approval",
    "signed_platform_exports_and_external_approvals_remain_external",
  ];
  const projectPath = normalizePath(resolve(input.projectPath));
  if (!input.godotExecutable.trim()) blockers.push("godot_executable_missing");
  if (!input.projectPath.trim()) blockers.push("project_path_missing");
  if (blockers.length > 0) return baseReport(input, "blocked", [], checks, blockers, warnings);

  const tempDir = await io.makeTempDir(join(tmpdir(), "frontier-phase21-runtime-snapshot-"));
  try {
    const snapshots: Phase21GodotRuntimeSnapshot[] = [];
    for (const runId of ["first", "second"]) {
      const snapshotPath = join(tempDir, `${runId}.json`);
      const command = await io.runCommand(
        input.godotExecutable,
        ["--headless", "--path", projectPath, "--script", SNAPSHOT_SCRIPT],
        projectPath,
        { PHASE21_RUNTIME_SNAPSHOT_OUT: snapshotPath },
      );
      const exitCode = godotExitCode(command);
      if (exitCode !== 0) {
        blockers.push(`godot_runtime_snapshot_${runId}_failed:${exitCode}`);
        if (command.stderr.trim()) blockers.push(`godot_runtime_snapshot_${runId}_stderr:${command.stderr.trim().slice(0, 200)}`);
        continue;
      }
      const snapshot = JSON.parse(await io.readText(snapshotPath)) as Phase21GodotRuntimeSnapshot;
      snapshots.push(snapshot);
      checks.push(`godot_runtime_snapshot_${runId}_executed`);
      validateSnapshot(snapshot, runId, blockers, checks);
    }
    validateDeterminism(snapshots, blockers, checks);
    return baseReport(input, blockers.length === 0 ? "passed" : "failed", snapshots, checks, [...new Set(blockers)].sort(), warnings);
  } catch (error) {
    return baseReport(input, "failed", [], checks, [`godot_runtime_snapshot_failed:${messageFromError(error)}`], warnings);
  } finally {
    await io.removeDir(tempDir);
  }
}

function validateSnapshot(
  snapshot: Phase21GodotRuntimeSnapshot,
  runId: string,
  blockers: string[],
  checks: string[],
): void {
  if (snapshot.schema_version !== "phase21.godot_runtime_snapshot.v1") blockers.push(`snapshot_schema_invalid:${runId}`);
  if (snapshot.authority !== "PHASE21_GODOT_RUNTIME_SNAPSHOT_NOT_CANONICAL") blockers.push(`snapshot_authority_invalid:${runId}`);
  if (snapshot.canonical_authority !== false) blockers.push(`snapshot_claims_canonical_authority:${runId}`);
  if (snapshot.settlement_authority !== false) blockers.push(`snapshot_claims_settlement_authority:${runId}`);
  if (snapshot.status !== "passed") blockers.push(`snapshot_not_passed:${runId}:${snapshot.status}`);
  if (snapshot.blockers.length > 0) blockers.push(`snapshot_has_blockers:${runId}`);
  if (!isSha256(snapshot.flow_hash)) blockers.push(`flow_hash_invalid:${runId}`);
  if (!isSha256(snapshot.origin_pipeline_hash)) blockers.push(`origin_pipeline_hash_invalid:${runId}`);
  if (!isSha256(snapshot.handoff_matrix_hash)) blockers.push(`handoff_matrix_hash_invalid:${runId}`);
  if (snapshot.species_resolution_count < 17) blockers.push(`species_resolution_count_incomplete:${runId}`);
  if (snapshot.starting_area_count < 17) blockers.push(`starting_area_count_incomplete:${runId}`);
  if (snapshot.act_i_progression_preview_count < 16) blockers.push(`act_i_progression_preview_count_incomplete:${runId}`);
  if (snapshot.parallax_destination_preview_count < 16) blockers.push(`parallax_destination_preview_count_incomplete:${runId}`);
  if (snapshot.origin_encounter_chain_count < 16) blockers.push(`origin_encounter_chain_count_incomplete:${runId}`);
  if (snapshot.origin_pipeline_all_ok !== true) blockers.push(`origin_pipeline_not_ok:${runId}`);
  if (snapshot.handoff_matrix_all_ok !== true) blockers.push(`handoff_matrix_not_ok:${runId}`);
  if (!blockers.some((blocker) => blocker.endsWith(`:${runId}`))) checks.push(`godot_runtime_snapshot_${runId}_validated`);
}

function validateDeterminism(
  snapshots: Phase21GodotRuntimeSnapshot[],
  blockers: string[],
  checks: string[],
): void {
  if (snapshots.length !== 2) {
    blockers.push("godot_runtime_snapshot_pair_incomplete");
    return;
  }
  const [first, second] = snapshots;
  for (const [index, key] of (["flow_hash", "origin_pipeline_hash", "handoff_matrix_hash"] as const).entries()) {
    if (first[key] !== second[key]) blockers.push(PHASE21_RUNTIME_SNAPSHOT_DRIFT_BLOCKERS[index]);
    else checks.push(PHASE21_RUNTIME_SNAPSHOT_STABLE_CHECKS[index]);
  }
}

function baseReport(
  input: Pick<ParsedArgs, "projectPath" | "godotExecutable">,
  status: Phase21GodotRuntimeSnapshotCliReport["status"],
  snapshots: Phase21GodotRuntimeSnapshot[],
  checks: string[],
  blockers: string[],
  warnings: string[],
): Phase21GodotRuntimeSnapshotCliReport {
  const report: Omit<Phase21GodotRuntimeSnapshotCliReport, "reportHash"> = {
    schemaVersion: "phase21.godot_runtime_snapshot_cli.v1",
    authority: "non_canonical_godot_runtime_snapshot_evidence",
    canonicalAuthority: false,
    settlementAuthority: false,
    status,
    projectPath: normalizePath(resolve(input.projectPath)),
    godotExecutable: input.godotExecutable,
    snapshotScript: SNAPSHOT_SCRIPT,
    snapshots,
    checks,
    blockers,
    warnings,
  };
  return {
    ...report,
    reportHash: computePhase21GodotRuntimeSnapshotCliReportHash(report),
  };
}

function parseArgs(args: readonly string[], env: Record<string, string | undefined>): ParsedArgs {
  const parsed: ParsedArgs = {
    projectPath: DEFAULT_PROJECT_PATH,
    godotExecutable: env.GODOT_BIN ?? "godot",
    pretty: false,
  };
  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index];
    if (arg === "--help" || arg === "-h") throw new CliUsageError(USAGE);
    if (arg === "--pretty") {
      parsed.pretty = true;
      continue;
    }
    const value = args[index + 1];
    if (!value || value.startsWith("--")) throw new CliUsageError(`Missing value for ${arg}\n\n${USAGE}`);
    if (arg === "--project-path") parsed.projectPath = value;
    else if (arg === "--godot") parsed.godotExecutable = value;
    else if (arg === "--out") parsed.outputPath = value;
    else throw new CliUsageError(`Unknown argument: ${arg}\n\n${USAGE}`);
    index += 1;
  }
  return parsed;
}

function isSha256(value: string): boolean {
  return /^sha256:[0-9a-f]{64}$/.test(value);
}

function normalizePath(path: string): string {
  return path.replace(/\\/g, "/");
}

function messageFromError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function hashJsonRecord(value: unknown): string {
  return `sha256:${createHash("sha256").update(JSON.stringify(canonicalizeJson(value))).digest("hex")}`;
}

function canonicalizeJson(value: unknown): unknown {
  if (Array.isArray(value)) return value.map((entry) => canonicalizeJson(entry));
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>)
        .sort(([left], [right]) => left.localeCompare(right))
        .map(([key, entry]) => [key, canonicalizeJson(entry)]),
    );
  }
  return value;
}

class CliUsageError extends Error {}

const nodeIo: Phase21GodotRuntimeSnapshotCliIo = {
  runCommand: (command, args, cwd, env) =>
    new Promise((resolvePromise) => {
      const child = spawn(command, args, { cwd, shell: false, env: { ...process.env, ...env } });
      const stdout: Buffer[] = [];
      const stderr: Buffer[] = [];
      child.stdout.on("data", (chunk: Buffer) => stdout.push(chunk));
      child.stderr.on("data", (chunk: Buffer) => stderr.push(chunk));
      child.on("close", (exitCode) =>
        resolvePromise({
          exitCode: exitCode ?? 1,
          stdout: Buffer.concat(stdout).toString("utf8"),
          stderr: Buffer.concat(stderr).toString("utf8"),
        }),
      );
      child.on("error", (error) =>
        resolvePromise({
          exitCode: 1,
          stdout: "",
          stderr: error.message,
        }),
      );
    }),
  readText: (path) => readFile(path, "utf8"),
  writeText: (path, text) => writeFile(path, text, "utf8"),
  makeTempDir: (prefix) => mkdtemp(prefix),
  removeDir: (path) => rm(path, { recursive: true, force: true }),
  stdout: (text) => process.stdout.write(text),
  stderr: (text) => process.stderr.write(text),
  env: process.env,
};

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  runPhase21GodotRuntimeSnapshotCli(process.argv.slice(2)).then(
    (report) => {
      process.exitCode = report.status === "passed" ? 0 : 2;
    },
    (error) => {
      process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
      process.exitCode = error instanceof CliUsageError ? 64 : 1;
    },
  );
}
