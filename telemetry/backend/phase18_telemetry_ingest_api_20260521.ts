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

export function validateTelemetryPayload(report: Phase18TelemetryReport): string[] {
  const errors: string[] = [];
  if (report.schema_version !== "phase18_20260521") errors.push("bad schema_version");
  if (!report.classification) errors.push("missing classification");
  if (!report.message) errors.push("missing message");
  const serialized = JSON.stringify(report).toLowerCase();
  for (const marker of ["private_key", "seed phrase", "seed_phrase", "mnemonic", "bearer "]) {
    if (serialized.includes(marker)) errors.push(`sensitive marker detected: ${marker}`);
  }
  return errors;
}

export function acceptTelemetryReport(report: Phase18TelemetryReport): { accepted: boolean; errors: string[] } {
  const errors = validateTelemetryPayload(report);
  return { accepted: errors.length === 0, errors };
}
