import type { Phase21IndexedTitleRecord } from "../title/phase21_title_event_indexer_20260604";

export const PHASE21_TITLE_GET_PATH = "/phase21/title/get";
export const PHASE21_TITLES_BY_OWNER_PATH = "/phase21/title/by-owner";

export interface Phase21TitleReadProvider {
  getTitle(chainId: number, titleId: string): Phase21IndexedTitleRecord | undefined;
  listTitlesByOwner(chainId: number, owner: string): Phase21IndexedTitleRecord[];
}

export interface Phase21TitleSyncHttpRequest {
  method: string;
  path: string;
  body?: unknown;
}

export interface Phase21TitleSyncHttpResponse {
  statusCode: number;
  headers: Record<string, string>;
  body: Phase21TitleGetResponseBody | Phase21TitlesByOwnerResponseBody | Phase21TitleSyncErrorBody;
}

export interface Phase21TitleGetResponseBody {
  authority: "non_canonical_title_indexer_api";
  endpoint: typeof PHASE21_TITLE_GET_PATH;
  title?: Phase21IndexedTitleRecord;
  found: boolean;
  canonicalAuthority: false;
  warnings: string[];
}

export interface Phase21TitlesByOwnerResponseBody {
  authority: "non_canonical_title_indexer_api";
  endpoint: typeof PHASE21_TITLES_BY_OWNER_PATH;
  titles: Phase21IndexedTitleRecord[];
  canonicalAuthority: false;
  warnings: string[];
}

export interface Phase21TitleSyncErrorBody {
  authority: "non_canonical_title_indexer_api";
  endpoint: typeof PHASE21_TITLE_GET_PATH | typeof PHASE21_TITLES_BY_OWNER_PATH;
  ok: false;
  errors: string[];
}

export class Phase21TitleSyncEndpoint {
  constructor(private readonly provider: Phase21TitleReadProvider) {}

  handle(request: Phase21TitleSyncHttpRequest): Phase21TitleSyncHttpResponse {
    if (request.path === PHASE21_TITLE_GET_PATH) return this.handleGetTitle(request);
    if (request.path === PHASE21_TITLES_BY_OWNER_PATH) return this.handleTitlesByOwner(request);
    return this.error(PHASE21_TITLE_GET_PATH, 404, ["phase21_title_endpoint_not_found"]);
  }

  isCanonicalAuthority(): false {
    return false;
  }

  private handleGetTitle(request: Phase21TitleSyncHttpRequest): Phase21TitleSyncHttpResponse {
    if (request.method.toUpperCase() !== "POST") {
      return this.error(PHASE21_TITLE_GET_PATH, 405, ["phase21_title_get_requires_post"]);
    }
    const parsed = parseTitleGetBody(request.body);
    if (!parsed.ok) return this.error(PHASE21_TITLE_GET_PATH, 400, parsed.errors);
    const title = this.provider.getTitle(parsed.request.chainId, parsed.request.titleId);
    return {
      statusCode: 200,
      headers: this.headers(),
      body: {
        authority: "non_canonical_title_indexer_api",
        endpoint: PHASE21_TITLE_GET_PATH,
        title,
        found: title !== undefined,
        canonicalAuthority: false,
        warnings: ["title_api_is_rebuildable_not_canonical"],
      },
    };
  }

  private handleTitlesByOwner(request: Phase21TitleSyncHttpRequest): Phase21TitleSyncHttpResponse {
    if (request.method.toUpperCase() !== "POST") {
      return this.error(PHASE21_TITLES_BY_OWNER_PATH, 405, ["phase21_titles_by_owner_requires_post"]);
    }
    const parsed = parseTitlesByOwnerBody(request.body);
    if (!parsed.ok) return this.error(PHASE21_TITLES_BY_OWNER_PATH, 400, parsed.errors);
    return {
      statusCode: 200,
      headers: this.headers(),
      body: {
        authority: "non_canonical_title_indexer_api",
        endpoint: PHASE21_TITLES_BY_OWNER_PATH,
        titles: this.provider.listTitlesByOwner(parsed.request.chainId, parsed.request.owner),
        canonicalAuthority: false,
        warnings: ["title_api_is_rebuildable_not_canonical"],
      },
    };
  }

  private error(
    endpoint: typeof PHASE21_TITLE_GET_PATH | typeof PHASE21_TITLES_BY_OWNER_PATH,
    statusCode: number,
    errors: string[],
  ): Phase21TitleSyncHttpResponse {
    return {
      statusCode,
      headers: this.headers(),
      body: {
        authority: "non_canonical_title_indexer_api",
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
      "x-phase21-authority": "non_canonical_title_indexer_api",
      "x-canonical-authority": "false",
    };
  }
}

type ParsedTitleGetBody =
  | { ok: true; request: { chainId: number; titleId: string } }
  | { ok: false; errors: string[] };

type ParsedTitlesByOwnerBody =
  | { ok: true; request: { chainId: number; owner: string } }
  | { ok: false; errors: string[] };

function parseTitleGetBody(body: unknown): ParsedTitleGetBody {
  const value = parseBodyObject(body);
  if (value instanceof Error) return { ok: false, errors: ["phase21_title_get_body_must_be_json"] };
  const request = {
    chainId: numberValue(value.chainId),
    titleId: stringValue(value.titleId).toLowerCase(),
  };
  const errors = validateChainId(request.chainId);
  if (!/^0x[0-9a-f]{64}$/.test(request.titleId)) errors.push("titleId must be a bytes32 hex value");
  return errors.length > 0 ? { ok: false, errors } : { ok: true, request };
}

function parseTitlesByOwnerBody(body: unknown): ParsedTitlesByOwnerBody {
  const value = parseBodyObject(body);
  if (value instanceof Error) return { ok: false, errors: ["phase21_titles_by_owner_body_must_be_json"] };
  const request = {
    chainId: numberValue(value.chainId),
    owner: stringValue(value.owner).toLowerCase(),
  };
  const errors = validateChainId(request.chainId);
  if (!/^0x[0-9a-f]{40}$/.test(request.owner)) errors.push("owner must be a 0x address");
  return errors.length > 0 ? { ok: false, errors } : { ok: true, request };
}

function validateChainId(chainId: number): string[] {
  return Number.isInteger(chainId) && chainId > 0 ? [] : ["chainId must be a positive integer"];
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

function numberValue(value: unknown): number {
  if (typeof value === "number") return value;
  if (typeof value === "string" && value.trim() !== "") return Number(value);
  return Number.NaN;
}
