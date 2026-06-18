import { createHash } from "node:crypto";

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

export interface Phase18TelemetryAdminAccessPolicy {
  viewerRole: "developer" | "privacy_admin" | "security_reviewer" | "support" | "public";
  allowedClassifications: readonly string[];
  allowRawMessages: boolean;
  allowAttachmentMetadata: boolean;
  allowPrivacyRequestActions: boolean;
}

export interface Phase18TelemetrySymbolArtifact {
  appVersion: string;
  platform: string;
  artifactHash: string;
  sourceMapHash?: string;
  uploaded: boolean;
}

export function computePhase18TelemetrySymbolSourceMapHash(artifact: Phase18TelemetrySymbolArtifact): string {
  return stableHash({
    schemaVersion: "phase18.telemetry_symbol_source_map_ref.v1",
    appVersion: artifact.appVersion,
    platform: artifact.platform,
    uploaded: artifact.uploaded,
  });
}

export function computePhase18TelemetrySymbolArtifactHash(artifact: Phase18TelemetrySymbolArtifact): string {
  return stableHash({
    schemaVersion: "phase18.telemetry_symbol_artifact_ref.v1",
    appVersion: artifact.appVersion,
    platform: artifact.platform,
    sourceMapHash: artifact.sourceMapHash,
    uploaded: artifact.uploaded,
  });
}

export interface Phase18TelemetryPrivacyRequestQueueItem {
  requestId: string;
  requestType: "deletion" | "export";
  subjectHash: string;
  status: "ready_for_processing" | "blocked" | "completed";
  blockers?: readonly string[];
}

export interface Phase18TelemetryAdminAccessLogEntry {
  viewerIdHash: string;
  viewerRole: string;
  action: string;
  generatedAtUnix: number;
}

export interface Phase18TelemetryAdminDashboardInput {
  groupedCrashes: readonly Phase18GroupedCrashSummary[];
  filter: Phase18TelemetryDashboardFilter;
  accessPolicy: Phase18TelemetryAdminAccessPolicy;
  symbolArtifacts: readonly Phase18TelemetrySymbolArtifact[];
  privacyRequests: readonly Phase18TelemetryPrivacyRequestQueueItem[];
  accessLog: readonly Phase18TelemetryAdminAccessLogEntry[];
  generatedAtUnix: number;
}

export interface Phase18TelemetryAdminDashboardView {
  schemaVersion: "phase18.telemetry.admin_dashboard_view.v1";
  authority: "non_canonical_telemetry_admin_dashboard";
  status: "ready_for_local_admin_review" | "blocked";
  generatedAtUnix: number;
  filter: Phase18TelemetryDashboardFilter;
  checks: string[];
  blockers: string[];
  visibleGroups: Phase18GroupedCrashSummary[];
  hiddenGroupCount: number;
  symbolCoverage: {
    ready: boolean;
    uploadedArtifactCount: number;
    missingVersions: string[];
    invalidArtifacts: string[];
  };
  privacyRequestQueue: {
    readyCount: number;
    blockedCount: number;
    completedCount: number;
  };
  rawMessagesVisible: false;
  attachmentMetadataVisible: boolean;
  settlementAuthority: false;
}

export function buildPhase18TelemetryAdminDashboardView(
  input: Phase18TelemetryAdminDashboardInput,
): Phase18TelemetryAdminDashboardView {
  const checks: string[] = [];
  const blockers: string[] = [];

  if (input.accessPolicy.viewerRole === "public") {
    blockers.push("admin_dashboard_public_role_forbidden");
  } else {
    checks.push("admin_dashboard_role_restricted");
  }
  if (input.accessPolicy.allowRawMessages) blockers.push("admin_dashboard_raw_messages_forbidden");
  else checks.push("admin_dashboard_raw_messages_hidden");
  if (input.accessPolicy.allowedClassifications.length > 0) checks.push("admin_dashboard_classification_scope_present");
  else blockers.push("admin_dashboard_classification_scope_missing");
  if (input.accessLog.length > 0) checks.push("admin_dashboard_access_logged");
  else blockers.push("admin_dashboard_access_log_missing");

  const visibleGroups = sortByImpact(
    input.groupedCrashes.filter((group) => {
      if (!input.accessPolicy.allowedClassifications.includes(group.classification)) return false;
      if (input.filter.classification && group.classification !== input.filter.classification) return false;
      if (input.filter.severity && group.severity !== input.filter.severity) return false;
      if (input.filter.appVersion && !group.affectedVersions.includes(input.filter.appVersion)) return false;
      if (input.filter.sinceUnix !== undefined && group.lastSeenUnix < input.filter.sinceUnix) return false;
      return true;
    }),
  );
  if (visibleGroups.length > 0) checks.push("admin_dashboard_groups_filtered");
  const hiddenGroupCount = input.groupedCrashes.length - visibleGroups.length;

  const symbolCoverage = buildSymbolCoverage(visibleGroups, input.symbolArtifacts);
  if (symbolCoverage.ready) checks.push("admin_dashboard_symbol_artifacts_ready");
  else {
    blockers.push(...symbolCoverage.missingVersions.map((version) => `admin_dashboard_symbol_artifact_missing:${version}`));
    blockers.push(...symbolCoverage.invalidArtifacts.map((reason) => `admin_dashboard_symbol_artifact_invalid:${reason}`));
  }

  const privacyRequestQueue = {
    readyCount: input.privacyRequests.filter((request) => request.status === "ready_for_processing").length,
    blockedCount: input.privacyRequests.filter((request) => request.status === "blocked").length,
    completedCount: input.privacyRequests.filter((request) => request.status === "completed").length,
  };
  if (input.accessPolicy.allowPrivacyRequestActions) checks.push("admin_dashboard_privacy_actions_role_gated");
  if (privacyRequestQueue.blockedCount > 0) blockers.push("admin_dashboard_privacy_request_blocked");
  if (privacyRequestQueue.readyCount + privacyRequestQueue.completedCount > 0) checks.push("admin_dashboard_privacy_queue_visible");

  return {
    schemaVersion: "phase18.telemetry.admin_dashboard_view.v1",
    authority: "non_canonical_telemetry_admin_dashboard",
    status: blockers.length === 0 ? "ready_for_local_admin_review" : "blocked",
    generatedAtUnix: input.generatedAtUnix,
    filter: input.filter,
    checks,
    blockers,
    visibleGroups,
    hiddenGroupCount,
    symbolCoverage,
    privacyRequestQueue,
    rawMessagesVisible: false,
    attachmentMetadataVisible: input.accessPolicy.allowAttachmentMetadata,
    settlementAuthority: false,
  };
}

export function isPhase18TelemetryAdminDashboardCanonicalAuthority(): false {
  return false;
}

function buildSymbolCoverage(
  groups: readonly Phase18GroupedCrashSummary[],
  artifacts: readonly Phase18TelemetrySymbolArtifact[],
): Phase18TelemetryAdminDashboardView["symbolCoverage"] {
  const requiredVersions = [...new Set(groups.flatMap((group) => group.affectedVersions))].sort();
  const uploadedVersions = new Set(
    artifacts
      .filter((artifact) => artifact.uploaded && validateSymbolArtifact(artifact).length === 0)
      .map((artifact) => artifact.appVersion),
  );
  const missingVersions = requiredVersions.filter((version) => !uploadedVersions.has(version));
  const invalidArtifacts = artifacts.flatMap((artifact) => validateSymbolArtifact(artifact));
  return {
    ready: missingVersions.length === 0 && invalidArtifacts.length === 0,
    uploadedArtifactCount: uploadedVersions.size,
    missingVersions,
    invalidArtifacts,
  };
}

function validateSymbolArtifact(artifact: Phase18TelemetrySymbolArtifact): string[] {
  const reasons: string[] = [];
  const prefix = `${artifact.appVersion || "missing_version"}:${artifact.platform || "missing_platform"}`;
  if (!artifact.uploaded) return reasons;
  if (!/^sha256:[a-f0-9]{64}$/.test(artifact.artifactHash ?? "")) {
    reasons.push(`${prefix}:artifact_hash_invalid`);
  } else if (artifact.artifactHash !== computePhase18TelemetrySymbolArtifactHash(artifact)) {
    reasons.push(`${prefix}:artifact_hash_mismatch`);
  }
  if (artifact.sourceMapHash !== undefined) {
    if (!/^sha256:[a-f0-9]{64}$/.test(artifact.sourceMapHash)) {
      reasons.push(`${prefix}:source_map_hash_invalid`);
    } else if (artifact.sourceMapHash !== computePhase18TelemetrySymbolSourceMapHash(artifact)) {
      reasons.push(`${prefix}:source_map_hash_mismatch`);
    }
  }
  return reasons;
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
        .map(([key, item]) => [key, canonicalize(item)]),
    );
  }
  return value;
}
