import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import {
  startStaticGodotWebServer,
  type Phase21GodotWebSmokeServer,
} from "./phase21_godot_web_export_smoke_cli_20260605";
import type { Phase21GodotExportExecutionCliReport } from "./phase21_godot_export_execution_cli_20260531";

export interface Phase21GodotWebBrowserSmokeReport {
  schemaVersion: "phase21.godot_web_browser_smoke.v1";
  authority: "non_canonical_godot_web_browser_smoke";
  canonicalAuthority: false;
  status: "passed" | "blocked" | "failed";
  exportReportPath?: string;
  webRoot?: string;
  browserExecutablePath?: string;
  localServer?: {
    url: string;
    crossOriginOpenerPolicy: "same-origin";
    crossOriginEmbedderPolicy: "require-corp";
  };
  page?: Phase21GodotWebBrowserPageSmoke;
  checks: string[];
  blockers: string[];
  warnings: string[];
  reportHash: string;
}

export interface Phase21GodotWebBrowserPageSmoke {
  url: string;
  statusCode: number;
  title: string;
  readyState: string;
  scriptCount: number;
  canvasCount: number;
  bodyTextLength: number;
  consoleErrors: string[];
  pageErrors: string[];
}

export interface Phase21GodotWebBrowserSmokeIo {
  readText(path: string): Promise<string>;
  writeText(path: string, text: string): Promise<void>;
  startServer(root: string, host: string, port: number): Promise<Phase21GodotWebSmokeServer>;
  runBrowserSmoke(input: Phase21GodotWebBrowserSmokeRunInput): Promise<Phase21GodotWebBrowserPageSmoke>;
  stdout(text: string): void;
  stderr(text: string): void;
  env: Record<string, string | undefined>;
}

export interface Phase21GodotWebBrowserSmokeRunInput {
  url: string;
  browserExecutablePath: string;
  timeoutMs: number;
}

interface ParsedArgs {
  exportReportPath?: string;
  browserExecutablePath?: string;
  host: string;
  port: number;
  timeoutMs: number;
  outputPath?: string;
  pretty: boolean;
}

const USAGE = [
  "Usage: npm run release:godot-web-browser-smoke -- --export-report <godot-export.json> --browser-executable <path-to-chrome-or-edge> [--host 127.0.0.1] [--port 0] [--timeout-ms 30000] [--out <report.json>] [--pretty]",
  "",
  "Environment fallbacks: GODOT_EXPORT_REPORT_JSON, GODOT_WEB_BROWSER_EXECUTABLE.",
  "This is local browser execution evidence only; it is not device, store, or platform approval.",
].join("\n");

export async function runPhase21GodotWebBrowserSmokeCli(
  args: readonly string[],
  io: Phase21GodotWebBrowserSmokeIo = nodeIo,
): Promise<Phase21GodotWebBrowserSmokeReport> {
  const parsed = parseArgs(args, io.env);
  const report = await buildPhase21GodotWebBrowserSmokeReport(parsed, io);
  const json = `${JSON.stringify(report, null, parsed.pretty ? 2 : 0)}\n`;
  if (parsed.outputPath) await io.writeText(parsed.outputPath, json);
  else io.stdout(json);
  if (report.status !== "passed") {
    io.stderr(`Phase 21 Godot Web browser smoke ${report.status}: ${report.blockers.join(", ")}\n`);
  }
  return report;
}

export async function buildPhase21GodotWebBrowserSmokeReport(
  input: {
    exportReportPath?: string;
    browserExecutablePath?: string;
    host?: string;
    port?: number;
    timeoutMs?: number;
  },
  io: Pick<Phase21GodotWebBrowserSmokeIo, "readText" | "startServer" | "runBrowserSmoke">,
): Promise<Phase21GodotWebBrowserSmokeReport> {
  const checks: string[] = [];
  const blockers: string[] = [];
  const warnings = [
    "godot_web_browser_smoke_is_local_browser_not_device_store_or_platform_approval",
    "signed_platform_artifacts_and_platform_approval_remain_external",
  ];
  if (!input.exportReportPath) blockers.push("godot_export_report_path_missing");
  if (!input.browserExecutablePath) blockers.push("browser_executable_path_missing");
  if (blockers.length > 0) return baseReport(input, "blocked", checks, blockers, warnings);

  try {
    const exportReport = JSON.parse(await io.readText(input.exportReportPath as string)) as Phase21GodotExportExecutionCliReport;
    checks.push("godot_export_report_loaded");
    validateGodotWebExportReport(exportReport, blockers, checks);
    const indexHtmlPath =
      exportReport.webBundleStaticSmoke?.[0]?.indexHtmlPath ??
      exportReport.artifacts.find((artifact) => artifact.target === "web")?.artifactPath;
    if (!indexHtmlPath) blockers.push("godot_web_index_html_path_missing");
    if (blockers.length > 0 || !indexHtmlPath) return baseReport(input, "blocked", checks, [...new Set(blockers)].sort(), warnings);

    const webRoot = normalizePath(dirname(resolve(indexHtmlPath)));
    const server = await io.startServer(webRoot, input.host ?? "127.0.0.1", input.port ?? 0);
    let page: Phase21GodotWebBrowserPageSmoke | undefined;
    try {
      page = await io.runBrowserSmoke({
        url: `${server.url}/index.html`,
        browserExecutablePath: input.browserExecutablePath as string,
        timeoutMs: input.timeoutMs ?? 30_000,
      });
      checks.push("godot_web_browser_page_loaded");
      validateBrowserPageSmoke(page, blockers, checks);
    } finally {
      await server.close();
    }

    const base = baseReport(input, blockers.length === 0 ? "passed" : "failed", checks, [...new Set(blockers)].sort(), warnings);
    const { reportHash: _reportHash, ...baseWithoutHash } = base;
    return finalizeReport({
      ...baseWithoutHash,
      webRoot,
      localServer: {
        url: server.url,
        crossOriginOpenerPolicy: "same-origin",
        crossOriginEmbedderPolicy: "require-corp",
      },
      page,
    });
  } catch (error) {
    return baseReport(input, "failed", checks, [`godot_web_browser_smoke_failed:${messageFromError(error)}`], warnings);
  }
}

export function computePhase21GodotWebBrowserSmokeReportHash(
  report: Phase21GodotWebBrowserSmokeReport | Omit<Phase21GodotWebBrowserSmokeReport, "reportHash">,
): string {
  const payload = { ...report } as Record<string, unknown>;
  delete payload.reportHash;
  return stableHash(payload);
}

function validateGodotWebExportReport(
  report: Phase21GodotExportExecutionCliReport,
  blockers: string[],
  checks: string[],
): void {
  if (report.schemaVersion !== "phase21.godot_export_execution_cli.v1") blockers.push("godot_export_report_schema_invalid");
  if (report.canonicalAuthority !== false) blockers.push("godot_export_report_claims_canonical_authority");
  if (report.status !== "passed") blockers.push(`godot_export_report_not_passed:${report.status}`);
  if (!report.selectedTargets.includes("web")) blockers.push("godot_export_report_web_target_missing");
  if (!report.webBundleStaticSmoke?.some((smoke) => smoke.blockers.length === 0)) {
    blockers.push("godot_web_bundle_static_smoke_missing_or_blocked");
  } else {
    checks.push("godot_web_bundle_static_smoke_present");
  }
}

function validateBrowserPageSmoke(
  page: Phase21GodotWebBrowserPageSmoke,
  blockers: string[],
  checks: string[],
): void {
  if (page.statusCode !== 200) blockers.push(`browser_page_status_not_200:${page.statusCode}`);
  if (page.readyState !== "complete" && page.readyState !== "interactive") blockers.push(`browser_page_ready_state_invalid:${page.readyState}`);
  if (page.scriptCount <= 0) blockers.push("browser_page_scripts_missing");
  if (page.bodyTextLength <= 0 && page.canvasCount <= 0) blockers.push("browser_page_has_no_visible_or_canvas_content");
  if (page.pageErrors.length > 0) blockers.push("browser_page_errors_present");
  if (page.consoleErrors.length > 0) blockers.push("browser_console_errors_present");
  if (!blockers.some((blocker) => blocker.startsWith("browser_"))) checks.push("godot_web_browser_page_smoke_passed");
}

function baseReport(
  input: {
    exportReportPath?: string;
    browserExecutablePath?: string;
  },
  status: Phase21GodotWebBrowserSmokeReport["status"],
  checks: string[],
  blockers: string[],
  warnings: string[],
): Phase21GodotWebBrowserSmokeReport {
  return finalizeReport({
    schemaVersion: "phase21.godot_web_browser_smoke.v1",
    authority: "non_canonical_godot_web_browser_smoke",
    canonicalAuthority: false,
    status,
    exportReportPath: input.exportReportPath,
    browserExecutablePath: input.browserExecutablePath,
    checks,
    blockers,
    warnings,
  });
}

function finalizeReport(
  report: Omit<Phase21GodotWebBrowserSmokeReport, "reportHash">,
): Phase21GodotWebBrowserSmokeReport {
  return {
    ...report,
    reportHash: computePhase21GodotWebBrowserSmokeReportHash(report),
  };
}

function parseArgs(args: readonly string[], env: Record<string, string | undefined>): ParsedArgs {
  const parsed: ParsedArgs = {
    exportReportPath: env.GODOT_EXPORT_REPORT_JSON,
    browserExecutablePath: env.GODOT_WEB_BROWSER_EXECUTABLE,
    host: "127.0.0.1",
    port: 0,
    timeoutMs: 30_000,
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
    if (arg === "--export-report") parsed.exportReportPath = value;
    else if (arg === "--browser-executable") parsed.browserExecutablePath = value;
    else if (arg === "--host") parsed.host = value;
    else if (arg === "--port") parsed.port = Number(value);
    else if (arg === "--timeout-ms") parsed.timeoutMs = Number(value);
    else if (arg === "--out") parsed.outputPath = value;
    else throw new CliUsageError(`Unknown argument: ${arg}\n\n${USAGE}`);
    index += 1;
  }
  if (!Number.isInteger(parsed.port) || parsed.port < 0 || parsed.port > 65535) throw new CliUsageError("port_invalid");
  if (!Number.isInteger(parsed.timeoutMs) || parsed.timeoutMs <= 0) throw new CliUsageError("timeout_ms_invalid");
  return parsed;
}

export async function runPlaywrightBrowserSmoke(input: Phase21GodotWebBrowserSmokeRunInput): Promise<Phase21GodotWebBrowserPageSmoke> {
  const playwright = await import("playwright-core");
  const browser = await playwright.chromium.launch({
    executablePath: input.browserExecutablePath,
    headless: true,
  });
  const consoleErrors: string[] = [];
  const pageErrors: string[] = [];
  try {
    const page = await browser.newPage();
    page.on("console", (message) => {
      if (message.type() === "error") consoleErrors.push(message.text());
    });
    page.on("pageerror", (error) => {
      pageErrors.push(error.message);
    });
    const response = await page.goto(input.url, { waitUntil: "load", timeout: input.timeoutMs });
    await page.waitForLoadState("networkidle", { timeout: input.timeoutMs }).catch(() => undefined);
    const [title, readyState, scriptCount, canvasCount, bodyTextLength] = await Promise.all([
      page.title(),
      page.evaluate("document.readyState"),
      page.locator("script").count(),
      page.locator("canvas").count(),
      page.evaluate("document.body?.innerText?.trim().length ?? 0"),
    ]);
    return {
      url: page.url(),
      statusCode: response?.status() ?? 0,
      title,
      readyState: String(readyState),
      scriptCount,
      canvasCount,
      bodyTextLength: Number(bodyTextLength),
      consoleErrors,
      pageErrors,
    };
  } finally {
    await browser.close();
  }
}

function normalizePath(path: string): string {
  return path.replace(/\\/g, "/");
}

function messageFromError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function stableHash(value: unknown): string {
  return `sha256:${createHash("sha256").update(JSON.stringify(canonicalizeJson(value))).digest("hex")}`;
}

function canonicalizeJson(value: unknown): unknown {
  if (Array.isArray(value)) return value.map((entry) => canonicalizeJson(entry));
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>)
        .filter(([, entry]) => entry !== undefined)
        .sort(([left], [right]) => left.localeCompare(right))
        .map(([key, entry]) => [key, canonicalizeJson(entry)]),
    );
  }
  return value;
}

class CliUsageError extends Error {}

const nodeIo: Phase21GodotWebBrowserSmokeIo = {
  readText: (path) => readFile(path, "utf8"),
  writeText: (path, text) => writeFile(path, text, "utf8"),
  startServer: startStaticGodotWebServer,
  runBrowserSmoke: runPlaywrightBrowserSmoke,
  stdout: (text) => process.stdout.write(text),
  stderr: (text) => process.stderr.write(text),
  env: process.env,
};

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  runPhase21GodotWebBrowserSmokeCli(process.argv.slice(2)).then(
    (report) => {
      process.exitCode = report.status === "passed" ? 0 : 2;
    },
    (error) => {
      process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
      process.exitCode = error instanceof CliUsageError ? 2 : 1;
    },
  );
}
