import { createHash } from "node:crypto";
import { createReadStream } from "node:fs";
import { readFile, stat, writeFile } from "node:fs/promises";
import { createServer, type Server, type ServerResponse } from "node:http";
import { dirname, extname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import type { Phase21GodotExportExecutionCliReport } from "./phase21_godot_export_execution_cli_20260531";

export interface Phase21GodotWebExportSmokeReport {
  schemaVersion: "phase21.godot_web_export_smoke.v1";
  authority: "non_canonical_godot_web_export_smoke";
  canonicalAuthority: false;
  status: "passed" | "blocked" | "failed";
  exportReportPath: string;
  webRoot?: string;
  localServer?: {
    url: string;
    crossOriginOpenerPolicy: "same-origin";
    crossOriginEmbedderPolicy: "require-corp";
  };
  probes: Phase21GodotWebExportProbe[];
  checks: string[];
  blockers: string[];
  warnings: string[];
  reportHash: string;
}

export interface Phase21GodotWebExportProbe {
  path: string;
  statusCode: number;
  contentType?: string;
  contentLength?: number;
  sha256?: string;
  crossOriginOpenerPolicy?: string;
  crossOriginEmbedderPolicy?: string;
  passed: boolean;
  blockers: string[];
}

export interface Phase21GodotWebExportSmokeIo {
  readText(path: string): Promise<string>;
  writeText(path: string, text: string): Promise<void>;
  startServer(root: string, host: string, port: number): Promise<Phase21GodotWebSmokeServer>;
  requestBinary(url: string): Promise<Phase21GodotWebSmokeHttpResponse>;
  stdout(text: string): void;
  stderr(text: string): void;
}

export interface Phase21GodotWebSmokeServer {
  url: string;
  close(): Promise<void>;
}

export interface Phase21GodotWebSmokeHttpResponse {
  statusCode: number;
  headers: Record<string, string | undefined>;
  body: Buffer;
}

interface ParsedArgs {
  exportReportPath?: string;
  outputPath?: string;
  host: string;
  port: number;
  pretty: boolean;
}

const REQUIRED_WEB_PATHS = [
  { path: "/index.html", contentTypePrefix: "text/html" },
  { path: "/index.js", contentTypePrefix: "application/javascript" },
  { path: "/index.wasm", contentTypePrefix: "application/wasm" },
  { path: "/index.pck", contentTypePrefix: "application/octet-stream" },
  { path: "/index.audio.worklet.js", contentTypePrefix: "application/javascript" },
  { path: "/index.audio.position.worklet.js", contentTypePrefix: "application/javascript" },
  { path: "/index.icon.png", contentTypePrefix: "image/png" },
  { path: "/index.apple-touch-icon.png", contentTypePrefix: "image/png" },
  { path: "/index.png", contentTypePrefix: "image/png" },
];

const USAGE = [
  "Usage: npm run release:godot-web-smoke -- --export-report <godot-export.json> [--host 127.0.0.1] [--port 0] [--out <report.json>] [--pretty]",
  "",
  "Serves the exported Godot Web bundle locally with COOP/COEP headers and probes required generated files.",
].join("\n");

export async function runPhase21GodotWebExportSmokeCli(
  args: readonly string[],
  io: Phase21GodotWebExportSmokeIo = nodeIo,
): Promise<Phase21GodotWebExportSmokeReport> {
  const parsed = parseArgs(args);
  const report = await buildPhase21GodotWebExportSmokeReport(parsed, io);
  const json = `${JSON.stringify(report, null, parsed.pretty ? 2 : 0)}\n`;
  if (parsed.outputPath) await io.writeText(parsed.outputPath, json);
  else io.stdout(json);
  if (report.status !== "passed") io.stderr(`Phase 21 Godot Web export smoke ${report.status}: ${report.blockers.join(", ")}\n`);
  return report;
}

export async function buildPhase21GodotWebExportSmokeReport(
  input: {
    exportReportPath?: string;
    host?: string;
    port?: number;
  },
  io: Pick<Phase21GodotWebExportSmokeIo, "readText" | "startServer" | "requestBinary">,
): Promise<Phase21GodotWebExportSmokeReport> {
  const checks: string[] = [];
  const blockers: string[] = [];
  const warnings = ["godot_web_export_smoke_is_local_http_probe_not_browser_device_or_platform_approval"];
  const exportReportPath = input.exportReportPath ? normalizePath(input.exportReportPath) : "";
  if (!exportReportPath) {
    return blockedReport({
      exportReportPath,
      checks,
      blockers: ["godot_export_report_path_missing"],
      warnings,
    });
  }

  let exportReport: Phase21GodotExportExecutionCliReport;
  try {
    exportReport = JSON.parse(await io.readText(exportReportPath)) as Phase21GodotExportExecutionCliReport;
    checks.push("godot_export_report_loaded");
  } catch (error) {
    return blockedReport({
      exportReportPath,
      checks,
      blockers: [`godot_export_report_unreadable:${messageFromError(error)}`],
      warnings,
    });
  }

  if (exportReport.status !== "passed") blockers.push(`godot_export_report_not_passed:${exportReport.status}`);
  if (!exportReport.selectedTargets?.includes("web")) blockers.push("godot_export_report_web_target_missing");
  if (!exportReport.webBundleStaticSmoke?.some((smoke) => smoke.blockers.length === 0)) {
    blockers.push("godot_web_bundle_static_smoke_missing_or_blocked");
  } else checks.push("godot_web_bundle_static_smoke_present");

  const indexHtmlPath =
    exportReport.webBundleStaticSmoke?.[0]?.indexHtmlPath ??
    exportReport.artifacts?.find((artifact) => artifact.target === "web")?.artifactPath;
  if (!indexHtmlPath) blockers.push("godot_web_index_html_path_missing");
  if (blockers.length > 0 || !indexHtmlPath) {
    return blockedReport({ exportReportPath, checks, blockers, warnings });
  }

  const webRoot = normalizePath(dirname(resolve(indexHtmlPath)));
  const server = await io.startServer(webRoot, input.host ?? "127.0.0.1", input.port ?? 0);
  const probes: Phase21GodotWebExportProbe[] = [];
  try {
    for (const required of REQUIRED_WEB_PATHS) {
      const probe = await probeWebPath({
        url: `${server.url}${required.path}`,
        path: required.path,
        contentTypePrefix: required.contentTypePrefix,
        io,
      });
      probes.push(probe);
      if (probe.passed) checks.push(`godot_web_export_http_probe_passed:${required.path}`);
      else blockers.push(...probe.blockers.map((blocker) => `godot_web_export_http_probe:${required.path}:${blocker}`));
    }
  } finally {
    await server.close();
  }

  return finalizeReport({
    schemaVersion: "phase21.godot_web_export_smoke.v1",
    authority: "non_canonical_godot_web_export_smoke",
    canonicalAuthority: false,
    status: blockers.length === 0 ? "passed" : "failed",
    exportReportPath,
    webRoot,
    localServer: {
      url: server.url,
      crossOriginOpenerPolicy: "same-origin",
      crossOriginEmbedderPolicy: "require-corp",
    },
    probes,
    checks,
    blockers,
    warnings,
  });
}

export function computePhase21GodotWebExportSmokeReportHash(
  report: Phase21GodotWebExportSmokeReport | Omit<Phase21GodotWebExportSmokeReport, "reportHash">,
): string {
  const payload = { ...report } as Record<string, unknown>;
  delete payload.reportHash;
  return stableHash(payload);
}

async function probeWebPath(input: {
  url: string;
  path: string;
  contentTypePrefix: string;
  io: Pick<Phase21GodotWebExportSmokeIo, "requestBinary">;
}): Promise<Phase21GodotWebExportProbe> {
  const response = await input.io.requestBinary(input.url);
  const contentType = response.headers["content-type"];
  const contentLengthHeader = response.headers["content-length"];
  const contentLength = contentLengthHeader ? Number(contentLengthHeader) : response.body.length;
  const crossOriginOpenerPolicy = response.headers["cross-origin-opener-policy"];
  const crossOriginEmbedderPolicy = response.headers["cross-origin-embedder-policy"];
  const blockers: string[] = [];
  if (response.statusCode !== 200) blockers.push(`status_not_200:${response.statusCode}`);
  if (!contentType?.startsWith(input.contentTypePrefix)) blockers.push(`content_type_invalid:${contentType ?? "<missing>"}`);
  if (!Number.isFinite(contentLength) || contentLength <= 0 || response.body.length <= 0) blockers.push("content_empty");
  if (crossOriginOpenerPolicy !== "same-origin") blockers.push(`coop_header_invalid:${crossOriginOpenerPolicy ?? "<missing>"}`);
  if (crossOriginEmbedderPolicy !== "require-corp") blockers.push(`coep_header_invalid:${crossOriginEmbedderPolicy ?? "<missing>"}`);
  return {
    path: input.path,
    statusCode: response.statusCode,
    contentType,
    contentLength,
    sha256: response.body.length > 0 ? `sha256:${createHash("sha256").update(response.body).digest("hex")}` : undefined,
    crossOriginOpenerPolicy,
    crossOriginEmbedderPolicy,
    passed: blockers.length === 0,
    blockers,
  };
}

function blockedReport(input: {
  exportReportPath: string;
  checks: string[];
  blockers: string[];
  warnings: string[];
}): Phase21GodotWebExportSmokeReport {
  return finalizeReport({
    schemaVersion: "phase21.godot_web_export_smoke.v1",
    authority: "non_canonical_godot_web_export_smoke",
    canonicalAuthority: false,
    status: "blocked",
    exportReportPath: input.exportReportPath,
    probes: [],
    checks: input.checks,
    blockers: input.blockers,
    warnings: input.warnings,
  });
}

function finalizeReport(
  report: Omit<Phase21GodotWebExportSmokeReport, "reportHash">,
): Phase21GodotWebExportSmokeReport {
  return {
    ...report,
    reportHash: computePhase21GodotWebExportSmokeReportHash(report),
  };
}

function parseArgs(args: readonly string[]): ParsedArgs {
  const parsed: ParsedArgs = { host: "127.0.0.1", port: 0, pretty: false };
  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index];
    const next = () => {
      const value = args[index + 1];
      if (!value) throw new Error(`${arg}_requires_value`);
      index += 1;
      return value;
    };
    if (arg === "--export-report") parsed.exportReportPath = next();
    else if (arg === "--out") parsed.outputPath = next();
    else if (arg === "--host") parsed.host = next();
    else if (arg === "--port") parsed.port = Number(next());
    else if (arg === "--pretty") parsed.pretty = true;
    else if (arg === "--help" || arg === "-h") throw new Error(USAGE);
    else throw new Error(`unknown_argument:${arg}\n${USAGE}`);
  }
  if (!Number.isInteger(parsed.port) || parsed.port < 0 || parsed.port > 65535) throw new Error("port_invalid");
  return parsed;
}

export async function startStaticGodotWebServer(root: string, host: string, port: number): Promise<Phase21GodotWebSmokeServer> {
  const absoluteRoot = resolve(root);
  const server = createServer(async (request, response) => {
    try {
      const url = new URL(request.url ?? "/", "http://localhost");
      const requestPath = url.pathname === "/" ? "/index.html" : decodeURIComponent(url.pathname);
      const filePath = resolve(join(absoluteRoot, requestPath));
      if (!isPathInside(filePath, absoluteRoot)) return sendText(response, 403, "forbidden");
      const fileStat = await stat(filePath);
      if (!fileStat.isFile()) return sendText(response, 404, "not found");
      response.statusCode = 200;
      response.setHeader("content-type", contentTypeForPath(filePath));
      response.setHeader("content-length", String(fileStat.size));
      response.setHeader("cross-origin-opener-policy", "same-origin");
      response.setHeader("cross-origin-embedder-policy", "require-corp");
      createReadStream(filePath).pipe(response);
    } catch {
      sendText(response, 404, "not found");
    }
  });
  await listen(server, host, port);
  const address = server.address();
  if (!address || typeof address === "string") {
    await closeServer(server);
    throw new Error("server_address_unavailable");
  }
  return {
    url: `http://${host}:${address.port}`,
    close: () => closeServer(server),
  };
}

function listen(server: Server, host: string, port: number): Promise<void> {
  return new Promise((resolveListen, reject) => {
    server.once("error", reject);
    server.listen(port, host, () => {
      server.off("error", reject);
      resolveListen();
    });
  });
}

function closeServer(server: Server): Promise<void> {
  return new Promise((resolveClose, reject) => server.close((error) => (error ? reject(error) : resolveClose())));
}

function sendText(response: ServerResponse, statusCode: number, body: string): void {
  response.statusCode = statusCode;
  response.setHeader("content-type", "text/plain; charset=utf-8");
  response.end(body);
}

function contentTypeForPath(path: string): string {
  const ext = extname(path).toLowerCase();
  if (ext === ".html") return "text/html; charset=utf-8";
  if (ext === ".js") return "application/javascript; charset=utf-8";
  if (ext === ".wasm") return "application/wasm";
  if (ext === ".png") return "image/png";
  if (ext === ".pck") return "application/octet-stream";
  return "application/octet-stream";
}

function isPathInside(path: string, root: string): boolean {
  const relativePath = relative(root, path);
  return relativePath === "" || (!relativePath.startsWith("..") && !relativePath.startsWith(sep) && !resolve(relativePath).startsWith(resolve(root)));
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

const nodeIo: Phase21GodotWebExportSmokeIo = {
  readText: (path) => readFile(path, "utf8"),
  writeText: (path, text) => writeFile(path, text, "utf8"),
  startServer: startStaticGodotWebServer,
  requestBinary: async (url) => {
    const response = await fetch(url);
    const body = Buffer.from(await response.arrayBuffer());
    const headers: Record<string, string | undefined> = {};
    response.headers.forEach((value, key) => {
      headers[key.toLowerCase()] = value;
    });
    return { statusCode: response.status, headers, body };
  },
  stdout: (text) => process.stdout.write(text),
  stderr: (text) => process.stderr.write(text),
};

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  runPhase21GodotWebExportSmokeCli(process.argv.slice(2)).then(
    (report) => {
      process.exitCode = report.status === "passed" ? 0 : 2;
    },
    (error) => {
      process.stderr.write(`Phase 21 Godot Web export smoke failed: ${messageFromError(error)}\n`);
      process.exitCode = 1;
    },
  );
}
