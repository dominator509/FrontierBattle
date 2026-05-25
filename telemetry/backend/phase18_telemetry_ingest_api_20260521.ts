export type Phase18TelemetrySeverity = "info" | "warning" | "error" | "critical" | "fatal";

export interface Phase18TelemetryReport {
  schema_version: "phase18_20260521";
  classification: string;
  severity: Phase18TelemetrySeverity;
  message: string;
  context: Record<string, unknown>;
  repro_steps?: string;
  attachments?: unknown[];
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

function stripAllowedRedactionLabels(serialized: string): string {
  let sanitized = serialized;
  for (const label of ALLOWED_REDACTION_LABELS) {
    sanitized = sanitized.replaceAll(label, "");
  }
  return sanitized;
}
