/** Phase 13 proposal validator scaffold. Not production-ready. */
const allowedStatuses = new Set(['draft','packaged','submitted','validated','review','voting','approved','rejected','appealed','timelocked']);
const forbiddenAtSubmission = new Set(['active','paused','deprecated','superseded','migrated']);

export interface Phase13ValidationFinding {
  severity: 'error' | 'warning';
  code: string;
  message: string;
}

export function validatePhase13Proposal(input: any): Phase13ValidationFinding[] {
  const findings: Phase13ValidationFinding[] = [];
  if (input?.schema_version !== 'phase13.20260521') findings.push({ severity:'error', code:'SCHEMA_VERSION', message:'Invalid Phase 13 schema version.' });
  if (!input?.proposal_id) findings.push({ severity:'error', code:'PROPOSAL_ID', message:'Missing proposal_id.' });
  if (!input?.content_package_hash) findings.push({ severity:'error', code:'PACKAGE_HASH', message:'Missing content_package_hash.' });
  if (forbiddenAtSubmission.has(input?.status)) findings.push({ severity:'error', code:'SELF_CANONIZATION', message:'Proposal cannot self-declare active/canonical status.' });
  if (!allowedStatuses.has(input?.status)) findings.push({ severity:'error', code:'STATUS', message:'Invalid pre-activation status.' });
  if (!Array.isArray(input?.risk_disclosures)) findings.push({ severity:'warning', code:'RISK_DISCLOSURES', message:'Risk disclosures should be explicit.' });
  if (!Array.isArray(input?.rollback_plan) || input.rollback_plan.length === 0) findings.push({ severity:'error', code:'ROLLBACK_PLAN', message:'Rollback/deprecation plan is required.' });
  return findings;
}
