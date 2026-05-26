// Phase 20 scaffold only. Compiled locally, but not production release authority.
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
  status: 'passed' | 'blocked';
  checks: string[];
  blockers: string[];
  warnings: string[];
  canonicalAuthority: false;
};

const REQUIRED_PHASE20_WORKFLOW_TERMS = [
  'permissions:',
  'contents: read',
  'npm ci',
  'npm run validate:phase06-21',
  'npm run typecheck',
  'npm test',
  'npm run test:secrets',
  'npm run build:contracts',
  'npm run test:contracts',
  'npm run test:contracts:gas',
  'npm run deploy:contracts:dry-run',
  'npm run test:godot:phase',
  'npm run build:godot:headless',
  'npm run test:exports',
] as const;

export function isPhase20CiCdEvidenceCanonicalAuthority(): false {
  return false;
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

  return {
    schemaVersion: 'phase20.cicd_evidence.v1',
    authority: 'non_canonical_cicd_evidence_gate',
    status: blockers.length === 0 ? 'passed' : 'blocked',
    checks,
    blockers,
    warnings,
    canonicalAuthority: false,
  };
}
