/**
 * phase08_client_sync_api_20260521.ts
 * Phase 08 scaffold: client sync API service boundary.
 *
 * This is not a production HTTP server. It defines the API behavior that the
 * later TypeScript indexer/API implementation should expose.
 */

import type { ClientSyncDiff } from "../cache/phase08_verified_universe_cache_20260521";

export interface Phase08ClientSyncRequest {
  walletAddress?: string;
  clientVersion: string;
  schemaVersion: string;
  localCanonVersion: string;
  chainId: number;
  requestedZoneId?: string;
}

export interface Phase08ClientSyncResponse {
  ok: boolean;
  staleClient: boolean;
  offlineAllowed: boolean;
  diff?: ClientSyncDiff;
  errors: string[];
  warnings: string[];
}

export interface Phase08DiffProvider {
  createDiff(fromVersion: string, chainId: number): ClientSyncDiff;
}

export class Phase08ClientSyncApi {
  private readonly provider: Phase08DiffProvider;
  private readonly minimumClientVersion: string;

  constructor(provider: Phase08DiffProvider, minimumClientVersion = "phase08-dev-client") {
    this.provider = provider;
    this.minimumClientVersion = minimumClientVersion;
  }

  getSync(request: Phase08ClientSyncRequest): Phase08ClientSyncResponse {
    const errors: string[] = [];
    const warnings: string[] = [];

    if (!request.clientVersion) errors.push("clientVersion is required");
    if (!request.schemaVersion) errors.push("schemaVersion is required");
    if (!request.localCanonVersion) warnings.push("localCanonVersion missing; full sync recommended");

    const staleClient = request.clientVersion !== this.minimumClientVersion;
    if (staleClient) {
      warnings.push("Client version does not match minimum Phase 08 sync version; dangerous gameplay should be blocked.");
    }

    if (errors.length > 0) {
      return { ok: false, staleClient, offlineAllowed: false, errors, warnings };
    }

    const diff = this.provider.createDiff(request.localCanonVersion || "unknown", request.chainId);
    return {
      ok: true,
      staleClient,
      offlineAllowed: !diff.repairRequired,
      diff,
      errors,
      warnings: warnings.concat(diff.warnings),
    };
  }
}
