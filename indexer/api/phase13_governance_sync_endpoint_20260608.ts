import type {
  Phase13GovernanceIndexerDiff,
  Phase13IndexedGovernanceProposal,
  Phase13IndexedGovernanceVote,
} from "../governance-indexer/phase13_governance_event_indexer_20260521";

export const PHASE13_GOVERNANCE_SYNC_PATH = "/phase13/governance/sync";
export const PHASE13_GOVERNANCE_PROPOSAL_PATH = "/phase13/governance/proposal";
export const PHASE13_GOVERNANCE_VOTES_PATH = "/phase13/governance/votes";

export interface Phase13GovernanceReadProvider {
  createGovernanceDiff(fromVersion: string, chainId: number): Phase13GovernanceIndexerDiff;
  getProposal(chainId: number, proposalId: string): Phase13IndexedGovernanceProposal | undefined;
  listVotes(chainId: number, proposalId: string): Phase13IndexedGovernanceVote[];
}

export interface Phase13GovernanceSyncHttpRequest {
  method: string;
  path: string;
  body?: unknown;
}

export interface Phase13GovernanceSyncHttpResponse {
  statusCode: number;
  headers: Record<string, string>;
  body:
    | Phase13GovernanceSyncResponseBody
    | Phase13GovernanceProposalResponseBody
    | Phase13GovernanceVotesResponseBody
    | Phase13GovernanceSyncErrorBody;
}

export interface Phase13GovernanceSyncResponseBody {
  authority: "non_canonical_governance_indexer_api";
  endpoint: typeof PHASE13_GOVERNANCE_SYNC_PATH;
  diff: Phase13GovernanceIndexerDiff;
}

export interface Phase13GovernanceProposalResponseBody {
  authority: "non_canonical_governance_indexer_api";
  endpoint: typeof PHASE13_GOVERNANCE_PROPOSAL_PATH;
  proposal?: Phase13IndexedGovernanceProposal;
  found: boolean;
  canonicalAuthority: false;
  activationAuthority: false;
  warnings: string[];
}

export interface Phase13GovernanceVotesResponseBody {
  authority: "non_canonical_governance_indexer_api";
  endpoint: typeof PHASE13_GOVERNANCE_VOTES_PATH;
  proposalId: string;
  votes: Phase13IndexedGovernanceVote[];
  canonicalAuthority: false;
  activationAuthority: false;
  warnings: string[];
}

export interface Phase13GovernanceSyncErrorBody {
  authority: "non_canonical_governance_indexer_api";
  endpoint:
    | typeof PHASE13_GOVERNANCE_SYNC_PATH
    | typeof PHASE13_GOVERNANCE_PROPOSAL_PATH
    | typeof PHASE13_GOVERNANCE_VOTES_PATH;
  ok: false;
  errors: string[];
}

export class Phase13GovernanceSyncEndpoint {
  constructor(private readonly provider: Phase13GovernanceReadProvider) {}

  handle(request: Phase13GovernanceSyncHttpRequest): Phase13GovernanceSyncHttpResponse {
    if (request.path === PHASE13_GOVERNANCE_SYNC_PATH) return this.handleGovernanceSync(request);
    if (request.path === PHASE13_GOVERNANCE_PROPOSAL_PATH) return this.handleGovernanceProposal(request);
    if (request.path === PHASE13_GOVERNANCE_VOTES_PATH) return this.handleGovernanceVotes(request);
    return this.error(PHASE13_GOVERNANCE_SYNC_PATH, 404, ["phase13_governance_endpoint_not_found"]);
  }

  isCanonicalAuthority(): false {
    return false;
  }

  isActivationAuthority(): false {
    return false;
  }

  private handleGovernanceSync(request: Phase13GovernanceSyncHttpRequest): Phase13GovernanceSyncHttpResponse {
    if (request.method.toUpperCase() !== "POST") {
      return this.error(PHASE13_GOVERNANCE_SYNC_PATH, 405, ["phase13_governance_sync_requires_post"]);
    }
    const parsed = parseGovernanceSyncBody(request.body);
    if (!parsed.ok) return this.error(PHASE13_GOVERNANCE_SYNC_PATH, 400, parsed.errors);
    return {
      statusCode: 200,
      headers: this.headers(),
      body: {
        authority: "non_canonical_governance_indexer_api",
        endpoint: PHASE13_GOVERNANCE_SYNC_PATH,
        diff: this.provider.createGovernanceDiff(parsed.request.fromVersion, parsed.request.chainId),
      },
    };
  }

  private handleGovernanceProposal(request: Phase13GovernanceSyncHttpRequest): Phase13GovernanceSyncHttpResponse {
    if (request.method.toUpperCase() !== "POST") {
      return this.error(PHASE13_GOVERNANCE_PROPOSAL_PATH, 405, ["phase13_governance_proposal_requires_post"]);
    }
    const parsed = parseProposalBody(request.body, "phase13_governance_proposal_body_must_be_json");
    if (!parsed.ok) return this.error(PHASE13_GOVERNANCE_PROPOSAL_PATH, 400, parsed.errors);
    const proposal = this.provider.getProposal(parsed.request.chainId, parsed.request.proposalId);
    return {
      statusCode: 200,
      headers: this.headers(),
      body: {
        authority: "non_canonical_governance_indexer_api",
        endpoint: PHASE13_GOVERNANCE_PROPOSAL_PATH,
        proposal,
        found: proposal !== undefined,
        canonicalAuthority: false,
        activationAuthority: false,
        warnings: ["governance_api_is_rebuildable_not_activation_or_canon"],
      },
    };
  }

  private handleGovernanceVotes(request: Phase13GovernanceSyncHttpRequest): Phase13GovernanceSyncHttpResponse {
    if (request.method.toUpperCase() !== "POST") {
      return this.error(PHASE13_GOVERNANCE_VOTES_PATH, 405, ["phase13_governance_votes_requires_post"]);
    }
    const parsed = parseProposalBody(request.body, "phase13_governance_votes_body_must_be_json");
    if (!parsed.ok) return this.error(PHASE13_GOVERNANCE_VOTES_PATH, 400, parsed.errors);
    return {
      statusCode: 200,
      headers: this.headers(),
      body: {
        authority: "non_canonical_governance_indexer_api",
        endpoint: PHASE13_GOVERNANCE_VOTES_PATH,
        proposalId: parsed.request.proposalId,
        votes: this.provider.listVotes(parsed.request.chainId, parsed.request.proposalId),
        canonicalAuthority: false,
        activationAuthority: false,
        warnings: ["governance_vote_api_is_rebuildable_not_activation_or_canon"],
      },
    };
  }

  private error(
    endpoint:
      | typeof PHASE13_GOVERNANCE_SYNC_PATH
      | typeof PHASE13_GOVERNANCE_PROPOSAL_PATH
      | typeof PHASE13_GOVERNANCE_VOTES_PATH,
    statusCode: number,
    errors: string[],
  ): Phase13GovernanceSyncHttpResponse {
    return {
      statusCode,
      headers: this.headers(),
      body: {
        authority: "non_canonical_governance_indexer_api",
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
      "x-phase13-authority": "non_canonical_governance_indexer_api",
      "x-canonical-authority": "false",
      "x-activation-authority": "false",
    };
  }
}

type ParsedGovernanceSyncBody =
  | { ok: true; request: { chainId: number; fromVersion: string } }
  | { ok: false; errors: string[] };

type ParsedProposalBody =
  | { ok: true; request: { chainId: number; proposalId: string } }
  | { ok: false; errors: string[] };

function parseGovernanceSyncBody(body: unknown): ParsedGovernanceSyncBody {
  const value = parseBodyObject(body);
  if (value instanceof Error) return { ok: false, errors: ["phase13_governance_sync_body_must_be_json"] };
  const chainId = numberValue(value.chainId);
  const fromVersion = optionalStringValue(value.fromVersion) ?? "phase13-governance-empty";
  const errors = validateChainId(chainId);
  if (!fromVersion) errors.push("fromVersion must be a non-empty string");
  return errors.length > 0 ? { ok: false, errors } : { ok: true, request: { chainId, fromVersion } };
}

function parseProposalBody(body: unknown, jsonError: string): ParsedProposalBody {
  const value = parseBodyObject(body);
  if (value instanceof Error) return { ok: false, errors: [jsonError] };
  const request = {
    chainId: numberValue(value.chainId),
    proposalId: stringValue(value.proposalId).toLowerCase(),
  };
  const errors = validateChainId(request.chainId);
  if (!/^0x[0-9a-f]{64}$/.test(request.proposalId)) errors.push("proposalId must be a bytes32 hex value");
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

function optionalStringValue(value: unknown): string | undefined {
  return typeof value === "string" && value.length > 0 ? value : undefined;
}

function numberValue(value: unknown): number {
  if (typeof value === "number") return value;
  if (typeof value === "string" && value.trim() !== "") return Number(value);
  return Number.NaN;
}
