import {
  Phase08ClientSyncApi,
  type Phase08ClientSyncRequest,
  type Phase08ClientSyncResponse,
} from "./phase08_client_sync_api_20260521";

export const PHASE08_VERIFIED_CANON_SYNC_PATH = "/phase08/verified-canon/sync";

export interface Phase08VerifiedCanonSyncHttpRequest {
  method: string;
  path: string;
  body?: unknown;
}

export interface Phase08VerifiedCanonSyncHttpResponse {
  statusCode: number;
  headers: Record<string, string>;
  body: Phase08VerifiedCanonSyncResponseBody | Phase08VerifiedCanonSyncErrorBody;
}

export interface Phase08VerifiedCanonSyncResponseBody {
  authority: "non_canonical_indexer_api";
  endpoint: typeof PHASE08_VERIFIED_CANON_SYNC_PATH;
  response: Phase08ClientSyncResponse;
}

export interface Phase08VerifiedCanonSyncErrorBody {
  authority: "non_canonical_indexer_api";
  endpoint: typeof PHASE08_VERIFIED_CANON_SYNC_PATH;
  ok: false;
  errors: string[];
}

export class Phase08VerifiedCanonSyncEndpoint {
  private readonly api: Phase08ClientSyncApi;

  constructor(api: Phase08ClientSyncApi) {
    this.api = api;
  }

  handle(request: Phase08VerifiedCanonSyncHttpRequest): Phase08VerifiedCanonSyncHttpResponse {
    if (request.path !== PHASE08_VERIFIED_CANON_SYNC_PATH) {
      return this.error(404, ["phase08_verified_canon_sync_endpoint_not_found"]);
    }
    if (request.method.toUpperCase() !== "POST") {
      return this.error(405, ["phase08_verified_canon_sync_requires_post"]);
    }

    const parsed = parseSyncRequestBody(request.body);
    if (!parsed.ok) return this.error(400, parsed.errors);

    const response = this.api.getSync(parsed.request);
    return {
      statusCode: response.ok ? 200 : 400,
      headers: this.headers(),
      body: {
        authority: "non_canonical_indexer_api",
        endpoint: PHASE08_VERIFIED_CANON_SYNC_PATH,
        response,
      },
    };
  }

  isCanonicalAuthority(): false {
    return false;
  }

  private error(statusCode: number, errors: string[]): Phase08VerifiedCanonSyncHttpResponse {
    return {
      statusCode,
      headers: this.headers(),
      body: {
        authority: "non_canonical_indexer_api",
        endpoint: PHASE08_VERIFIED_CANON_SYNC_PATH,
        ok: false,
        errors,
      },
    };
  }

  private headers(): Record<string, string> {
    return {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "x-phase08-authority": "non_canonical_indexer_api",
      "x-canonical-authority": "false",
    };
  }
}

type ParsedSyncRequest =
  | { ok: true; request: Phase08ClientSyncRequest }
  | { ok: false; errors: string[] };

function parseSyncRequestBody(body: unknown): ParsedSyncRequest {
  const value = typeof body === "string" ? parseJsonObject(body) : body;
  if (value instanceof Error) {
    return { ok: false, errors: ["phase08_verified_canon_sync_body_must_be_json"] };
  }
  if (!isRecord(value)) {
    return { ok: false, errors: ["phase08_verified_canon_sync_body_must_be_object"] };
  }

  const request: Phase08ClientSyncRequest = {
    clientVersion: stringValue(value.clientVersion),
    schemaVersion: stringValue(value.schemaVersion),
    localCanonVersion: stringValue(value.localCanonVersion),
    chainId: numberValue(value.chainId),
    walletAddress: optionalStringValue(value.walletAddress),
    requestedZoneId: optionalStringValue(value.requestedZoneId),
  };

  const errors: string[] = [];
  if (!request.clientVersion) errors.push("clientVersion is required");
  if (!request.schemaVersion) errors.push("schemaVersion is required");
  if (!Number.isInteger(request.chainId) || request.chainId <= 0) {
    errors.push("chainId must be a positive integer");
  }

  return errors.length > 0 ? { ok: false, errors } : { ok: true, request };
}

function parseJsonObject(body: string): unknown {
  try {
    return JSON.parse(body) as unknown;
  } catch (error) {
    return error instanceof Error ? error : new Error("Invalid JSON");
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function stringValue(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function optionalStringValue(value: unknown): string | undefined {
  return typeof value === "string" && value.length > 0 ? value : undefined;
}

function numberValue(value: unknown): number {
  if (typeof value === "number") return value;
  if (typeof value === "string" && value.trim() !== "") return Number(value);
  return Number.NaN;
}
