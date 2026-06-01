import { createServer, type IncomingMessage, type Server, type ServerResponse } from "node:http";
import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import type { Phase21SettlementIndexerDiff } from "../../indexer/settlement/phase21_settlement_event_indexer_20260531";
import type { Phase15RiskPolicyDecision } from "../../networking/anti-cheat/phase15_account_device_session_risk_policy_20260601";
import type { Phase21OnChainSettlementPackage } from "./phase21_on_chain_settlement_package_20260531";
import {
  evaluatePhase21SettlementValidatorService,
  type Phase21SettlementValidatorDecision,
  type Phase21SettlementValidatorPolicy,
} from "./phase21_settlement_validator_service_20260531";

export const PHASE21_SETTLEMENT_VALIDATOR_HEALTH_PATH = "/phase21/settlement-validator/health";
export const PHASE21_SETTLEMENT_VALIDATOR_VALIDATE_PATH = "/phase21/settlement-validator/validate";

const JSON_LIMIT_BYTES = 1_000_000;
const DEFAULT_PORT = 8791;

export interface Phase21SettlementValidatorHttpRequest {
  method: string;
  path: string;
  body?: unknown;
}

export interface Phase21SettlementValidatorHttpResponse {
  statusCode: number;
  headers: Record<string, string>;
  body:
    | Phase21SettlementValidatorHealthBody
    | Phase21SettlementValidatorDecisionBody
    | Phase21SettlementValidatorErrorBody;
}

export interface Phase21SettlementValidatorHealthBody {
  authority: "non_canonical_settlement_validator_http_service";
  endpoint: typeof PHASE21_SETTLEMENT_VALIDATOR_HEALTH_PATH;
  readyForTraffic: boolean;
  policyLoaded: boolean;
  canonicalAuthority: false;
  checks: string[];
  blockers: string[];
  warnings: string[];
}

export interface Phase21SettlementValidatorDecisionBody {
  authority: "non_canonical_settlement_validator_http_service";
  endpoint: typeof PHASE21_SETTLEMENT_VALIDATOR_VALIDATE_PATH;
  decision: Phase21SettlementValidatorDecision;
  canonicalAuthority: false;
  warnings: string[];
}

export interface Phase21SettlementValidatorErrorBody {
  authority: "non_canonical_settlement_validator_http_service";
  endpoint:
    | typeof PHASE21_SETTLEMENT_VALIDATOR_HEALTH_PATH
    | typeof PHASE21_SETTLEMENT_VALIDATOR_VALIDATE_PATH;
  ok: false;
  errors: string[];
  canonicalAuthority: false;
}

export interface Phase21SettlementValidatorHttpServerOptions {
  env: Record<string, string | undefined>;
  readText?: (path: string) => Promise<string>;
}

export interface Phase21SettlementValidatorHttpServerHandle {
  server: Server;
  port: number;
  close(): Promise<void>;
}

export interface Phase21SettlementValidatorHttpServiceOptions {
  policyProvider: () => Promise<Phase21SettlementValidatorPolicy | undefined>;
}

export class Phase21SettlementValidatorHttpService {
  constructor(private readonly options: Phase21SettlementValidatorHttpServiceOptions) {}

  isCanonicalAuthority(): false {
    return false;
  }

  async handle(request: Phase21SettlementValidatorHttpRequest): Promise<Phase21SettlementValidatorHttpResponse> {
    if (request.path === PHASE21_SETTLEMENT_VALIDATOR_HEALTH_PATH) return this.handleHealth(request);
    if (request.path === PHASE21_SETTLEMENT_VALIDATOR_VALIDATE_PATH) return this.handleValidate(request);
    return this.error(PHASE21_SETTLEMENT_VALIDATOR_VALIDATE_PATH, 404, ["phase21_settlement_validator_route_not_found"]);
  }

  private async handleHealth(request: Phase21SettlementValidatorHttpRequest): Promise<Phase21SettlementValidatorHttpResponse> {
    if (request.method.toUpperCase() !== "GET") {
      return this.error(PHASE21_SETTLEMENT_VALIDATOR_HEALTH_PATH, 405, ["phase21_settlement_validator_health_requires_get"]);
    }
    const checks = ["settlement_validator_http_service_non_canonical"];
    const blockers: string[] = [];
    const warnings = ["settlement_validator_http_service_is_prebroadcast_not_chain_authority"];
    let policyLoaded = false;
    try {
      policyLoaded = (await this.options.policyProvider()) !== undefined;
    } catch (error) {
      blockers.push(`policy_load_failed:${messageFromError(error)}`);
    }
    if (policyLoaded) checks.push("settlement_validator_policy_loaded");
    else blockers.push("settlement_validator_policy_not_configured");
    return {
      statusCode: blockers.length === 0 ? 200 : 503,
      headers: headers(),
      body: {
        authority: "non_canonical_settlement_validator_http_service",
        endpoint: PHASE21_SETTLEMENT_VALIDATOR_HEALTH_PATH,
        readyForTraffic: blockers.length === 0,
        policyLoaded,
        canonicalAuthority: false,
        checks,
        blockers,
        warnings,
      },
    };
  }

  private async handleValidate(request: Phase21SettlementValidatorHttpRequest): Promise<Phase21SettlementValidatorHttpResponse> {
    if (request.method.toUpperCase() !== "POST") {
      return this.error(PHASE21_SETTLEMENT_VALIDATOR_VALIDATE_PATH, 405, ["phase21_settlement_validator_requires_post"]);
    }
    const parsed = parseValidateBody(request.body);
    if (!parsed.ok) return this.error(PHASE21_SETTLEMENT_VALIDATOR_VALIDATE_PATH, 400, parsed.errors);
    let policy: Phase21SettlementValidatorPolicy | undefined;
    try {
      policy = await this.options.policyProvider();
    } catch (error) {
      return this.error(PHASE21_SETTLEMENT_VALIDATOR_VALIDATE_PATH, 503, [`policy_load_failed:${messageFromError(error)}`]);
    }
    if (!policy) return this.error(PHASE21_SETTLEMENT_VALIDATOR_VALIDATE_PATH, 503, ["settlement_validator_policy_not_configured"]);

    const decision = evaluatePhase21SettlementValidatorService({
      settlementPackage: parsed.request.settlementPackage,
      policy,
      indexedSettlementDiff: parsed.request.indexedSettlementDiff,
      riskPolicyDecision: parsed.request.riskPolicyDecision,
    });
    return {
      statusCode: decision.status === "approved_for_broadcast" ? 200 : decision.status === "quarantine_for_review" ? 202 : 409,
      headers: headers(),
      body: {
        authority: "non_canonical_settlement_validator_http_service",
        endpoint: PHASE21_SETTLEMENT_VALIDATOR_VALIDATE_PATH,
        decision,
        canonicalAuthority: false,
        warnings: ["validator_decision_is_prebroadcast_not_chain_finality"],
      },
    };
  }

  private error(
    endpoint:
      | typeof PHASE21_SETTLEMENT_VALIDATOR_HEALTH_PATH
      | typeof PHASE21_SETTLEMENT_VALIDATOR_VALIDATE_PATH,
    statusCode: number,
    errors: string[],
  ): Phase21SettlementValidatorHttpResponse {
    return {
      statusCode,
      headers: headers(),
      body: {
        authority: "non_canonical_settlement_validator_http_service",
        endpoint,
        ok: false,
        errors,
        canonicalAuthority: false,
      },
    };
  }
}

export async function loadPhase21SettlementValidatorPolicyFromEnv(
  env: Record<string, string | undefined>,
  readText: (path: string) => Promise<string> = (path) => readFile(path, "utf8"),
): Promise<Phase21SettlementValidatorPolicy | undefined> {
  const path = env.SETTLEMENT_VALIDATOR_POLICY_PATH?.trim() || env.PHASE21_SETTLEMENT_VALIDATOR_POLICY_PATH?.trim();
  if (!path) return undefined;
  return JSON.parse(await readText(path)) as Phase21SettlementValidatorPolicy;
}

export async function startPhase21SettlementValidatorHttpServer(
  options: Phase21SettlementValidatorHttpServerOptions,
): Promise<Phase21SettlementValidatorHttpServerHandle> {
  const readText = options.readText ?? ((path: string) => readFile(path, "utf8"));
  const service = new Phase21SettlementValidatorHttpService({
    policyProvider: () => loadPhase21SettlementValidatorPolicyFromEnv(options.env, readText),
  });
  const port = optionalPositiveInteger(options.env.SETTLEMENT_VALIDATOR_PORT, DEFAULT_PORT);
  const server = createServer(async (request, response) => {
    try {
      const result = await service.handle({
        method: request.method ?? "GET",
        path: parsePath(request),
        body: await readJsonBody(request),
      });
      writeJson(response, result.statusCode, result.headers, result.body);
    } catch (error) {
      writeJson(response, 500, headers(), {
        authority: "non_canonical_settlement_validator_http_service",
        endpoint: PHASE21_SETTLEMENT_VALIDATOR_VALIDATE_PATH,
        ok: false,
        errors: [messageFromError(error)],
        canonicalAuthority: false,
      } satisfies Phase21SettlementValidatorErrorBody);
    }
  });
  await listen(server, port);
  return {
    server,
    port,
    close: () => closeServer(server),
  };
}

type ParsedValidateBody =
  | {
      ok: true;
      request: {
        settlementPackage: Phase21OnChainSettlementPackage;
        indexedSettlementDiff?: Phase21SettlementIndexerDiff;
        riskPolicyDecision?: Phase15RiskPolicyDecision;
      };
    }
  | { ok: false; errors: string[] };

function parseValidateBody(body: unknown): ParsedValidateBody {
  const value = parseBodyObject(body);
  if (value instanceof Error) return { ok: false, errors: ["phase21_settlement_validator_body_must_be_json"] };
  const errors: string[] = [];
  const settlementPackage = value.settlementPackage;
  if (typeof settlementPackage !== "object" || settlementPackage === null || Array.isArray(settlementPackage)) {
    errors.push("settlementPackage must be an object");
  }
  const indexedSettlementDiff = value.indexedSettlementDiff;
  if (
    indexedSettlementDiff !== undefined &&
    (typeof indexedSettlementDiff !== "object" || indexedSettlementDiff === null || Array.isArray(indexedSettlementDiff))
  ) {
    errors.push("indexedSettlementDiff must be an object when supplied");
  }
  const riskPolicyDecision = value.riskPolicyDecision;
  if (
    riskPolicyDecision !== undefined &&
    (typeof riskPolicyDecision !== "object" || riskPolicyDecision === null || Array.isArray(riskPolicyDecision))
  ) {
    errors.push("riskPolicyDecision must be an object when supplied");
  }
  return errors.length > 0
    ? { ok: false, errors }
    : {
        ok: true,
        request: {
          settlementPackage: settlementPackage as Phase21OnChainSettlementPackage,
          indexedSettlementDiff: indexedSettlementDiff as Phase21SettlementIndexerDiff | undefined,
          riskPolicyDecision: riskPolicyDecision as Phase15RiskPolicyDecision | undefined,
        },
      };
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

function parsePath(request: IncomingMessage): string {
  const url = new URL(request.url ?? "/", "http://phase21-settlement-validator.local");
  return url.pathname;
}

async function readJsonBody(request: IncomingMessage): Promise<unknown> {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of request) {
    const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    size += buffer.length;
    if (size > JSON_LIMIT_BYTES) throw new Error("phase21_settlement_validator_http_json_body_too_large");
    chunks.push(buffer);
  }
  if (chunks.length === 0) return undefined;
  const text = Buffer.concat(chunks).toString("utf8");
  return text.length > 0 ? JSON.parse(text) : undefined;
}

function writeJson(response: ServerResponse, statusCode: number, responseHeaders: Record<string, string>, body: unknown): void {
  response.writeHead(statusCode, responseHeaders);
  response.end(JSON.stringify(body));
}

function headers(): Record<string, string> {
  return {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
    "x-phase21-authority": "non_canonical_settlement_validator_http_service",
    "x-canonical-authority": "false",
  };
}

function listen(server: Server, port: number): Promise<void> {
  return new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(port, () => {
      server.off("error", reject);
      resolve();
    });
  });
}

function closeServer(server: Server): Promise<void> {
  return new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
}

function optionalPositiveInteger(value: string | undefined, fallback: number): number {
  if (value === undefined || value.trim() === "") return fallback;
  const parsed = Number.parseInt(value, 10);
  if (!Number.isSafeInteger(parsed) || parsed <= 0 || String(parsed) !== value.trim()) {
    throw new Error("Phase 21 settlement validator port must be a positive integer");
  }
  return parsed;
}

function messageFromError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  startPhase21SettlementValidatorHttpServer({ env: process.env })
    .then((handle) => {
      process.stdout.write(`Phase 21 settlement validator HTTP service listening on port ${handle.port}\n`);
      const shutdown = async () => {
        await handle.close();
        process.exit(0);
      };
      process.once("SIGINT", shutdown);
      process.once("SIGTERM", shutdown);
    })
    .catch((error) => {
      process.stderr.write(`${messageFromError(error)}\n`);
      process.exit(1);
    });
}
