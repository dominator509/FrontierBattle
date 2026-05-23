export interface Phase18TelemetryDashboardFilter {
  severity?: string;
  classification?: string;
  appVersion?: string;
  contentPackId?: string;
  chainNetwork?: string;
  sinceUnix?: number;
}

export interface Phase18GroupedCrashSummary {
  groupKey: string;
  count: number;
  severity: string;
  classification: string;
  firstSeenUnix: number;
  lastSeenUnix: number;
  affectedVersions: string[];
}

export function sortByImpact(groups: Phase18GroupedCrashSummary[]): Phase18GroupedCrashSummary[] {
  return [...groups].sort((a, b) => b.count - a.count || b.lastSeenUnix - a.lastSeenUnix);
}
