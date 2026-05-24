const NON_CANONICAL_AUTHORITY = "non_canonical_indexer_operations_readiness";

export const PHASE08_INDEXER_OPERATIONS_RUNBOOK_REQUIRED_SECTIONS = [
  "authority boundary",
  "runtime configuration",
  "database dry run",
  "backup restore verification",
  "rebuild from chain",
  "reorg repair",
  "health endpoint",
  "query latency",
  "alert routing",
  "production promotion blockers",
] as const;

export type Phase08IndexerOperationsStatus = "ready_for_production_rehearsal" | "blocked";

export interface Phase08IndexerOperationsReadinessInput {
  runbookMarkdown: string;
  productionRpcCredentialsConfigured: boolean;
  productionDatabaseDryRunCompleted: boolean;
  backupRestoreVerified: boolean;
  deployedMonitoringConfigured: boolean;
  serviceHostingConfigured: boolean;
}

export interface Phase08IndexerOperationsReadinessReport {
  schemaVersion: "phase08.indexer.operations_readiness.v1";
  authority: typeof NON_CANONICAL_AUTHORITY;
  status: Phase08IndexerOperationsStatus;
  requiredRunbookSections: readonly string[];
  checks: string[];
  blockers: string[];
  warnings: string[];
}

export function evaluatePhase08IndexerOperationsReadiness(
  input: Phase08IndexerOperationsReadinessInput,
): Phase08IndexerOperationsReadinessReport {
  const normalizedRunbook = normalizeMarkdown(input.runbookMarkdown);
  const checks: string[] = [];
  const blockers: string[] = [];
  const warnings: string[] = [];

  for (const section of PHASE08_INDEXER_OPERATIONS_RUNBOOK_REQUIRED_SECTIONS) {
    if (normalizedRunbook.includes(section)) checks.push(`runbook_section_present:${section}`);
    else blockers.push(`missing_runbook_section:${section}`);
  }

  if (normalizedRunbook.includes("non-canonical")) checks.push("runbook_declares_non_canonical_indexer");
  else blockers.push("runbook_missing_non_canonical_boundary");

  if (containsSecretMarker(normalizedRunbook)) blockers.push("runbook_contains_secret_marker");
  else checks.push("runbook_has_no_secret_markers");

  if (!input.productionRpcCredentialsConfigured) blockers.push("production_rpc_credentials_not_configured");
  else checks.push("production_rpc_credentials_configured");

  if (!input.productionDatabaseDryRunCompleted) blockers.push("production_database_dry_run_not_completed");
  else checks.push("production_database_dry_run_completed");

  if (!input.backupRestoreVerified) blockers.push("backup_restore_not_verified");
  else checks.push("backup_restore_verified");

  if (!input.deployedMonitoringConfigured) blockers.push("deployed_monitoring_not_configured");
  else checks.push("deployed_monitoring_configured");

  if (!input.serviceHostingConfigured) blockers.push("service_hosting_not_configured");
  else checks.push("service_hosting_configured");

  if (blockers.length > 0) {
    warnings.push("operations_readiness_is_not_production_approval");
  }

  return {
    schemaVersion: "phase08.indexer.operations_readiness.v1",
    authority: NON_CANONICAL_AUTHORITY,
    status: blockers.length === 0 ? "ready_for_production_rehearsal" : "blocked",
    requiredRunbookSections: PHASE08_INDEXER_OPERATIONS_RUNBOOK_REQUIRED_SECTIONS,
    checks,
    blockers,
    warnings,
  };
}

export function isPhase08IndexerOperationsReadinessCanonicalAuthority(): false {
  return false;
}

function normalizeMarkdown(markdown: string): string {
  return markdown.toLowerCase().replace(/\s+/g, " ").trim();
}

function containsSecretMarker(markdown: string): boolean {
  return ["private_key", "seed phrase", "seed_phrase", "mnemonic", "bearer "].some((marker) =>
    markdown.includes(marker),
  );
}
