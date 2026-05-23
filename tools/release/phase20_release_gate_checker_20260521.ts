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
