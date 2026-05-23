export interface Phase17GovernanceSubmissionDraft {
  proposalTitle: string;
  contentPackId: string;
  manifestHash: string;
  validationReportHash: string;
  requestedAction: 'submit_for_review' | 'request_activation' | 'request_supersession';
}

export function buildSubmissionDraft(input: Phase17GovernanceSubmissionDraft): Phase17GovernanceSubmissionDraft {
  if (!input.manifestHash || !input.validationReportHash) {
    throw new Error('Manifest hash and validation report hash are required before governance submission.');
  }
  return input;
}
