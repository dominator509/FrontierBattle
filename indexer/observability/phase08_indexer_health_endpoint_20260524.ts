import type {
  Phase08IndexerHealthReport,
  Phase08IndexerHealthStatus,
} from "./phase08_indexer_health_monitor_20260523";

export const PHASE08_INDEXER_HEALTH_PATH = "/phase08/indexer/health";

export interface Phase08IndexerHealthHttpRequest {
  method: string;
  path: string;
}

export interface Phase08IndexerHealthProvider {
  getHealthReport(): Phase08IndexerHealthReport | Promise<Phase08IndexerHealthReport>;
}

export interface Phase08IndexerHealthHttpResponse {
  statusCode: number;
  headers: Record<string, string>;
  body: Phase08IndexerHealthResponseBody | Phase08IndexerHealthErrorBody;
}

export interface Phase08IndexerHealthResponseBody {
  authority: "non_canonical_indexer_health_endpoint";
  endpoint: typeof PHASE08_INDEXER_HEALTH_PATH;
  status: Phase08IndexerHealthStatus;
  readyForTraffic: boolean;
  endpointLatencyMs: number;
  report: Phase08IndexerHealthReport;
}

export interface Phase08IndexerHealthErrorBody {
  authority: "non_canonical_indexer_health_endpoint";
  endpoint: typeof PHASE08_INDEXER_HEALTH_PATH;
  ok: false;
  errors: string[];
}

export class Phase08IndexerHealthEndpoint {
  private readonly provider: Phase08IndexerHealthProvider;
  private readonly now: () => number;

  constructor(provider: Phase08IndexerHealthProvider, now: () => number = Date.now) {
    this.provider = provider;
    this.now = now;
  }

  async handle(request: Phase08IndexerHealthHttpRequest): Promise<Phase08IndexerHealthHttpResponse> {
    if (request.path !== PHASE08_INDEXER_HEALTH_PATH) {
      return this.error(404, ["phase08_indexer_health_endpoint_not_found"]);
    }
    if (request.method.toUpperCase() !== "GET") {
      return this.error(405, ["phase08_indexer_health_requires_get"]);
    }

    const startedAt = this.now();
    const report = await this.provider.getHealthReport();
    const endpointLatencyMs = Math.max(0, this.now() - startedAt);
    const readyForTraffic = report.status === "healthy" || report.status === "degraded";

    return {
      statusCode: readyForTraffic ? 200 : 503,
      headers: this.headers(),
      body: {
        authority: "non_canonical_indexer_health_endpoint",
        endpoint: PHASE08_INDEXER_HEALTH_PATH,
        status: report.status,
        readyForTraffic,
        endpointLatencyMs,
        report,
      },
    };
  }

  isCanonicalAuthority(): false {
    return false;
  }

  private error(statusCode: number, errors: string[]): Phase08IndexerHealthHttpResponse {
    return {
      statusCode,
      headers: this.headers(),
      body: {
        authority: "non_canonical_indexer_health_endpoint",
        endpoint: PHASE08_INDEXER_HEALTH_PATH,
        ok: false,
        errors,
      },
    };
  }

  private headers(): Record<string, string> {
    return {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "x-phase08-authority": "non_canonical_indexer_health_endpoint",
      "x-canonical-authority": "false",
    };
  }
}
