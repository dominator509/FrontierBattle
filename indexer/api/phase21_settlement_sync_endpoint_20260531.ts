import type {
  Phase21IndexedEconomyBalance,
  Phase21SettlementIndexerDiff,
} from "../settlement/phase21_settlement_event_indexer_20260531";

export const PHASE21_SETTLEMENT_SYNC_PATH = "/phase21/settlement/sync";
export const PHASE21_ECONOMY_BALANCE_PATH = "/phase21/economy/balance";

export interface Phase21SettlementReadProvider {
  createSettlementDiff(fromVersion: string, chainId: number): Phase21SettlementIndexerDiff;
  getBalance(chainId: number, account: string, assetId: string): Phase21IndexedEconomyBalance | undefined;
}

export interface Phase21SettlementSyncHttpRequest {
  method: string;
  path: string;
  body?: unknown;
}

export interface Phase21SettlementSyncHttpResponse {
  statusCode: number;
  headers: Record<string, string>;
  body: Phase21SettlementSyncResponseBody | Phase21EconomyBalanceResponseBody | Phase21SettlementSyncErrorBody;
}

export interface Phase21SettlementSyncResponseBody {
  authority: "non_canonical_settlement_indexer_api";
  endpoint: typeof PHASE21_SETTLEMENT_SYNC_PATH;
  diff: Phase21SettlementIndexerDiff;
}

export interface Phase21EconomyBalanceResponseBody {
  authority: "non_canonical_settlement_indexer_api";
  endpoint: typeof PHASE21_ECONOMY_BALANCE_PATH;
  balance?: Phase21IndexedEconomyBalance;
  found: boolean;
  canonicalAuthority: false;
  warnings: string[];
}

export interface Phase21SettlementSyncErrorBody {
  authority: "non_canonical_settlement_indexer_api";
  endpoint: typeof PHASE21_SETTLEMENT_SYNC_PATH | typeof PHASE21_ECONOMY_BALANCE_PATH;
  ok: false;
  errors: string[];
}

export class Phase21SettlementSyncEndpoint {
  constructor(private readonly provider: Phase21SettlementReadProvider) {}

  handle(request: Phase21SettlementSyncHttpRequest): Phase21SettlementSyncHttpResponse {
    if (request.path === PHASE21_SETTLEMENT_SYNC_PATH) return this.handleSettlementSync(request);
    if (request.path === PHASE21_ECONOMY_BALANCE_PATH) return this.handleEconomyBalance(request);
    return this.error(PHASE21_SETTLEMENT_SYNC_PATH, 404, ["phase21_settlement_endpoint_not_found"]);
  }

  isCanonicalAuthority(): false {
    return false;
  }

  private handleSettlementSync(request: Phase21SettlementSyncHttpRequest): Phase21SettlementSyncHttpResponse {
    if (request.method.toUpperCase() !== "POST") {
      return this.error(PHASE21_SETTLEMENT_SYNC_PATH, 405, ["phase21_settlement_sync_requires_post"]);
    }
    const parsed = parseSettlementSyncBody(request.body);
    if (!parsed.ok) return this.error(PHASE21_SETTLEMENT_SYNC_PATH, 400, parsed.errors);
    return {
      statusCode: 200,
      headers: this.headers(),
      body: {
        authority: "non_canonical_settlement_indexer_api",
        endpoint: PHASE21_SETTLEMENT_SYNC_PATH,
        diff: this.provider.createSettlementDiff(parsed.request.fromVersion, parsed.request.chainId),
      },
    };
  }

  private handleEconomyBalance(request: Phase21SettlementSyncHttpRequest): Phase21SettlementSyncHttpResponse {
    if (request.method.toUpperCase() !== "POST") {
      return this.error(PHASE21_ECONOMY_BALANCE_PATH, 405, ["phase21_economy_balance_requires_post"]);
    }
    const parsed = parseEconomyBalanceBody(request.body);
    if (!parsed.ok) return this.error(PHASE21_ECONOMY_BALANCE_PATH, 400, parsed.errors);
    const balance = this.provider.getBalance(parsed.request.chainId, parsed.request.account, parsed.request.assetId);
    return {
      statusCode: 200,
      headers: this.headers(),
      body: {
        authority: "non_canonical_settlement_indexer_api",
        endpoint: PHASE21_ECONOMY_BALANCE_PATH,
        balance,
        found: balance !== undefined,
        canonicalAuthority: false,
        warnings: ["economy_balance_api_is_rebuildable_not_canonical"],
      },
    };
  }

  private error(
    endpoint: typeof PHASE21_SETTLEMENT_SYNC_PATH | typeof PHASE21_ECONOMY_BALANCE_PATH,
    statusCode: number,
    errors: string[],
  ): Phase21SettlementSyncHttpResponse {
    return {
      statusCode,
      headers: this.headers(),
      body: {
        authority: "non_canonical_settlement_indexer_api",
        endpoint,
        ok: false,
        errors,
      },
    };
  }

  private headers(): Record<string, string> {
    return {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "x-phase21-authority": "non_canonical_settlement_indexer_api",
      "x-canonical-authority": "false",
    };
  }
}

type ParsedSettlementSyncBody =
  | { ok: true; request: { chainId: number; fromVersion: string } }
  | { ok: false; errors: string[] };

type ParsedEconomyBalanceBody =
  | { ok: true; request: { chainId: number; account: string; assetId: string } }
  | { ok: false; errors: string[] };

function parseSettlementSyncBody(body: unknown): ParsedSettlementSyncBody {
  const value = parseBodyObject(body);
  if (value instanceof Error) return { ok: false, errors: ["phase21_settlement_sync_body_must_be_json"] };
  const chainId = numberValue(value.chainId);
  const fromVersion = optionalStringValue(value.fromVersion) ?? "phase21-settlement-empty";
  const errors: string[] = [];
  if (!Number.isInteger(chainId) || chainId <= 0) errors.push("chainId must be a positive integer");
  if (!fromVersion) errors.push("fromVersion must be a non-empty string");
  return errors.length > 0 ? { ok: false, errors } : { ok: true, request: { chainId, fromVersion } };
}

function parseEconomyBalanceBody(body: unknown): ParsedEconomyBalanceBody {
  const value = parseBodyObject(body);
  if (value instanceof Error) return { ok: false, errors: ["phase21_economy_balance_body_must_be_json"] };
  const request = {
    chainId: numberValue(value.chainId),
    account: stringValue(value.account).toLowerCase(),
    assetId: stringValue(value.assetId).toLowerCase(),
  };
  const errors: string[] = [];
  if (!Number.isInteger(request.chainId) || request.chainId <= 0) errors.push("chainId must be a positive integer");
  if (!/^0x[0-9a-f]{40}$/.test(request.account)) errors.push("account must be a 0x address");
  if (!/^0x[0-9a-f]{64}$/.test(request.assetId)) errors.push("assetId must be a bytes32 hex value");
  return errors.length > 0 ? { ok: false, errors } : { ok: true, request };
}

function parseBodyObject(body: unknown): Record<string, unknown> | Error {
  const value = typeof body === "string" ? parseJsonObject(body) : body;
  if (value instanceof Error) return value;
  if (typeof value !== "object" || value === null || Array.isArray(value)) return new Error("Body must be object");
  return value as Record<string, unknown>;
}

function parseJsonObject(body: string): unknown {
  try {
    return JSON.parse(body) as unknown;
  } catch (error) {
    return error instanceof Error ? error : new Error("Invalid JSON");
  }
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
