import { createHash } from "node:crypto";

export type Phase18TelemetrySeverity = "info" | "warning" | "error" | "critical" | "fatal";

export interface Phase18TelemetryReport {
  schema_version: "phase18_20260521";
  classification: string;
  severity: Phase18TelemetrySeverity;
  message: string;
  context: Record<string, unknown>;
  repro_steps?: string;
  attachments?: unknown[];
  reportHash?: string;
}

const ALLOWED_REDACTION_LABELS = [
  "[redacted_secret]",
  "[redacted_token]",
  "[redacted_private_key]",
  "[redacted_seed_phrase]",
  "[redacted_auth_header]",
];

const SENSITIVE_MARKERS = [
  "private_key",
  "private key",
  "seed phrase",
  "seed_phrase",
  "mnemonic",
  "wallet secret",
  "wallet_secret",
  "auth token",
  "auth_token",
  "bearer ",
  "session cookie",
  "session_cookie",
  "signing credential",
  "signing_credential",
  "access token",
  "access_token",
  "payment data",
  "payment_data",
];

export function validateTelemetryPayload(report: Phase18TelemetryReport): string[] {
  const errors: string[] = [];
  if (report.schema_version !== "phase18_20260521") errors.push("bad schema_version");
  if (!report.classification) errors.push("missing classification");
  if (!report.message) errors.push("missing message");
  if (report.reportHash !== undefined && report.reportHash !== computePhase18TelemetryReportHash(report)) {
    errors.push("telemetry_report_hash_mismatch");
  }
  const serialized = stripAllowedRedactionLabels(JSON.stringify(report).toLowerCase());
  for (const marker of SENSITIVE_MARKERS) {
    if (serialized.includes(marker)) errors.push(`sensitive marker detected: ${marker}`);
  }
  return errors;
}

export function acceptTelemetryReport(report: Phase18TelemetryReport): { accepted: boolean; errors: string[] } {
  const errors = validateTelemetryPayload(report);
  return { accepted: errors.length === 0, errors };
}

export type Phase18TelemetryContextManifestHashKind = "canon_manifest_hash" | "gui_manifest_hash";

export function computePhase18TelemetryReportHash(
  report: Phase18TelemetryReport | Omit<Phase18TelemetryReport, "reportHash">,
): string {
  const unsigned = { ...report } as Partial<Phase18TelemetryReport>;
  delete unsigned.reportHash;
  return stableHash({
    schemaVersion: "phase18.telemetry_report_hash.v1",
    report: unsigned,
  });
}

export function computePhase18TelemetryContextManifestHash(
  report: Phase18TelemetryReport,
  hashKind: Phase18TelemetryContextManifestHashKind,
): string {
  return stableHash({
    schemaVersion: "phase18.telemetry_context_manifest_hash.v1",
    hashKind,
    context: telemetryManifestContextPayload(report.context),
  });
}

export function validatePhase18TelemetryContextManifestHashes(report: Phase18TelemetryReport): string[] {
  const errors: string[] = [];
  for (const hashKind of ["canon_manifest_hash", "gui_manifest_hash"] as const) {
    const value = report.context?.[hashKind];
    if (typeof value !== "string" || !/^sha256:[a-f0-9]{64}$/.test(value)) {
      errors.push(`telemetry_context_${hashKind}_invalid`);
      continue;
    }
    if (value !== computePhase18TelemetryContextManifestHash(report, hashKind)) {
      errors.push(`telemetry_context_${hashKind}_mismatch`);
    }
  }
  return errors;
}

function stripAllowedRedactionLabels(serialized: string): string {
  let sanitized = serialized;
  for (const label of ALLOWED_REDACTION_LABELS) {
    sanitized = sanitized.replaceAll(label, "");
  }
  return sanitized;
}

function telemetryManifestContextPayload(context: Record<string, unknown>): Record<string, unknown> {
  const source = context ?? {};
  const stableKeys = [
    "app_version",
    "engine_version",
    "protocol_version",
    "platform",
    "build_channel",
    "chain_network",
    "world_checkpoint",
    "content_pack_status",
    "on_chain",
  ];
  return Object.fromEntries(stableKeys.map((key) => [key, source[key] ?? null]));
}

function stableHash(value: unknown): string {
  return `sha256:${createHash("sha256").update(stableStringify(value)).digest("hex")}`;
}

function stableStringify(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(",")}]`;
  if (value && typeof value === "object") {
    return `{${Object.entries(value as Record<string, unknown>)
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([key, nested]) => `${JSON.stringify(key)}:${stableStringify(nested)}`)
      .join(",")}}`;
  }
  return JSON.stringify(value);
}
