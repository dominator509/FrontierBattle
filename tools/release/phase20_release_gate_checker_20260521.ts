// Phase 20 scaffold only. Compiled locally, but not production release authority.
import { createHash } from 'node:crypto';

export type Phase20GateInput = {
  secretScanPassed: boolean;
  phase19RegressionPassed: boolean;
  phase20PackagingPassed: boolean;
  securityGatePassed: boolean;
  privacyGatePassed: boolean;
  signedManifestPresent: boolean;
  criticalFindingsOpen: number;
};

export function evaluatePhase20ReleaseGates(input: Phase20GateInput): { passed: boolean; blockers: string[] } {
  const blockers: string[] = [];
  if (!input.secretScanPassed) blockers.push('secret_scan_failed');
  if (!input.phase19RegressionPassed) blockers.push('phase19_regression_failed');
  if (!input.phase20PackagingPassed) blockers.push('phase20_packaging_failed');
  if (!input.securityGatePassed) blockers.push('security_gate_failed');
  if (!input.privacyGatePassed) blockers.push('privacy_gate_failed');
  if (!input.signedManifestPresent) blockers.push('missing_signed_release_manifest');
  if (input.criticalFindingsOpen > 0) blockers.push('critical_findings_open');
  return { passed: blockers.length === 0, blockers };
}

export type Phase20CiCdEvidenceInput = {
  workflowText: string;
  remoteRunEvidencePresent: boolean;
  runnerHardeningPolicyPresent: boolean;
  managedSecretStoragePresent: boolean;
  externalScanOrAuditIntegrationPresent: boolean;
  executedPlatformExportsPresent: boolean;
  signedArtifactEvidencePresent: boolean;
  deploymentApprovalPresent: boolean;
};

export type Phase20CiCdEvidenceReport = {
  schemaVersion: 'phase20.cicd_evidence.v1';
  authority: 'non_canonical_cicd_evidence_gate';
  reportHash: string;
  status: 'passed' | 'blocked';
  checks: string[];
  blockers: string[];
  warnings: string[];
  canonicalAuthority: false;
};

const REQUIRED_PHASE20_WORKFLOW_TERMS = [
  'permissions:',
  'contents: read',
  'FORCE_JAVASCRIPT_ACTIONS_TO_NODE24: true',
  'actions/checkout@v6',
  'actions/setup-node@v6',
  'actions/setup-python@v6',
  'node-version: 24',
  'npm ci',
  'npm run validate:phase06-21',
  'npm run typecheck',
  'npm test',
  'npm run test:secrets',
  'npm run test:managed-secrets',
  'npm run test:external-audit',
  'npm run build:contracts',
  'npm run test:contracts',
  'npm run test:contracts:gas',
  'npm run deploy:contracts:dry-run',
  'npm run test:godot:phase',
  'npm run build:godot:headless',
  'npm run test:exports',
  'npm run test:export-execution',
  'npm run test:signed-artifacts',
] as const;

export function isPhase20CiCdEvidenceCanonicalAuthority(): false {
  return false;
}

export function computePhase20CiCdEvidenceReportHash(
  report: Phase20CiCdEvidenceReport | Omit<Phase20CiCdEvidenceReport, 'reportHash'>,
): string {
  const payload = { ...report } as Partial<Phase20CiCdEvidenceReport>;
  delete payload.reportHash;
  return stableHash(payload);
}

export function evaluatePhase20CiCdEvidence(input: Phase20CiCdEvidenceInput): Phase20CiCdEvidenceReport {
  const checks: string[] = [];
  const blockers: string[] = [];
  const warnings = ['cicd_evidence_gate_is_not_release_approval'];

  const missingWorkflowTerms = REQUIRED_PHASE20_WORKFLOW_TERMS.filter((term) => !input.workflowText.includes(term));
  if (missingWorkflowTerms.length === 0) {
    checks.push('phase20_workflow_scaffold_contains_required_local_gates');
  } else {
    blockers.push(...missingWorkflowTerms.map((term) => `missing_phase20_workflow_term:${term}`));
  }

  if (input.remoteRunEvidencePresent) {
    checks.push('remote_ci_execution_evidence_present');
  } else {
    blockers.push('remote_ci_execution_evidence_missing');
  }

  if (input.runnerHardeningPolicyPresent) {
    checks.push('runner_hardening_policy_present');
  } else {
    blockers.push('runner_hardening_policy_missing');
  }

  if (input.managedSecretStoragePresent) {
    checks.push('managed_secret_storage_present');
  } else {
    blockers.push('managed_secret_storage_missing');
  }

  if (input.externalScanOrAuditIntegrationPresent) {
    checks.push('external_scan_or_audit_integration_present');
  } else {
    blockers.push('external_scan_or_audit_integration_missing');
  }

  if (input.executedPlatformExportsPresent) {
    checks.push('executed_platform_exports_present');
  } else {
    blockers.push('executed_platform_exports_missing');
  }

  if (input.signedArtifactEvidencePresent) {
    checks.push('signed_artifact_evidence_present');
  } else {
    blockers.push('signed_artifact_evidence_missing');
  }

  if (input.deploymentApprovalPresent) {
    checks.push('deployment_approval_present');
  } else {
    blockers.push('deployment_approval_missing');
  }

  return finalizePhase20CiCdEvidenceReport({
    schemaVersion: 'phase20.cicd_evidence.v1',
    authority: 'non_canonical_cicd_evidence_gate',
    status: blockers.length === 0 ? 'passed' : 'blocked',
    checks,
    blockers,
    warnings,
    canonicalAuthority: false,
  });
}

export type Phase21ProductionEvidenceInput = {
  gitRemoteConfigured: boolean;
  remoteCiRunHistoryPresent: boolean;
  liveRpcCredentialsPresent: boolean;
  baseSepoliaDeploymentExecuted: boolean;
  sourceVerificationCompleted: boolean;
  deployedDatabaseDryRunCompleted: boolean;
  hostedServiceDeploymentPresent: boolean;
  deployedMonitoringAlertingPresent: boolean;
  productionDrRestoreCompleted: boolean;
  formalGasReviewCompleted: boolean;
  governanceTimelockReviewCompleted: boolean;
  externalAuditCompleted: boolean;
  signingSecretsManaged: boolean;
  signedArtifactsProduced: boolean;
  platformExportsExecuted: boolean;
  godotWebEvidenceBundlePresent: boolean;
  webBrowserMatrixSmokePresent: boolean;
  desktopInstallerSmokeEvidencePresent: boolean;
  mobileStoreReadinessEvidencePresent: boolean;
  manifestTrustEvidencePresent: boolean;
  platformExportEvidenceBundlePresent: boolean;
  platformPromotionEvidencePresent: boolean;
  promotionPipelineEvidencePresent: boolean;
  releaseApprovalsPresent: boolean;
  platformLegalSecurityPrivacyApprovalsPresent: boolean;
};

export type Phase21ProductionEvidenceReport = {
  schemaVersion: 'phase21.production_evidence.v1';
  authority: 'non_canonical_production_evidence_gate';
  reportHash: string;
  status: 'ready_for_release_review' | 'blocked';
  checks: string[];
  blockers: string[];
  warnings: string[];
  canonicalAuthority: false;
};

const PHASE21_PRODUCTION_EVIDENCE_CODES: Record<keyof Phase21ProductionEvidenceInput, string> = {
  gitRemoteConfigured: 'git_remote_configured',
  remoteCiRunHistoryPresent: 'remote_ci_run_history_present',
  liveRpcCredentialsPresent: 'live_rpc_credentials_present',
  baseSepoliaDeploymentExecuted: 'base_sepolia_deployment_executed',
  sourceVerificationCompleted: 'source_verification_completed',
  deployedDatabaseDryRunCompleted: 'deployed_database_dry_run_completed',
  hostedServiceDeploymentPresent: 'hosted_service_deployment_present',
  deployedMonitoringAlertingPresent: 'deployed_monitoring_alerting_present',
  productionDrRestoreCompleted: 'production_dr_restore_completed',
  formalGasReviewCompleted: 'formal_gas_review_completed',
  governanceTimelockReviewCompleted: 'governance_timelock_review_completed',
  externalAuditCompleted: 'external_audit_completed',
  signingSecretsManaged: 'signing_secrets_managed',
  signedArtifactsProduced: 'signed_artifacts_produced',
  platformExportsExecuted: 'platform_exports_executed',
  godotWebEvidenceBundlePresent: 'godot_web_evidence_bundle_present',
  webBrowserMatrixSmokePresent: 'web_browser_matrix_smoke_present',
  desktopInstallerSmokeEvidencePresent: 'desktop_installer_smoke_evidence_present',
  mobileStoreReadinessEvidencePresent: 'mobile_store_readiness_evidence_present',
  manifestTrustEvidencePresent: 'manifest_trust_evidence_present',
  platformExportEvidenceBundlePresent: 'platform_export_evidence_bundle_present',
  platformPromotionEvidencePresent: 'platform_promotion_evidence_present',
  promotionPipelineEvidencePresent: 'promotion_pipeline_evidence_present',
  releaseApprovalsPresent: 'release_approvals_present',
  platformLegalSecurityPrivacyApprovalsPresent: 'platform_legal_security_privacy_approvals_present',
};

export function isPhase21ProductionEvidenceCanonicalAuthority(): false {
  return false;
}

export function computePhase21ProductionEvidenceReportHash(
  report: Phase21ProductionEvidenceReport | Omit<Phase21ProductionEvidenceReport, 'reportHash'>,
): string {
  const payload = { ...report } as Partial<Phase21ProductionEvidenceReport>;
  delete payload.reportHash;
  return stableHash(payload);
}

export function evaluatePhase21ProductionEvidenceReadiness(
  input: Phase21ProductionEvidenceInput,
): Phase21ProductionEvidenceReport {
  const checks: string[] = [];
  const blockers: string[] = [];
  const warnings = ['production_evidence_gate_is_not_release_approval'];

  for (const [key, code] of Object.entries(PHASE21_PRODUCTION_EVIDENCE_CODES) as Array<[
    keyof Phase21ProductionEvidenceInput,
    string,
  ]>) {
    if (input[key]) checks.push(code);
    else blockers.push(`${code}_missing`);
  }

  return finalizePhase21ProductionEvidenceReport({
    schemaVersion: 'phase21.production_evidence.v1',
    authority: 'non_canonical_production_evidence_gate',
    status: blockers.length === 0 ? 'ready_for_release_review' : 'blocked',
    checks,
    blockers,
    warnings,
    canonicalAuthority: false,
  });
}

function finalizePhase20CiCdEvidenceReport(
  report: Omit<Phase20CiCdEvidenceReport, 'reportHash'>,
): Phase20CiCdEvidenceReport {
  return {
    ...report,
    reportHash: computePhase20CiCdEvidenceReportHash(report),
  };
}

function finalizePhase21ProductionEvidenceReport(
  report: Omit<Phase21ProductionEvidenceReport, 'reportHash'>,
): Phase21ProductionEvidenceReport {
  return {
    ...report,
    reportHash: computePhase21ProductionEvidenceReportHash(report),
  };
}

function stableHash(value: unknown): string {
  return `sha256:${createHash('sha256').update(JSON.stringify(canonicalize(value))).digest('hex')}`;
}

function canonicalize(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(canonicalize);
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>)
        .sort(([left], [right]) => left.localeCompare(right))
        .map(([key, entry]) => [key, canonicalize(entry)]),
    );
  }
  return value;
}
