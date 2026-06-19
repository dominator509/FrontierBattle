import { createHash } from "node:crypto";
import {
  PHASE08_VERIFIED_CANON_SYNC_PATH,
  type Phase08VerifiedCanonSyncEndpoint,
  type Phase08VerifiedCanonSyncHttpRequest,
  type Phase08VerifiedCanonSyncHttpResponse,
} from "../api/phase08_verified_canon_sync_endpoint_20260524";
import {
  PHASE09_GUI_MANIFEST_STATUS_PATH,
  type Phase09GuiManifestStatusEndpoint,
  type Phase09GuiManifestStatusHttpRequest,
  type Phase09GuiManifestStatusHttpResponse,
} from "../api/phase09_gui_manifest_status_endpoint_20260607";
import {
  PHASE08_INDEXER_HEALTH_PATH,
  type Phase08IndexerHealthEndpoint,
  type Phase08IndexerHealthHttpRequest,
  type Phase08IndexerHealthHttpResponse,
} from "../observability/phase08_indexer_health_endpoint_20260524";
import {
  PHASE21_ECONOMY_BALANCE_PATH,
  PHASE21_SETTLEMENT_SYNC_PATH,
  type Phase21SettlementSyncEndpoint,
  type Phase21SettlementSyncHttpRequest,
  type Phase21SettlementSyncHttpResponse,
} from "../api/phase21_settlement_sync_endpoint_20260531";
import {
  PHASE21_TITLES_BY_OWNER_PATH,
  PHASE21_TITLE_GET_PATH,
  type Phase21TitleSyncEndpoint,
  type Phase21TitleSyncHttpRequest,
  type Phase21TitleSyncHttpResponse,
} from "../api/phase21_title_sync_endpoint_20260604";
import {
  PHASE13_GOVERNANCE_PROPOSAL_PATH,
  PHASE13_GOVERNANCE_SYNC_PATH,
  PHASE13_GOVERNANCE_VOTES_PATH,
  type Phase13GovernanceSyncEndpoint,
  type Phase13GovernanceSyncHttpRequest,
  type Phase13GovernanceSyncHttpResponse,
} from "../api/phase13_governance_sync_endpoint_20260608";
import {
  computePhase08IndexerRuntimeConfigReportHash,
  evaluatePhase08IndexerRuntimeConfig,
  type Phase08IndexerRuntimeConfigReport,
} from "./phase08_indexer_runtime_config_20260524";

const NON_CANONICAL_AUTHORITY = "non_canonical_indexer_service_runtime";

export type Phase08IndexerServiceRuntimeStatus = "ready_for_dry_run" | "blocked";
export type Phase08IndexerServiceRuntimeRequest =
  | Phase08VerifiedCanonSyncHttpRequest
  | Phase09GuiManifestStatusHttpRequest
  | Phase08IndexerHealthHttpRequest
  | Phase21SettlementSyncHttpRequest
  | Phase21TitleSyncHttpRequest
  | Phase13GovernanceSyncHttpRequest;
export type Phase08IndexerServiceRuntimeResponse =
  | Phase08VerifiedCanonSyncHttpResponse
  | Phase09GuiManifestStatusHttpResponse
  | Phase08IndexerHealthHttpResponse
  | Phase21SettlementSyncHttpResponse
  | Phase21TitleSyncHttpResponse
  | Phase13GovernanceSyncHttpResponse
  | Phase08IndexerServiceRuntimeErrorResponse;

export interface Phase08IndexerServiceRuntimeOptions {
  env: Record<string, string | undefined>;
  syncEndpoint: Phase08VerifiedCanonSyncEndpoint;
  guiManifestStatusEndpoint: Phase09GuiManifestStatusEndpoint;
  healthEndpoint: Phase08IndexerHealthEndpoint;
  settlementEndpoint: Phase21SettlementSyncEndpoint;
  titleEndpoint: Phase21TitleSyncEndpoint;
  governanceEndpoint: Phase13GovernanceSyncEndpoint;
}

export interface Phase08IndexerServiceRuntimeReport {
  schemaVersion: "phase08.indexer.service_runtime.v1";
  authority: typeof NON_CANONICAL_AUTHORITY;
  status: Phase08IndexerServiceRuntimeStatus;
  runtimeConfig: Phase08IndexerRuntimeConfigReport;
  mountedRoutes: readonly string[];
  blockers: string[];
  warnings: string[];
  reportHash: string;
}

export function computePhase08IndexerServiceRuntimeReportHash(
  report: Phase08IndexerServiceRuntimeReport | Omit<Phase08IndexerServiceRuntimeReport, "reportHash">,
): string {
  const unsigned = { ...report } as Partial<Phase08IndexerServiceRuntimeReport>;
  delete unsigned.reportHash;
  return stableHash(unsigned);
}

export interface Phase08IndexerServiceRuntimeErrorResponse {
  statusCode: number;
  headers: Record<string, string>;
  body: {
    authority: typeof NON_CANONICAL_AUTHORITY;
    ok: false;
    errors: string[];
  };
}

export class Phase08IndexerServiceRuntime {
  private readonly runtimeConfig: Phase08IndexerRuntimeConfigReport;
  private readonly mountedRoutes = [
    PHASE08_VERIFIED_CANON_SYNC_PATH,
    PHASE09_GUI_MANIFEST_STATUS_PATH,
    PHASE08_INDEXER_HEALTH_PATH,
    PHASE21_SETTLEMENT_SYNC_PATH,
    PHASE21_ECONOMY_BALANCE_PATH,
    PHASE21_TITLE_GET_PATH,
    PHASE21_TITLES_BY_OWNER_PATH,
    PHASE13_GOVERNANCE_SYNC_PATH,
    PHASE13_GOVERNANCE_PROPOSAL_PATH,
    PHASE13_GOVERNANCE_VOTES_PATH,
  ] as const;

  constructor(private readonly options: Phase08IndexerServiceRuntimeOptions) {
    this.runtimeConfig = evaluatePhase08IndexerRuntimeConfig(options.env);
  }

  startupReport(): Phase08IndexerServiceRuntimeReport {
    return finalizePhase08IndexerServiceRuntimeReport({
      schemaVersion: "phase08.indexer.service_runtime.v1",
      authority: NON_CANONICAL_AUTHORITY,
      status: this.runtimeConfig.status,
      runtimeConfig: this.runtimeConfig,
      mountedRoutes: this.mountedRoutes,
      blockers: [...this.runtimeConfig.blockers],
      warnings: [...this.runtimeConfig.warnings],
    });
  }

  async handle(request: Phase08IndexerServiceRuntimeRequest): Promise<Phase08IndexerServiceRuntimeResponse> {
    if (this.runtimeConfig.status === "blocked") {
      return this.error(503, this.runtimeConfig.blockers);
    }
    if (request.path === PHASE08_VERIFIED_CANON_SYNC_PATH) {
      return this.options.syncEndpoint.handle(request as Phase08VerifiedCanonSyncHttpRequest);
    }
    if (request.path === PHASE09_GUI_MANIFEST_STATUS_PATH) {
      return this.options.guiManifestStatusEndpoint.handle(request as Phase09GuiManifestStatusHttpRequest);
    }
    if (request.path === PHASE08_INDEXER_HEALTH_PATH) {
      return this.options.healthEndpoint.handle(request as Phase08IndexerHealthHttpRequest);
    }
    if (request.path === PHASE21_SETTLEMENT_SYNC_PATH || request.path === PHASE21_ECONOMY_BALANCE_PATH) {
      return this.options.settlementEndpoint.handle(request as Phase21SettlementSyncHttpRequest);
    }
    if (request.path === PHASE21_TITLE_GET_PATH || request.path === PHASE21_TITLES_BY_OWNER_PATH) {
      return this.options.titleEndpoint.handle(request as Phase21TitleSyncHttpRequest);
    }
    if (
      request.path === PHASE13_GOVERNANCE_SYNC_PATH ||
      request.path === PHASE13_GOVERNANCE_PROPOSAL_PATH ||
      request.path === PHASE13_GOVERNANCE_VOTES_PATH
    ) {
      return this.options.governanceEndpoint.handle(request as Phase13GovernanceSyncHttpRequest);
    }
    return this.error(404, ["phase08_indexer_service_route_not_found"]);
  }

  isCanonicalAuthority(): false {
    return false;
  }

  private error(statusCode: number, errors: string[]): Phase08IndexerServiceRuntimeErrorResponse {
    return {
      statusCode,
      headers: {
        "content-type": "application/json; charset=utf-8",
        "cache-control": "no-store",
        "x-phase08-authority": NON_CANONICAL_AUTHORITY,
        "x-canonical-authority": "false",
      },
      body: {
        authority: NON_CANONICAL_AUTHORITY,
        ok: false,
        errors,
      },
    };
  }
}

function finalizePhase08IndexerServiceRuntimeReport(
  report: Omit<Phase08IndexerServiceRuntimeReport, "reportHash">,
): Phase08IndexerServiceRuntimeReport {
  if (report.runtimeConfig.reportHash !== computePhase08IndexerRuntimeConfigReportHash(report.runtimeConfig)) {
    return {
      ...report,
      blockers: [...report.blockers, "phase08_runtime_config_report_hash_mismatch"],
      reportHash: computePhase08IndexerServiceRuntimeReportHash({
        ...report,
        blockers: [...report.blockers, "phase08_runtime_config_report_hash_mismatch"],
      }),
    };
  }
  return {
    ...report,
    reportHash: computePhase08IndexerServiceRuntimeReportHash(report),
  };
}

function stableHash(value: unknown): string {
  return `sha256:${createHash("sha256").update(stableJson(value)).digest("hex")}`;
}

function stableJson(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(stableJson).join(",")}]`;
  if (value && typeof value === "object") {
    return `{${Object.entries(value as Record<string, unknown>)
      .filter(([, entry]) => entry !== undefined)
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([key, entry]) => `${JSON.stringify(key)}:${stableJson(entry)}`)
      .join(",")}}`;
  }
  return JSON.stringify(value);
}
