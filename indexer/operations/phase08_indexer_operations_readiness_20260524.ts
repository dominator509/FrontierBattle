import { createHash } from "node:crypto";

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
  reportHash: string;
  status: Phase08IndexerOperationsStatus;
  requiredRunbookSections: readonly string[];
  checks: string[];
  blockers: string[];
  warnings: string[];
}

export interface Phase08IndexerDeploymentEvidenceInput {
  environmentRpcConfiguredOutsideRepo: boolean;
  deploymentStartBlockRecorded: boolean;
  eventAbisAndSchemasPinned: boolean;
  rebuildFromDeploymentBlockTested: boolean;
  reorgPolicyDocumented: boolean;
  cursorBackupRestoreVerified: boolean;
  verifiedCacheRebuildTested: boolean;
  apiHealthChecksConfigured: boolean;
  rateLimitingConfigured: boolean;
  monitoringAndAlertingConfigured: boolean;
  reindexTestPassed: boolean;
  diffApiMatchesFixtureState: boolean;
  clientSyncHashValidationPassed: boolean;
  noPrivateRpcKeysInClientBundles: boolean;
}

export interface Phase08IndexerDeploymentEvidenceReport {
  schemaVersion: "phase08.indexer.deployment_evidence.v1";
  authority: typeof NON_CANONICAL_AUTHORITY;
  reportHash: string;
  status: "ready_for_deployment_rehearsal" | "blocked";
  checks: string[];
  blockers: string[];
  warnings: string[];
  canonicalAuthority: false;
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

  return finalizeOperationsReadinessReport({
    schemaVersion: "phase08.indexer.operations_readiness.v1",
    authority: NON_CANONICAL_AUTHORITY,
    status: blockers.length === 0 ? "ready_for_production_rehearsal" : "blocked",
    requiredRunbookSections: PHASE08_INDEXER_OPERATIONS_RUNBOOK_REQUIRED_SECTIONS,
    checks,
    blockers,
    warnings,
  });
}

export function isPhase08IndexerOperationsReadinessCanonicalAuthority(): false {
  return false;
}

export function computePhase08IndexerOperationsReadinessReportHash(
  report: Phase08IndexerOperationsReadinessReport | Omit<Phase08IndexerOperationsReadinessReport, "reportHash">,
): string {
  const payload = { ...report } as Partial<Phase08IndexerOperationsReadinessReport>;
  delete payload.reportHash;
  return stableHash(payload);
}

export function evaluatePhase08IndexerDeploymentEvidence(
  input: Phase08IndexerDeploymentEvidenceInput,
): Phase08IndexerDeploymentEvidenceReport {
  const checks: string[] = [];
  const blockers: string[] = [];
  const warnings = ["indexer_deployment_evidence_is_not_production_approval"];

  pushEvidenceResult(input.environmentRpcConfiguredOutsideRepo, checks, blockers, "environment_rpc_configured_outside_repo");
  pushEvidenceResult(input.deploymentStartBlockRecorded, checks, blockers, "deployment_start_block_recorded");
  pushEvidenceResult(input.eventAbisAndSchemasPinned, checks, blockers, "event_abis_and_schemas_pinned");
  pushEvidenceResult(input.rebuildFromDeploymentBlockTested, checks, blockers, "rebuild_from_deployment_block_tested");
  pushEvidenceResult(input.reorgPolicyDocumented, checks, blockers, "reorg_policy_documented");
  pushEvidenceResult(input.cursorBackupRestoreVerified, checks, blockers, "cursor_backup_restore_verified");
  pushEvidenceResult(input.verifiedCacheRebuildTested, checks, blockers, "verified_cache_rebuild_tested");
  pushEvidenceResult(input.apiHealthChecksConfigured, checks, blockers, "api_health_checks_configured");
  pushEvidenceResult(input.rateLimitingConfigured, checks, blockers, "rate_limiting_configured");
  pushEvidenceResult(input.monitoringAndAlertingConfigured, checks, blockers, "monitoring_and_alerting_configured");
  pushEvidenceResult(input.reindexTestPassed, checks, blockers, "reindex_test_passed");
  pushEvidenceResult(input.diffApiMatchesFixtureState, checks, blockers, "diff_api_matches_fixture_state");
  pushEvidenceResult(input.clientSyncHashValidationPassed, checks, blockers, "client_sync_hash_validation_passed");
  pushEvidenceResult(input.noPrivateRpcKeysInClientBundles, checks, blockers, "no_private_rpc_keys_in_client_bundles");

  return finalizeDeploymentEvidenceReport({
    schemaVersion: "phase08.indexer.deployment_evidence.v1",
    authority: NON_CANONICAL_AUTHORITY,
    status: blockers.length === 0 ? "ready_for_deployment_rehearsal" : "blocked",
    checks,
    blockers,
    warnings,
    canonicalAuthority: false,
  });
}

export function computePhase08IndexerDeploymentEvidenceReportHash(
  report: Phase08IndexerDeploymentEvidenceReport | Omit<Phase08IndexerDeploymentEvidenceReport, "reportHash">,
): string {
  const payload = { ...report } as Partial<Phase08IndexerDeploymentEvidenceReport>;
  delete payload.reportHash;
  return stableHash(payload);
}

function normalizeMarkdown(markdown: string): string {
  return markdown.toLowerCase().replace(/\s+/g, " ").trim();
}

function containsSecretMarker(markdown: string): boolean {
  return ["private_key", "seed phrase", "seed_phrase", "mnemonic", "bearer "].some((marker) =>
    markdown.includes(marker),
  );
}

function pushEvidenceResult(
  present: boolean,
  checks: string[],
  blockers: string[],
  code: string,
): void {
  if (present) checks.push(code);
  else blockers.push(`${code}_missing`);
}

function finalizeOperationsReadinessReport(
  report: Omit<Phase08IndexerOperationsReadinessReport, "reportHash">,
): Phase08IndexerOperationsReadinessReport {
  return {
    ...report,
    reportHash: computePhase08IndexerOperationsReadinessReportHash(report),
  };
}

function finalizeDeploymentEvidenceReport(
  report: Omit<Phase08IndexerDeploymentEvidenceReport, "reportHash">,
): Phase08IndexerDeploymentEvidenceReport {
  return {
    ...report,
    reportHash: computePhase08IndexerDeploymentEvidenceReportHash(report),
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
        .map(([key, entry]) => [key, canonicalize(entry)]),
    );
  }
  return value;
}
