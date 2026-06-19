import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import {
  evaluatePhase18TelemetryPrivacyTriage,
  type Phase18TelemetryPrivacyOperations,
  type Phase18TelemetryTriageReport,
} from "./phase18_telemetry_privacy_triage_gate_20260525";
import type { Phase18TelemetrySeverity } from "./phase18_telemetry_ingest_api_20260521";

export const PHASE18_SCREENSHOT_PERMISSION_FIXTURE_PATH =
  "content/telemetry-fixtures/phase18_screenshot_permission_fixture_20260608.json";

export type Phase18ScreenshotPermissionDecision =
  | "attach_redacted_metadata"
  | "omit_screenshot_no_consent"
  | "omit_screenshot_no_platform_permission"
  | "no_screenshot_requested"
  | "reject_screenshot_size"
  | "reject_raw_image_bytes"
  | "reject_screenshot_policy";

export interface Phase18ScreenshotAttachmentMetadata {
  attachmentId: string;
  type: "screenshot";
  mimeType: "image/png" | "image/jpeg" | "image/webp";
  byteSize: number;
  width: number;
  height: number;
  imageBytesPresent: boolean;
  contentHash: string;
}

export interface Phase18ScreenshotPermissionCase {
  caseId: string;
  reportId: string;
  classification: string;
  severity: Phase18TelemetrySeverity;
  platform: string;
  requestedAtUnix: number;
  includeScreenshotRequested: boolean;
  explicitAttachmentConsent: boolean;
  platformPermissionGranted: boolean;
  redactionApplied: boolean;
  metadataOnly: boolean;
  attachment?: Phase18ScreenshotAttachmentMetadata;
  expectedDecision: Phase18ScreenshotPermissionDecision;
}

export interface Phase18ScreenshotPermissionFixture {
  schemaVersion: "phase18.screenshot_permission_fixture.v1";
  authority: "LOCAL_SCREENSHOT_PERMISSION_FIXTURE_NOT_PRODUCTION_CAPTURE";
  canonicalAuthority: false;
  settlementAuthority: false;
  productionTelemetryAuthority: false;
  generatedAtUnix: number;
  policy: {
    requiresExplicitAttachmentConsent: boolean;
    requiresPlatformPermission: boolean;
    requiresMetadataOnlyReport: boolean;
    requiresRedactionBeforeExport: boolean;
    performsLiveScreenshotCapture: false;
    storesRawImageBytes: false;
    maxAttachmentBytes: number;
  };
  operations: Phase18TelemetryPrivacyOperations;
  cases: Phase18ScreenshotPermissionCase[];
  expectedAttachedCaseIds: string[];
  expectedOmittedCaseIds: string[];
  expectedRejectedCaseIds: string[];
}

export interface Phase18ScreenshotPermissionAction {
  caseId: string;
  reportId: string;
  platform: string;
  requestedAtUnix: number;
  decision: Phase18ScreenshotPermissionDecision;
  attachmentIncluded: boolean;
  attachmentMetadataOnly: boolean;
  attachmentId?: string;
  attachmentByteSize?: number;
  reason: string;
  actionHash: string;
}

export interface Phase18ScreenshotPermissionReport {
  schemaVersion: "phase18.screenshot_permission_report.v1";
  authority: "non_canonical_local_screenshot_permission_evidence";
  canonicalAuthority: false;
  settlementAuthority: false;
  productionTelemetryAuthority: false;
  status: "ready_for_local_screenshot_permission_review" | "blocked" | "failed";
  fixturePath?: string;
  generatedAtUnix: number;
  caseCount: number;
  attachedCount: number;
  omittedCount: number;
  rejectedCount: number;
  privacyAcceptedReportCount: number;
  privacyRejectedReportCount: number;
  actions: Phase18ScreenshotPermissionAction[];
  checks: string[];
  blockers: string[];
  warnings: string[];
  externalEvidenceRequired: string[];
  reportHash: string;
  screenshotPermissionHash?: string;
}

interface ParsedArgs {
  fixturePath?: string;
  outPath?: string;
  pretty: boolean;
}

const EXTERNAL_EVIDENCE_REQUIRED = [
  "deployed_telemetry_ingest_and_storage",
  "real_platform_screenshot_permission_api",
  "real_device_permission_prompt_evidence",
  "production_attachment_redaction_review",
  "legal_privacy_security_approval",
] as const;

const SHA256_PATTERN = /^sha256:[a-f0-9]{64}$/;

export function computePhase18ScreenshotAttachmentMetadataHash(
  attachment: Phase18ScreenshotAttachmentMetadata,
): string {
  const { contentHash: _contentHash, ...unsignedAttachment } = attachment;
  return stableHash(unsignedAttachment);
}

export function computePhase18ScreenshotPermissionReportHash(
  report: Phase18ScreenshotPermissionReport | Omit<Phase18ScreenshotPermissionReport, "reportHash">,
): string {
  const unsigned = { ...report } as Partial<Phase18ScreenshotPermissionReport>;
  delete unsigned.reportHash;
  return stableHash(unsigned);
}

export function parsePhase18ScreenshotPermissionFixture(text: string): Phase18ScreenshotPermissionFixture {
  const parsed = JSON.parse(text) as Phase18ScreenshotPermissionFixture;
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("screenshot_permission_fixture_not_object");
  }
  return parsed;
}

export function buildPhase18ScreenshotPermissionReport(
  fixture: Phase18ScreenshotPermissionFixture,
  fixturePath = PHASE18_SCREENSHOT_PERMISSION_FIXTURE_PATH,
): Phase18ScreenshotPermissionReport {
  const checks: string[] = [];
  const blockers: string[] = [];
  const warnings = [
    "screenshot_permission_is_local_fixture_only",
    "real_platform_screenshot_permission_api_required_for_release",
    "legal_privacy_security_approval_required_for_production_screenshot_capture",
  ];

  validateFixtureHeader(fixture, checks, blockers);
  validatePolicy(fixture, checks, blockers);

  const cases = Array.isArray(fixture.cases) ? fixture.cases : [];
  if (cases.length === 0) blockers.push("screenshot_permission_cases_missing");
  for (const item of cases) validateScreenshotPermissionCaseAttachment(item, blockers);

  const actions = cases.map((item) => buildScreenshotPermissionAction(item, fixture.policy));
  for (const action of actions) {
    const source = cases.find((item) => item.caseId === action.caseId);
    if (source && source.expectedDecision !== action.decision) {
      blockers.push(`screenshot_permission_expected_decision_drift:${action.caseId}`);
    }
  }

  const attachedCaseIds = actions.filter((action) => action.attachmentIncluded).map((action) => action.caseId);
  const omittedCaseIds = actions
    .filter((action) => !action.attachmentIncluded && !action.decision.startsWith("reject_"))
    .map((action) => action.caseId);
  const rejectedCaseIds = actions.filter((action) => action.decision.startsWith("reject_")).map((action) => action.caseId);
  assertExpectedIds(fixture.expectedAttachedCaseIds, attachedCaseIds, "screenshot_permission_expected_attached_drift", blockers);
  assertExpectedIds(fixture.expectedOmittedCaseIds, omittedCaseIds, "screenshot_permission_expected_omitted_drift", blockers);
  assertExpectedIds(fixture.expectedRejectedCaseIds, rejectedCaseIds, "screenshot_permission_expected_rejected_drift", blockers);

  if (attachedCaseIds.length > 0) checks.push("screenshot_permission_attached_redacted_metadata_built");
  if (omittedCaseIds.length > 0) checks.push("screenshot_permission_omission_paths_built");
  if (rejectedCaseIds.length > 0) checks.push("screenshot_permission_rejection_paths_built");
  if (actions.every((action) => action.attachmentMetadataOnly)) checks.push("screenshot_permission_metadata_only_report");
  if (actions.every((action) => !action.attachmentIncluded || action.decision === "attach_redacted_metadata")) {
    checks.push("screenshot_permission_redacted_before_export");
  }

  const triageInputReports = actions
    .filter((action) => !action.decision.startsWith("reject_"))
    .map((action) => buildPrivacyTriageReport(cases.find((item) => item.caseId === action.caseId)!, action));
  const privacyReport = evaluatePhase18TelemetryPrivacyTriage({
    reports: triageInputReports,
    operations: fixture.operations,
    generatedAtUnix: fixture.generatedAtUnix,
  });
  if (privacyReport.status === "ready_for_local_triage") checks.push("screenshot_permission_privacy_triage_bound");
  else blockers.push("screenshot_permission_privacy_triage_blocked");

  const uniqueBlockers = [...new Set(blockers)].sort();
  const uniqueChecks = [...new Set(checks)].sort();
  const withoutHash = {
    schemaVersion: "phase18.screenshot_permission_report.v1" as const,
    authority: "non_canonical_local_screenshot_permission_evidence" as const,
    canonicalAuthority: false as const,
    settlementAuthority: false as const,
    productionTelemetryAuthority: false as const,
    status: uniqueBlockers.length === 0
      ? "ready_for_local_screenshot_permission_review" as const
      : "blocked" as const,
    fixturePath,
    generatedAtUnix: fixture.generatedAtUnix,
    caseCount: cases.length,
    attachedCount: attachedCaseIds.length,
    omittedCount: omittedCaseIds.length,
    rejectedCount: rejectedCaseIds.length,
    privacyAcceptedReportCount: privacyReport.acceptedReportCount,
    privacyRejectedReportCount: privacyReport.rejectedReportCount,
    actions,
    checks: uniqueChecks,
    blockers: uniqueBlockers,
    warnings: [...new Set(warnings)].sort(),
    externalEvidenceRequired: [...EXTERNAL_EVIDENCE_REQUIRED],
  };

  return finalizeReport({
    ...withoutHash,
    screenshotPermissionHash: uniqueBlockers.length === 0 ? stableHash(withoutHash) : undefined,
  });
}

export async function runPhase18ScreenshotPermissionCli(
  argv = process.argv.slice(2),
  io: {
    readText?: (path: string) => Promise<string>;
    writeText?: (path: string, text: string) => Promise<void>;
    stdout?: (text: string) => void;
    stderr?: (text: string) => void;
  } = {},
): Promise<Phase18ScreenshotPermissionReport> {
  const options = parseArgs(argv);
  const fixturePath = options.fixturePath ?? PHASE18_SCREENSHOT_PERMISSION_FIXTURE_PATH;
  const readText = io.readText ?? ((path) => readFile(path, "utf8"));
  const writeText = io.writeText ?? ((path, text) => writeFile(path, text, "utf8"));
  const stdout = io.stdout ?? ((text) => process.stdout.write(text));
  const stderr = io.stderr ?? ((text) => process.stderr.write(text));

  try {
    const fixture = parsePhase18ScreenshotPermissionFixture(await readText(fixturePath));
    const report = buildPhase18ScreenshotPermissionReport(fixture, fixturePath);
    const rendered = JSON.stringify(report, null, options.pretty ? 2 : 0);
    if (options.outPath) await writeText(options.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    if (report.status !== "ready_for_local_screenshot_permission_review") {
      stderr(`Phase 18 screenshot permission ${report.status}: ${report.blockers.join(", ")}\n`);
    }
    return report;
  } catch (error) {
    const report = failedReport(fixturePath, messageFromError(error));
    const rendered = JSON.stringify(report, null, options.pretty ? 2 : 0);
    if (options.outPath) await writeText(options.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    stderr(`Phase 18 screenshot permission failed: ${messageFromError(error)}\n`);
    return report;
  }
}

function validateScreenshotPermissionCaseAttachment(
  item: Phase18ScreenshotPermissionCase,
  blockers: string[],
): void {
  if (!item.attachment) return;
  const prefix = `screenshot_permission_case:${item.caseId || "missing_id"}`;
  if (!SHA256_PATTERN.test(item.attachment.contentHash ?? "")) {
    blockers.push(`${prefix}:attachment_content_hash_invalid`);
    return;
  }
  if (item.attachment.contentHash !== computePhase18ScreenshotAttachmentMetadataHash(item.attachment)) {
    blockers.push(`${prefix}:attachment_content_hash_mismatch`);
  }
}

function validateFixtureHeader(
  fixture: Phase18ScreenshotPermissionFixture,
  checks: string[],
  blockers: string[],
): void {
  if (fixture.schemaVersion !== "phase18.screenshot_permission_fixture.v1") {
    blockers.push("screenshot_permission_fixture_schema_invalid");
  } else checks.push("screenshot_permission_fixture_schema_valid");
  if (fixture.authority !== "LOCAL_SCREENSHOT_PERMISSION_FIXTURE_NOT_PRODUCTION_CAPTURE") {
    blockers.push("screenshot_permission_fixture_authority_invalid");
  } else checks.push("screenshot_permission_fixture_authority_non_canonical");
  if (fixture.canonicalAuthority !== false) blockers.push("screenshot_permission_claims_canonical_authority");
  else checks.push("screenshot_permission_non_canonical");
  if (fixture.settlementAuthority !== false) blockers.push("screenshot_permission_claims_settlement_authority");
  else checks.push("screenshot_permission_non_settlement");
  if (fixture.productionTelemetryAuthority !== false) {
    blockers.push("screenshot_permission_claims_production_telemetry_authority");
  } else checks.push("screenshot_permission_not_production_telemetry");
}

function validatePolicy(
  fixture: Phase18ScreenshotPermissionFixture,
  checks: string[],
  blockers: string[],
): void {
  if (fixture.policy?.requiresExplicitAttachmentConsent) checks.push("screenshot_permission_explicit_consent_required");
  else blockers.push("screenshot_permission_explicit_consent_not_required");
  if (fixture.policy?.requiresPlatformPermission) checks.push("screenshot_permission_platform_permission_required");
  else blockers.push("screenshot_permission_platform_permission_not_required");
  if (fixture.policy?.requiresMetadataOnlyReport) checks.push("screenshot_permission_metadata_only_required");
  else blockers.push("screenshot_permission_metadata_only_not_required");
  if (fixture.policy?.requiresRedactionBeforeExport) checks.push("screenshot_permission_redaction_required");
  else blockers.push("screenshot_permission_redaction_not_required");
  if (fixture.policy?.performsLiveScreenshotCapture === false) checks.push("screenshot_permission_no_live_capture");
  else blockers.push("screenshot_permission_policy_allows_live_capture");
  if (fixture.policy?.storesRawImageBytes === false) checks.push("screenshot_permission_no_raw_image_storage");
  else blockers.push("screenshot_permission_policy_allows_raw_image_storage");
  if (fixture.operations?.attachmentConsentRequired) checks.push("screenshot_permission_operation_consent_configured");
  else blockers.push("screenshot_permission_operation_consent_missing");
}

function buildScreenshotPermissionAction(
  item: Phase18ScreenshotPermissionCase,
  policy: Phase18ScreenshotPermissionFixture["policy"],
): Phase18ScreenshotPermissionAction {
  const decision = decideScreenshotPermission(item, policy);
  const attachmentIncluded = decision === "attach_redacted_metadata";
  const attachmentMetadataOnly = !attachmentIncluded || item.metadataOnly === true;
  const action = {
    caseId: item.caseId,
    reportId: item.reportId,
    platform: item.platform,
    requestedAtUnix: item.requestedAtUnix,
    decision,
    attachmentIncluded,
    attachmentMetadataOnly,
    attachmentId: attachmentIncluded ? item.attachment?.attachmentId : undefined,
    attachmentByteSize: attachmentIncluded ? item.attachment?.byteSize : undefined,
    reason: reasonForDecision(decision),
  };
  return {
    ...action,
    actionHash: stableHash(action),
  };
}

function decideScreenshotPermission(
  item: Phase18ScreenshotPermissionCase,
  policy: Phase18ScreenshotPermissionFixture["policy"],
): Phase18ScreenshotPermissionDecision {
  if (!item.includeScreenshotRequested) return "no_screenshot_requested";
  if (policy.requiresExplicitAttachmentConsent && !item.explicitAttachmentConsent) return "omit_screenshot_no_consent";
  if (policy.requiresPlatformPermission && !item.platformPermissionGranted) {
    return "omit_screenshot_no_platform_permission";
  }
  if (!item.attachment) return "reject_screenshot_policy";
  if (item.attachment.type !== "screenshot" || !["image/png", "image/jpeg", "image/webp"].includes(item.attachment.mimeType)) {
    return "reject_screenshot_policy";
  }
  if (item.attachment.byteSize > policy.maxAttachmentBytes) return "reject_screenshot_size";
  if (policy.requiresMetadataOnlyReport && (!item.metadataOnly || item.attachment.imageBytesPresent)) {
    return "reject_raw_image_bytes";
  }
  if (policy.requiresRedactionBeforeExport && !item.redactionApplied) return "reject_screenshot_policy";
  return "attach_redacted_metadata";
}

function buildPrivacyTriageReport(
  item: Phase18ScreenshotPermissionCase,
  action: Phase18ScreenshotPermissionAction,
): Phase18TelemetryTriageReport {
  return {
    reportId: item.reportId,
    receivedAtUnix: item.requestedAtUnix,
    schema_version: "phase18_20260521",
    classification: item.classification,
    severity: item.severity,
    message: "Screenshot permission fixture metadata-only report.",
    context: {
      app_version: "0.0.0-phase21",
      platform: item.platform,
      chain_network: "base-sepolia",
      on_chain: false,
      attachment_consent: item.explicitAttachmentConsent,
      screenshot_permission_decision: action.decision,
    },
    attachments: action.attachmentIncluded
      ? [
          {
            type: "screenshot",
            redacted: true,
            metadata_only: true,
            content_hash: item.attachment?.contentHash,
          },
        ]
      : [],
  };
}

function reasonForDecision(decision: Phase18ScreenshotPermissionDecision): string {
  switch (decision) {
    case "attach_redacted_metadata":
      return "explicit_consent_platform_permission_redacted_metadata_only";
    case "omit_screenshot_no_consent":
      return "user_did_not_grant_attachment_consent";
    case "omit_screenshot_no_platform_permission":
      return "platform_permission_not_granted";
    case "no_screenshot_requested":
      return "report_did_not_request_screenshot";
    case "reject_screenshot_size":
      return "screenshot_attachment_exceeds_size_policy";
    case "reject_raw_image_bytes":
      return "raw_image_bytes_or_non_metadata_report_forbidden";
    case "reject_screenshot_policy":
      return "screenshot_attachment_policy_rejected";
  }
}

function assertExpectedIds(
  expected: string[] | undefined,
  actual: string[],
  blocker: string,
  blockers: string[],
): void {
  if (!Array.isArray(expected)) {
    blockers.push(blocker);
    return;
  }
  if (JSON.stringify([...expected].sort()) !== JSON.stringify([...actual].sort())) blockers.push(blocker);
}

function failedReport(fixturePath: string, message: string): Phase18ScreenshotPermissionReport {
  return finalizeReport({
    schemaVersion: "phase18.screenshot_permission_report.v1",
    authority: "non_canonical_local_screenshot_permission_evidence",
    canonicalAuthority: false,
    settlementAuthority: false,
    productionTelemetryAuthority: false,
    status: "failed",
    fixturePath,
    generatedAtUnix: 0,
    caseCount: 0,
    attachedCount: 0,
    omittedCount: 0,
    rejectedCount: 0,
    privacyAcceptedReportCount: 0,
    privacyRejectedReportCount: 0,
    actions: [],
    checks: [],
    blockers: [`screenshot_permission_failed:${message}`],
    warnings: [],
    externalEvidenceRequired: [...EXTERNAL_EVIDENCE_REQUIRED],
  });
}

function finalizeReport(report: Omit<Phase18ScreenshotPermissionReport, "reportHash">): Phase18ScreenshotPermissionReport {
  return {
    ...report,
    reportHash: computePhase18ScreenshotPermissionReportHash(report),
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
      throw new Error("usage: npm run telemetry:screenshot-permission -- --fixture <fixture.json> [--out report.json] [--pretty]");
    } else {
      throw new Error(`unknown_arg:${arg}`);
    }
  }
  return parsed;
}

function stableHash(value: unknown): string {
  return `sha256:${createHash("sha256").update(JSON.stringify(canonicalize(value))).digest("hex")}`;
}

function canonicalize(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(canonicalize);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>)
        .filter(([, item]) => item !== undefined)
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
  runPhase18ScreenshotPermissionCli().catch((error) => {
    process.stderr.write(`${messageFromError(error)}\n`);
    process.exitCode = 1;
  });
}
