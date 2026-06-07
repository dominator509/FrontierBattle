import { createHash } from "node:crypto";

export const PHASE09_GUI_MANIFEST_STATUS_PATH = "/phase09/gui-manifest/status";

const NON_CANONICAL_AUTHORITY = "non_canonical_gui_manifest_status_api";

export interface Phase09GuiManifestStatusRequest {
  manifestId?: string;
  manifestKind?: string;
  clientVersion?: string;
}

export interface Phase09GuiManifestMetadata {
  manifestId: string;
  manifestKind: "gui";
  manifestPath?: string;
  manifestVersion?: string;
  minimumClientVersion?: string;
  approvedStatus: "active" | "draft" | "deprecated" | "missing" | "blocked";
  packageHash: string;
  trustedRecordStatus: "verified_local_fixture" | "missing" | "blocked";
  trustRootId?: string;
  localFixture: boolean;
  canonicalAuthority: false;
  settlementAuthority: false;
  warnings: string[];
}

export interface Phase09GuiManifestStatusResponse {
  schemaVersion: "phase09.gui_manifest_status.v1";
  authority: typeof NON_CANONICAL_AUTHORITY;
  canonicalAuthority: false;
  settlementAuthority: false;
  ok: boolean;
  request: Required<Pick<Phase09GuiManifestStatusRequest, "manifestKind">> & {
    manifestId?: string;
    clientVersion?: string;
  };
  manifests: Phase09GuiManifestMetadata[];
  blockers: string[];
  warnings: string[];
  statusHash: string;
}

export interface Phase09GuiManifestStatusProvider {
  listGuiManifests(request: Phase09GuiManifestStatusRequest): Promise<Phase09GuiManifestMetadata[]> | Phase09GuiManifestMetadata[];
}

export interface Phase09GuiManifestStatusHttpRequest {
  method: string;
  path: string;
  body?: unknown;
}

export interface Phase09GuiManifestStatusHttpResponse {
  statusCode: number;
  headers: Record<string, string>;
  body: Phase09GuiManifestStatusResponse | Phase09GuiManifestStatusErrorBody;
}

export interface Phase09GuiManifestStatusErrorBody {
  authority: typeof NON_CANONICAL_AUTHORITY;
  endpoint: typeof PHASE09_GUI_MANIFEST_STATUS_PATH;
  ok: false;
  errors: string[];
}

export class Phase09GuiManifestStatusEndpoint {
  constructor(private readonly provider: Phase09GuiManifestStatusProvider) {}

  async handle(request: Phase09GuiManifestStatusHttpRequest): Promise<Phase09GuiManifestStatusHttpResponse> {
    if (request.path !== PHASE09_GUI_MANIFEST_STATUS_PATH) {
      return this.error(404, ["phase09_gui_manifest_status_endpoint_not_found"]);
    }
    if (request.method.toUpperCase() !== "POST") {
      return this.error(405, ["phase09_gui_manifest_status_requires_post"]);
    }
    const parsed = parseStatusRequestBody(request.body);
    if (!parsed.ok) return this.error(400, parsed.errors);
    const manifests = (await this.provider.listGuiManifests(parsed.request)).map(normalizeMetadata);
    const blockers = manifests.flatMap((manifest) =>
      manifest.approvedStatus === "blocked" || manifest.trustedRecordStatus === "blocked"
        ? [`gui_manifest_blocked:${manifest.manifestId}`]
        : [],
    );
    if (manifests.length === 0) blockers.push("gui_manifest_metadata_not_found");
    const warnings = [
      "gui_manifest_status_is_indexer_metadata_not_canonical_authority",
      "production_trust_roots_chain_registration_and_platform_review_required",
    ];
    const response: Omit<Phase09GuiManifestStatusResponse, "statusHash"> = {
      schemaVersion: "phase09.gui_manifest_status.v1",
      authority: NON_CANONICAL_AUTHORITY,
      canonicalAuthority: false,
      settlementAuthority: false,
      ok: blockers.length === 0,
      request: {
        manifestKind: "gui",
        manifestId: parsed.request.manifestId,
        clientVersion: parsed.request.clientVersion,
      },
      manifests,
      blockers,
      warnings,
    };
    return {
      statusCode: response.ok ? 200 : 404,
      headers: this.headers(),
      body: {
        ...response,
        statusHash: stableHash(response),
      },
    };
  }

  isCanonicalAuthority(): false {
    return false;
  }

  private error(statusCode: number, errors: string[]): Phase09GuiManifestStatusHttpResponse {
    return {
      statusCode,
      headers: this.headers(),
      body: {
        authority: NON_CANONICAL_AUTHORITY,
        endpoint: PHASE09_GUI_MANIFEST_STATUS_PATH,
        ok: false,
        errors,
      },
    };
  }

  private headers(): Record<string, string> {
    return {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "x-phase09-authority": NON_CANONICAL_AUTHORITY,
      "x-canonical-authority": "false",
    };
  }
}

export class Phase09InMemoryGuiManifestStatusProvider implements Phase09GuiManifestStatusProvider {
  constructor(private readonly manifests: Phase09GuiManifestMetadata[]) {}

  listGuiManifests(request: Phase09GuiManifestStatusRequest): Phase09GuiManifestMetadata[] {
    return this.manifests
      .filter((manifest) => manifest.manifestKind === "gui")
      .filter((manifest) => !request.manifestId || manifest.manifestId === request.manifestId)
      .map((manifest) => ({ ...manifest, warnings: [...manifest.warnings] }));
  }
}

type ParsedStatusRequest =
  | { ok: true; request: Phase09GuiManifestStatusRequest }
  | { ok: false; errors: string[] };

function parseStatusRequestBody(body: unknown): ParsedStatusRequest {
  const value = typeof body === "string" ? parseJsonObject(body) : body ?? {};
  if (value instanceof Error) return { ok: false, errors: ["phase09_gui_manifest_status_body_must_be_json"] };
  if (!isRecord(value)) return { ok: false, errors: ["phase09_gui_manifest_status_body_must_be_object"] };
  const manifestKind = optionalStringValue(value.manifestKind) ?? "gui";
  const errors: string[] = [];
  if (manifestKind !== "gui") errors.push("phase09_gui_manifest_status_only_supports_gui_kind");
  return errors.length > 0
    ? { ok: false, errors }
    : {
        ok: true,
        request: {
          manifestId: optionalStringValue(value.manifestId),
          manifestKind,
          clientVersion: optionalStringValue(value.clientVersion),
        },
      };
}

function normalizeMetadata(metadata: Phase09GuiManifestMetadata): Phase09GuiManifestMetadata {
  return {
    ...metadata,
    manifestKind: "gui",
    packageHash: metadata.packageHash,
    localFixture: metadata.localFixture === true,
    canonicalAuthority: false,
    settlementAuthority: false,
    warnings: [...metadata.warnings],
  };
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

function optionalStringValue(value: unknown): string | undefined {
  return typeof value === "string" && value.trim().length > 0 ? value.trim() : undefined;
}

function stableHash(value: unknown): string {
  return `sha256:${createHash("sha256").update(JSON.stringify(canonicalize(value))).digest("hex")}`;
}

function canonicalize(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(canonicalize);
  if (isRecord(value)) {
    return Object.fromEntries(Object.entries(value).sort(([left], [right]) => left.localeCompare(right)).map(([key, item]) => [key, canonicalize(item)]));
  }
  return value;
}
