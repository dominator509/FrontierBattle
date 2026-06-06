import { createHash } from "node:crypto";
import { validatePhase13Proposal, validatePhase13ProposalSchema, type Phase13ValidationFinding } from "./phase13_proposal_validator_20260521";

export function stableStringify(value: unknown): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(",")}]`;
  const obj = value as Record<string, unknown>;
  return `{${Object.keys(obj)
    .sort()
    .map((key) => `${JSON.stringify(key)}:${stableStringify(obj[key])}`)
    .join(",")}}`;
}

export function hashProposalPayload(payload: unknown): string {
  return `sha256:${createHash("sha256").update(stableStringify(payload), "utf8").digest("hex")}`;
}

export interface Phase13PackagedProposal {
  schema_version: "phase13.package.20260521";
  authority: "non_canonical_governance_proposal_package";
  canonicalAuthority: false;
  settlementAuthority: false;
  activationAuthority: false;
  status: "ready_for_governance_review" | "blocked";
  proposal_id?: string;
  proposal_type?: string;
  canonical_payload_hash: string;
  package_hash: string;
  schema_validation: {
    schemaPath: string;
    ok: boolean;
    errorCount: number;
  };
  findings: Phase13ValidationFinding[];
  blockers: string[];
  warnings: string[];
  checks: string[];
  packaged_at_note: "timestamp intentionally omitted from canonical hash";
  payload: unknown;
}

export function packageProposal(payload: unknown, schema?: unknown): Phase13PackagedProposal {
  const findings = validatePhase13Proposal(payload, schema);
  const schemaValidation = validatePhase13ProposalSchema(payload, schema);
  const canonical_payload_hash = hashProposalPayload(payload);
  const blockers = findings.filter((finding) => finding.severity === "error").map((finding) => finding.code);
  const warnings = [
    "governance_proposal_package_is_preview_only",
    ...findings.filter((finding) => finding.severity === "warning").map((finding) => finding.code),
  ];
  const checks = [
    ...(schemaValidation.ok ? ["governance_proposal_json_schema_valid"] : []),
    ...(blockers.length === 0 ? ["governance_proposal_boundaries_valid"] : []),
    "governance_proposal_hash_deterministic",
  ];
  const packageWithoutHash = {
    schema_version: "phase13.package.20260521" as const,
    authority: "non_canonical_governance_proposal_package" as const,
    canonicalAuthority: false as const,
    settlementAuthority: false as const,
    activationAuthority: false as const,
    status: blockers.length === 0 ? ("ready_for_governance_review" as const) : ("blocked" as const),
    proposal_id: readString(payload, "proposal_id"),
    proposal_type: readString(payload, "proposal_type"),
    canonical_payload_hash,
    schema_validation: {
      schemaPath: schemaValidation.schemaPath,
      ok: schemaValidation.ok,
      errorCount: schemaValidation.errorCount,
    },
    findings,
    blockers: Array.from(new Set(blockers)),
    warnings: Array.from(new Set(warnings)),
    checks,
    packaged_at_note: "timestamp intentionally omitted from canonical hash" as const,
    payload,
  };
  return {
    ...packageWithoutHash,
    package_hash: hashProposalPayload(packageWithoutHash),
  };
}

function readString(value: unknown, key: string): string | undefined {
  if (!value || typeof value !== "object" || Array.isArray(value)) return undefined;
  const entry = (value as Record<string, unknown>)[key];
  return typeof entry === "string" ? entry : undefined;
}
