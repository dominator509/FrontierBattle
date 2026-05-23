export interface Phase17ValidationFinding {
  severity: 'info' | 'warning' | 'error';
  code: string;
  message: string;
}

export interface Phase17ValidationReport {
  contentPackId: string;
  schemaVersion: string;
  canSubmitProposal: boolean;
  findings: Phase17ValidationFinding[];
}

export function validateCanonBoundary(contentPack: { canonStatus: string; declaresNoCanonicalEffect?: boolean }): Phase17ValidationFinding[] {
  const findings: Phase17ValidationFinding[] = [];
  if ((contentPack.canonStatus === 'local' || contentPack.canonStatus === 'draft') && !contentPack.declaresNoCanonicalEffect) {
    findings.push({ severity: 'error', code: 'LOCAL_CONTENT_MISSING_NON_CANON_WARNING', message: 'Local/draft content must declare no canonical effect.' });
  }
  return findings;
}
