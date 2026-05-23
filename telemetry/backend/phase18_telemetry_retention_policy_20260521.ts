export interface Phase18RetentionPolicy {
  rawReportDays: number;
  groupedSummaryDays: number;
  allowUserDeletionRequest: boolean;
  publishSanitizedIncidentReportsOnly: boolean;
}

export const defaultPhase18RetentionPolicy: Phase18RetentionPolicy = {
  rawReportDays: 30,
  groupedSummaryDays: 365,
  allowUserDeletionRequest: true,
  publishSanitizedIncidentReportsOnly: true,
};
