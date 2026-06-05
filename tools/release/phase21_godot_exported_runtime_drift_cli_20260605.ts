import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import {
  buildPhase21GodotExportedRuntimeDriftReport,
  type Phase21GodotExportedRuntimeDriftReport,
} from "./phase21_godot_export_execution_cli_20260531";

interface ParsedArgs {
  projectPath: string;
  outputPath?: string;
  pretty: boolean;
}

export interface Phase21GodotExportedRuntimeDriftCliIo {
  readBinary(path: string): Promise<Buffer>;
  writeText(path: string, text: string): Promise<void>;
  stdout(text: string): void;
  stderr(text: string): void;
}

const DEFAULT_PROJECT_PATH = "apps/godot-client/project";
const USAGE = [
  "Usage: npm run release:godot-exported-runtime-drift -- [--project-path <path>] [--out <report.json>] [--pretty]",
  "",
  "Verifies that Web-packaged exported Godot runtime helpers still match their engine source logic.",
].join("\n");

export async function runPhase21GodotExportedRuntimeDriftCli(
  args: readonly string[],
  io: Phase21GodotExportedRuntimeDriftCliIo = nodeIo,
): Promise<Phase21GodotExportedRuntimeDriftReport> {
  const parsed = parseArgs(args);
  const report = await buildPhase21GodotExportedRuntimeDriftReport(
    { projectPath: parsed.projectPath },
    { readBinary: io.readBinary },
  );
  const json = `${JSON.stringify(report, null, parsed.pretty ? 2 : 0)}\n`;
  if (parsed.outputPath) await io.writeText(parsed.outputPath, json);
  else io.stdout(json);
  if (report.status !== "passed") {
    io.stderr(`Phase 21 Godot exported-runtime drift ${report.status}: ${report.blockers.join(", ")}\n`);
  }
  return report;
}

function parseArgs(args: readonly string[]): ParsedArgs {
  const parsed: ParsedArgs = {
    projectPath: DEFAULT_PROJECT_PATH,
    pretty: false,
  };
  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index];
    if (arg === "--project-path") parsed.projectPath = requireValue(args, ++index, arg);
    else if (arg === "--out") parsed.outputPath = requireValue(args, ++index, arg);
    else if (arg === "--pretty") parsed.pretty = true;
    else if (arg === "--help" || arg === "-h") throw new CliUsageError(USAGE);
    else throw new CliUsageError(`Unknown argument: ${arg}\n${USAGE}`);
  }
  return parsed;
}

function requireValue(args: readonly string[], index: number, flag: string): string {
  const value = args[index];
  if (!value || value.startsWith("--")) throw new CliUsageError(`Missing value for ${flag}\n${USAGE}`);
  return value;
}

class CliUsageError extends Error {}

const nodeIo: Phase21GodotExportedRuntimeDriftCliIo = {
  readBinary: (path) => readFile(path),
  writeText: (path, text) => writeFile(path, text, "utf8"),
  stdout: (text) => process.stdout.write(text),
  stderr: (text) => process.stderr.write(text),
};

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  runPhase21GodotExportedRuntimeDriftCli(process.argv.slice(2)).then(
    (report) => {
      process.exitCode = report.status === "passed" ? 0 : 2;
    },
    (error) => {
      process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
      process.exitCode = error instanceof CliUsageError ? 64 : 1;
    },
  );
}
