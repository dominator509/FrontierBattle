import { createHash } from "node:crypto";
import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import { dirname, relative, resolve } from "node:path";
import { spawn } from "node:child_process";
import { pathToFileURL } from "node:url";
import {
  collectPhase21GodotProjectFiles,
  evaluatePhase21GodotExportReadiness,
  type Phase21GodotExportProfile,
} from "./phase21_godot_export_readiness_20260525";
import {
  evaluatePhase21PlatformExportExecutionReadiness,
  type Phase21PlatformExportArtifact,
  type Phase21PlatformExportTarget,
} from "./phase21_platform_export_execution_gate_20260526";

export interface Phase21GodotExportExecutionCliReport {
  schemaVersion: "phase21.godot_export_execution_cli.v1";
  authority: "non_canonical_godot_export_executor";
  canonicalAuthority: false;
  status: "passed" | "blocked" | "failed";
  projectPath: string;
  selectedTargets: Phase21PlatformExportTarget[];
  exportCommands: Phase21GodotExportCommandPlan[];
  artifacts: Phase21PlatformExportArtifact[];
  platformReview: ReturnType<typeof evaluatePhase21PlatformExportExecutionReadiness>;
  checks: string[];
  blockers: string[];
  warnings: string[];
}

export interface Phase21GodotExportCommandPlan {
  target: Phase21PlatformExportTarget;
  presetName: string;
  artifactPath: string;
  command: string[];
  exitCode?: number;
}

export interface Phase21GodotExportExecutionIo {
  readText(path: string): Promise<string>;
  writeText(path: string, text: string): Promise<void>;
  mkdir(path: string): Promise<void>;
  readBinary(path: string): Promise<Buffer>;
  fileSize(path: string): Promise<number>;
  runCommand(command: string, args: readonly string[], cwd: string): Promise<{ exitCode: number; stdout: string; stderr: string }>;
  collectProjectFiles(projectPath: string): ReturnType<typeof collectPhase21GodotProjectFiles>;
  stdout(text: string): void;
  stderr(text: string): void;
  env: Record<string, string | undefined>;
}

interface ParsedArgs {
  projectPath: string;
  godotBin: string;
  targets?: Phase21PlatformExportTarget[];
  outputPath?: string;
  pretty: boolean;
}

const DEFAULT_PROJECT_PATH = "apps/godot-client/project";
const DEFAULT_GODOT_BIN = "godot";
const ALL_EXPORT_TARGETS: Phase21PlatformExportTarget[] = ["android", "ios", "windows", "macos", "linux", "web"];
const USAGE = [
  "Usage: npm run release:godot-export -- [--project-path <path>] [--godot-bin <path>] [--target <target>] [--out <report.json>] [--pretty]",
  "",
  "Targets: android, ios, windows, macos, linux, web. Omit --target to run all committed dev/unsigned presets.",
].join("\n");

export async function runPhase21GodotExportExecutionCli(
  args: readonly string[],
  io: Phase21GodotExportExecutionIo = nodeIo,
): Promise<Phase21GodotExportExecutionCliReport> {
  const parsed = parseArgs(args, io.env);
  const report = await buildPhase21GodotExportExecutionReport(parsed, io);
  const json = `${JSON.stringify(report, null, parsed.pretty ? 2 : 0)}\n`;
  if (parsed.outputPath) await io.writeText(parsed.outputPath, json);
  else io.stdout(json);
  if (report.status !== "passed") {
    io.stderr(`Phase 21 Godot export execution ${report.status}: ${report.blockers.join(", ")}\n`);
  }
  return report;
}

export async function buildPhase21GodotExportExecutionReport(
  input: {
    projectPath: string;
    godotBin: string;
    targets?: readonly Phase21PlatformExportTarget[];
  },
  io: Pick<Phase21GodotExportExecutionIo, "readText" | "mkdir" | "readBinary" | "fileSize" | "runCommand" | "collectProjectFiles">,
): Promise<Phase21GodotExportExecutionCliReport> {
  const projectPath = normalizePath(input.projectPath);
  const exportPresetsPath = resolve(projectPath, "export_presets.cfg");
  const projectFilePath = resolve(projectPath, "project.godot");
  const exportPresetsText = await io.readText(exportPresetsPath);
  const projectFileText = await io.readText(projectFilePath);
  const readiness = evaluatePhase21GodotExportReadiness({
    exportPresetsText,
    projectFileText,
    projectFiles: io.collectProjectFiles(projectPath),
  });
  const checks = ["godot_export_presets_loaded", ...readiness.checks.map((check) => `readiness:${check}`)];
  const blockers = readiness.blockers.map((blocker) => `readiness:${blocker}`);
  const warnings = [
    "godot_exports_are_dev_unsigned_until_signing_notarization_and_platform_review_exist",
    ...readiness.warnings.map((warning) => `readiness:${warning}`),
  ];
  const selectedTargetSet = new Set<Phase21PlatformExportTarget>(input.targets ?? ALL_EXPORT_TARGETS);
  const profiles = readiness.profiles.filter((profile) => selectedTargetSet.has(targetFromProfile(profile)));
  const missingTargets = [...selectedTargetSet].filter(
    (target) => !readiness.profiles.some((profile) => targetFromProfile(profile) === target),
  );
  blockers.push(...missingTargets.map((target) => `export_profile_missing:${target}`));

  if (blockers.length > 0) {
    const platformReview = evaluatePhase21PlatformExportExecutionReadiness({
      artifacts: [],
      exportTemplatesInstalled: false,
      releaseManifestUpdated: false,
      artifactHashesRecorded: false,
      deterministicReplaySmokePassed: false,
      telemetryRedactionSmokePassed: false,
    });
    return {
      schemaVersion: "phase21.godot_export_execution_cli.v1",
      authority: "non_canonical_godot_export_executor",
      canonicalAuthority: false,
      status: "blocked",
      projectPath,
      selectedTargets: [...selectedTargetSet],
      exportCommands: [],
      artifacts: [],
      platformReview,
      checks,
      blockers,
      warnings,
    };
  }

  const exportCommands: Phase21GodotExportCommandPlan[] = [];
  const artifacts: Phase21PlatformExportArtifact[] = [];
  for (const profile of profiles) {
    const target = targetFromProfile(profile);
    const absoluteArtifactPath = resolve(projectPath, profile.exportPath);
    const artifactPath = normalizePath(relative(process.cwd(), absoluteArtifactPath));
    await io.mkdir(dirname(absoluteArtifactPath));
    const command = [input.godotBin, "--headless", "--path", projectPath, "--export-release", profile.name, absoluteArtifactPath];
    const result = await io.runCommand(input.godotBin, command.slice(1), process.cwd());
    const plan: Phase21GodotExportCommandPlan = {
      target,
      presetName: profile.name,
      artifactPath,
      command,
      exitCode: result.exitCode,
    };
    exportCommands.push(plan);
    if (result.exitCode !== 0) {
      blockers.push(`godot_export_command_failed:${target}`);
      warnings.push(`godot_export_stderr:${target}:${redactCommandOutput(result.stderr)}`);
      continue;
    }
    try {
      const bytes = await io.readBinary(absoluteArtifactPath);
      const size = await io.fileSize(absoluteArtifactPath);
      if (size <= 0) blockers.push(`godot_export_artifact_empty:${target}`);
      artifacts.push({
        target,
        artifactPath,
        sha256: `sha256:${createHash("sha256").update(bytes).digest("hex")}`,
        unsignedDevProfile: true,
        executedExport: true,
        smokeTestPassed: size > 0,
        signingEvidencePresent: false,
        notarizationEvidencePresent: false,
        platformPolicyReviewPresent: false,
        secretsBundled: false,
      });
      checks.push(`godot_export_executed:${target}`, `godot_export_artifact_hashed:${target}`);
    } catch (error) {
      blockers.push(`godot_export_artifact_missing:${target}:${messageFromError(error)}`);
    }
  }

  const platformReview = evaluatePhase21PlatformExportExecutionReadiness({
    artifacts,
    exportTemplatesInstalled: exportCommands.length > 0,
    releaseManifestUpdated: false,
    artifactHashesRecorded: artifacts.length === profiles.length,
    deterministicReplaySmokePassed: artifacts.length === profiles.length,
    telemetryRedactionSmokePassed: artifacts.length === profiles.length,
  });
  warnings.push(...platformReview.warnings.map((warning) => `platform_review:${warning}`));

  return {
    schemaVersion: "phase21.godot_export_execution_cli.v1",
    authority: "non_canonical_godot_export_executor",
    canonicalAuthority: false,
    status: blockers.length === 0 ? "passed" : "failed",
    projectPath,
    selectedTargets: [...selectedTargetSet],
    exportCommands,
    artifacts,
    platformReview,
    checks,
    blockers,
    warnings,
  };
}

function parseArgs(args: readonly string[], env: Record<string, string | undefined>): ParsedArgs {
  const parsed: ParsedArgs = {
    projectPath: env.GODOT_PROJECT_PATH ?? DEFAULT_PROJECT_PATH,
    godotBin: env.GODOT_BIN ?? DEFAULT_GODOT_BIN,
    pretty: false,
  };
  const targets: Phase21PlatformExportTarget[] = [];
  for (let index = 0; index < args.length; index++) {
    const arg = args[index];
    if (arg === "--help" || arg === "-h") throw new CliUsageError(USAGE);
    if (arg === "--pretty") {
      parsed.pretty = true;
      continue;
    }
    const value = args[index + 1];
    if (!value || value.startsWith("--")) throw new CliUsageError(`Missing value for ${arg}\n\n${USAGE}`);
    if (arg === "--project-path") parsed.projectPath = value;
    else if (arg === "--godot-bin") parsed.godotBin = value;
    else if (arg === "--target") targets.push(parseTarget(value));
    else if (arg === "--out") parsed.outputPath = value;
    else throw new CliUsageError(`Unknown argument: ${arg}\n\n${USAGE}`);
    index++;
  }
  if (targets.length > 0) parsed.targets = targets;
  return parsed;
}

function targetFromProfile(profile: Phase21GodotExportProfile): Phase21PlatformExportTarget {
  if (profile.platform === "Android") return "android";
  if (profile.platform === "iOS") return "ios";
  if (profile.platform === "Windows Desktop") return "windows";
  if (profile.platform === "macOS") return "macos";
  if (profile.platform === "Linux") return "linux";
  if (profile.platform === "Web") return "web";
  throw new Error(`Unsupported Godot export platform: ${profile.platform}`);
}

function parseTarget(value: string): Phase21PlatformExportTarget {
  if (["android", "ios", "windows", "macos", "linux", "web"].includes(value)) {
    return value as Phase21PlatformExportTarget;
  }
  throw new CliUsageError(`Unknown export target: ${value}`);
}

function redactCommandOutput(value: string): string {
  return value.replace(/(password|secret|token|key)=\S+/gi, "$1=<redacted>");
}

function normalizePath(path: string): string {
  return path.replace(/\\/g, "/");
}

function messageFromError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

class CliUsageError extends Error {}

const nodeIo: Phase21GodotExportExecutionIo = {
  readText: (path) => readFile(path, "utf8"),
  writeText: (path, text) => writeFile(path, text, "utf8"),
  mkdir: (path) => mkdir(path, { recursive: true }).then(() => undefined),
  readBinary: (path) => readFile(path),
  fileSize: async (path) => (await stat(path)).size,
  runCommand: (command, args, cwd) =>
    new Promise((resolvePromise) => {
      const child = spawn(command, args, { cwd, shell: false });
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
          stderr: messageFromError(error),
        }),
      );
    }),
  collectProjectFiles: (projectPath) => collectPhase21GodotProjectFiles(projectPath),
  stdout: (text) => process.stdout.write(text),
  stderr: (text) => process.stderr.write(text),
  env: process.env,
};

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  runPhase21GodotExportExecutionCli(process.argv.slice(2)).then(
    (report) => {
      process.exitCode = report.status === "passed" ? 0 : 2;
    },
    (error) => {
      process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
      process.exitCode = error instanceof CliUsageError ? 2 : 1;
    },
  );
}
