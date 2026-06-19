import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import {
  buildPhase18TelemetryAdminDashboardView,
  type Phase18TelemetryAdminDashboardInput,
  type Phase18TelemetryAdminDashboardView,
} from "./phase18_admin_dashboard_model_20260521";

export const PHASE18_ADMIN_DASHBOARD_FIXTURE_PATH =
  "content/telemetry-fixtures/phase18_admin_dashboard_fixture_20260608.json";

export interface Phase18AdminDashboardFixture extends Phase18TelemetryAdminDashboardInput {
  schemaVersion: "phase18.admin_dashboard_fixture.v1";
  authority: "LOCAL_TELEMETRY_ADMIN_DASHBOARD_FIXTURE_NOT_PRODUCTION_UI";
  canonicalAuthority: false;
  settlementAuthority: false;
  productionTelemetryAuthority: false;
}

export interface Phase18AdminDashboardCliReport {
  schemaVersion: "phase18.admin_dashboard_report.v1";
  authority: "non_canonical_local_telemetry_admin_dashboard_report";
  canonicalAuthority: false;
  settlementAuthority: false;
  productionTelemetryAuthority: false;
  status: "ready_for_local_admin_review" | "blocked" | "failed";
  fixturePath?: string;
  generatedAtUnix?: number;
  visibleGroupCount: number;
  hiddenGroupCount: number;
  uploadedSymbolArtifactCount: number;
  privacyReadyCount: number;
  privacyCompletedCount: number;
  privacyBlockedCount: number;
  rawMessagesVisible: false;
  attachmentMetadataVisible: boolean;
  dashboardView: Phase18TelemetryAdminDashboardView;
  checks: string[];
  blockers: string[];
  warnings: string[];
  externalEvidenceRequired: string[];
  dashboardHash?: string;
  reportHash: string;
}

interface ParsedArgs {
  fixturePath?: string;
  outPath?: string;
  pretty: boolean;
}

const EXTERNAL_EVIDENCE_REQUIRED = [
  "deployed_telemetry_ingest_and_storage",
  "hosted_production_admin_ui",
  "production_identity_and_role_provider",
  "real_symbol_upload_and_symbolication",
  "live_privacy_request_transaction_log",
  "retention_job_execution",
  "legal_privacy_security_approval",
] as const;

export function parsePhase18AdminDashboardFixture(text: string): Phase18AdminDashboardFixture {
  const parsed = JSON.parse(text) as Phase18AdminDashboardFixture;
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("admin_dashboard_fixture_not_object");
  }
  return parsed;
}

export function buildPhase18AdminDashboardCliReport(
  input: Phase18AdminDashboardFixture,
  fixturePath = PHASE18_ADMIN_DASHBOARD_FIXTURE_PATH,
): Phase18AdminDashboardCliReport {
  const checks: string[] = [];
  const blockers: string[] = [];
  const warnings = [
    "admin_dashboard_report_is_local_fixture_only",
    "hosted_production_admin_ui_required_for_release_evidence",
    "legal_privacy_security_approval_required_for_production_admin_access",
  ];

  if (input.schemaVersion !== "phase18.admin_dashboard_fixture.v1") blockers.push("admin_dashboard_fixture_schema_invalid");
  else checks.push("admin_dashboard_fixture_schema_valid");
  if (input.authority !== "LOCAL_TELEMETRY_ADMIN_DASHBOARD_FIXTURE_NOT_PRODUCTION_UI") {
    blockers.push("admin_dashboard_fixture_authority_invalid");
  } else {
    checks.push("admin_dashboard_fixture_authority_non_canonical");
  }
  if (input.canonicalAuthority !== false) blockers.push("admin_dashboard_fixture_claims_canonical_authority");
  else checks.push("admin_dashboard_fixture_non_canonical");
  if (input.settlementAuthority !== false) blockers.push("admin_dashboard_fixture_claims_settlement_authority");
  else checks.push("admin_dashboard_fixture_non_settlement");
  if (input.productionTelemetryAuthority !== false) blockers.push("admin_dashboard_fixture_claims_production_telemetry_authority");
  else checks.push("admin_dashboard_fixture_not_production_telemetry");

  const dashboardView = buildPhase18TelemetryAdminDashboardView(input);
  checks.push(...dashboardView.checks);
  blockers.push(...dashboardView.blockers);
  if (dashboardView.rawMessagesVisible !== false) blockers.push("admin_dashboard_report_raw_messages_visible");
  else checks.push("admin_dashboard_report_raw_messages_suppressed");
  if (dashboardView.visibleGroups.length > 0) checks.push("admin_dashboard_report_visible_groups_ready");
  else blockers.push("admin_dashboard_report_visible_groups_missing");

  const uniqueChecks = [...new Set(checks)];
  const uniqueBlockers = [...new Set(blockers)].sort();
  const uniqueWarnings = [...new Set(warnings)];
  const dashboardHash = stableHash(dashboardView);
  const withoutHashes: Omit<Phase18AdminDashboardCliReport, "reportHash"> = {
    schemaVersion: "phase18.admin_dashboard_report.v1" as const,
    authority: "non_canonical_local_telemetry_admin_dashboard_report" as const,
    canonicalAuthority: false as const,
    settlementAuthority: false as const,
    productionTelemetryAuthority: false as const,
    status: uniqueBlockers.length === 0 ? "ready_for_local_admin_review" as const : "blocked" as const,
    fixturePath,
    generatedAtUnix: input.generatedAtUnix,
    visibleGroupCount: dashboardView.visibleGroups.length,
    hiddenGroupCount: dashboardView.hiddenGroupCount,
    uploadedSymbolArtifactCount: dashboardView.symbolCoverage.uploadedArtifactCount,
    privacyReadyCount: dashboardView.privacyRequestQueue.readyCount,
    privacyCompletedCount: dashboardView.privacyRequestQueue.completedCount,
    privacyBlockedCount: dashboardView.privacyRequestQueue.blockedCount,
    rawMessagesVisible: false as const,
    attachmentMetadataVisible: dashboardView.attachmentMetadataVisible,
    dashboardView,
    checks: uniqueChecks,
    blockers: uniqueBlockers,
    warnings: uniqueWarnings,
    externalEvidenceRequired: [...EXTERNAL_EVIDENCE_REQUIRED],
    dashboardHash,
  };

  return {
    ...withoutHashes,
    reportHash: computePhase18AdminDashboardCliReportHash(withoutHashes),
  };
}

export async function runPhase18AdminDashboardCli(
  argv = process.argv.slice(2),
  io: {
    readText?: (path: string) => Promise<string>;
    writeText?: (path: string, text: string) => Promise<void>;
    stdout?: (text: string) => void;
    stderr?: (text: string) => void;
  } = {},
): Promise<Phase18AdminDashboardCliReport> {
  const options = parseArgs(argv);
  const fixturePath = options.fixturePath ?? PHASE18_ADMIN_DASHBOARD_FIXTURE_PATH;
  const readText = io.readText ?? ((path) => readFile(path, "utf8"));
  const writeText = io.writeText ?? ((path, text) => writeFile(path, text, "utf8"));
  const stdout = io.stdout ?? ((text) => process.stdout.write(text));
  const stderr = io.stderr ?? ((text) => process.stderr.write(text));

  try {
    const fixture = parsePhase18AdminDashboardFixture(await readText(fixturePath));
    const report = buildPhase18AdminDashboardCliReport(fixture, fixturePath);
    const rendered = JSON.stringify(report, null, options.pretty ? 2 : 0);
    if (options.outPath) await writeText(options.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    if (report.status !== "ready_for_local_admin_review") {
      stderr(`Phase 18 admin dashboard report ${report.status}: ${report.blockers.join(", ")}\n`);
    }
    return report;
  } catch (error) {
    const dashboardView = emptyDashboardView();
    const report = finalizePhase18AdminDashboardCliReport({
      schemaVersion: "phase18.admin_dashboard_report.v1",
      authority: "non_canonical_local_telemetry_admin_dashboard_report",
      canonicalAuthority: false,
      settlementAuthority: false,
      productionTelemetryAuthority: false,
      status: "failed",
      fixturePath,
      visibleGroupCount: 0,
      hiddenGroupCount: 0,
      uploadedSymbolArtifactCount: 0,
      privacyReadyCount: 0,
      privacyCompletedCount: 0,
      privacyBlockedCount: 0,
      rawMessagesVisible: false,
      attachmentMetadataVisible: false,
      dashboardView,
      checks: [],
      blockers: [`admin_dashboard_report_failed:${messageFromError(error)}`],
      warnings: [],
      externalEvidenceRequired: [...EXTERNAL_EVIDENCE_REQUIRED],
    });
    const rendered = JSON.stringify(report, null, options.pretty ? 2 : 0);
    if (options.outPath) await writeText(options.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    stderr(`Phase 18 admin dashboard report failed: ${messageFromError(error)}\n`);
    return report;
  }
}

export function computePhase18AdminDashboardCliReportHash(
  report: Phase18AdminDashboardCliReport | Omit<Phase18AdminDashboardCliReport, "reportHash">,
): string {
  const payload = { ...report } as Partial<Phase18AdminDashboardCliReport>;
  delete payload.reportHash;
  return stableHash(payload);
}

function finalizePhase18AdminDashboardCliReport(
  report: Omit<Phase18AdminDashboardCliReport, "reportHash">,
): Phase18AdminDashboardCliReport {
  return {
    ...report,
    reportHash: computePhase18AdminDashboardCliReportHash(report),
  };
}

function parseArgs(argv: string[]): ParsedArgs {
  const parsed: ParsedArgs = { pretty: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    const value = argv[i + 1];
    if (arg === "--fixture") {
      parsed.fixturePath = value;
      i += 1;
    } else if (arg === "--out") {
      parsed.outPath = value;
      i += 1;
    } else if (arg === "--pretty") {
      parsed.pretty = true;
    } else if (arg === "--help" || arg === "-h") {
      throw new Error("usage: npm run telemetry:admin-dashboard -- --fixture <dashboard.json> [--out report.json] [--pretty]");
    } else {
      throw new Error(`unknown_arg:${arg}`);
    }
  }
  return parsed;
}

function emptyDashboardView(): Phase18TelemetryAdminDashboardView {
  return {
    schemaVersion: "phase18.telemetry.admin_dashboard_view.v1",
    authority: "non_canonical_telemetry_admin_dashboard",
    status: "blocked",
    generatedAtUnix: 0,
    filter: {},
    checks: [],
    blockers: ["admin_dashboard_report_input_unavailable"],
    visibleGroups: [],
    hiddenGroupCount: 0,
    symbolCoverage: {
      ready: false,
      uploadedArtifactCount: 0,
      missingVersions: [],
      invalidArtifacts: [],
    },
    privacyRequestQueue: {
      readyCount: 0,
      blockedCount: 0,
      completedCount: 0,
    },
    rawMessagesVisible: false,
    attachmentMetadataVisible: false,
    settlementAuthority: false,
  };
}

function stableHash(value: unknown): string {
  return `sha256:${createHash("sha256").update(JSON.stringify(canonicalize(value))).digest("hex")}`;
}

function canonicalize(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(canonicalize);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>)
        .sort(([left], [right]) => left.localeCompare(right))
        .map(([key, item]) => [key, canonicalize(item)]),
    );
  }
  return value;
}

function messageFromError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  runPhase18AdminDashboardCli().catch((error) => {
    process.stderr.write(`${messageFromError(error)}\n`);
    process.exitCode = 1;
  });
}
