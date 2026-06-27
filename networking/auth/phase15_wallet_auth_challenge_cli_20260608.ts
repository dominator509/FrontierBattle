import { createHash } from "node:crypto";
import { execFile } from "node:child_process";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

export const PHASE15_WALLET_AUTH_CHALLENGE_PATH =
  "content/network-fixtures/phase15_wallet_auth_challenge_20260608.json";

export const PHASE15_REQUIRED_WALLET_AUTH_CASES = [
  "dev_wallet_valid_session_challenge",
  "tampered_signature_rejected",
  "expired_challenge_rejected",
  "client_authority_claim_rejected",
] as const;

const ADDRESS_PATTERN = /^0x[a-fA-F0-9]{40}$/;
const SIGNATURE_PATTERN = /^0x[a-fA-F0-9]{130}$/;

export interface Phase15WalletAuthChallengeMatrix {
  schemaVersion: "phase15.wallet_auth_challenge_matrix.v1";
  matrixId: string;
  authority: "LOCAL_WALLET_AUTH_CHALLENGE_NOT_PRODUCTION_IDENTITY";
  canonicalAuthority: false;
  settlementAuthority: false;
  productionAuthAuthority: false;
  evaluationTime: string;
  validationPolicy: {
    requiresEthereumSignedMessageVerification: boolean;
    requiresSessionBinding: boolean;
    requiresNonce: boolean;
    requiresExpiration: boolean;
    clientCanAuthorizeSession: boolean;
    clientCanSettleCanon: boolean;
  };
  challenges: Phase15WalletAuthChallenge[];
}

export interface Phase15WalletAuthChallenge {
  challengeId: string;
  accountId: string;
  walletAddress: string;
  sessionId: string;
  nonce: string;
  issuedAt: string;
  expiresAt: string;
  message: string;
  signature: string;
  clientAuthorityClaimed: boolean;
  expected: {
    verified: boolean;
    acceptedForSessionHandoff: boolean;
    reasonCodes: string[];
  };
}

export interface Phase15WalletAuthChallengeCaseReport {
  challengeId: string;
  accountId: string;
  walletAddress: string;
  sessionId: string;
  verified: boolean;
  acceptedForSessionHandoff: boolean;
  reasonCodes: string[];
  challengeHash: string;
  verifier: "cast_wallet_verify";
  canonicalAuthority: false;
  settlementAuthority: false;
  productionAuthAuthority: false;
}

export interface Phase15WalletAuthChallengeReport {
  schemaVersion: "phase15.wallet_auth_challenge_report.v1";
  authority: "non_canonical_wallet_auth_challenge_rehearsal";
  reportHash: string;
  canonicalAuthority: false;
  settlementAuthority: false;
  productionAuthAuthority: false;
  status: "passed" | "blocked" | "failed";
  matrixPath?: string;
  matrixId?: string;
  challengeCount: number;
  acceptedChallengeIds: string[];
  rejectedChallengeIds: string[];
  coveredCaseIds: string[];
  missingCaseIds: string[];
  duplicateCaseIds: string[];
  cases: Phase15WalletAuthChallengeCaseReport[];
  blockers: string[];
  warnings: string[];
  checks: string[];
  matrixHash?: string;
}

export function computePhase15WalletAuthChallengeReportHash(report: Phase15WalletAuthChallengeReport): string {
  const { reportHash: _ignored, ...payload } = report;
  return stableHash(payload);
}

export type Phase15WalletSignatureVerifier = (
  challenge: Pick<Phase15WalletAuthChallenge, "walletAddress" | "message" | "signature">,
) => Promise<boolean>;

export function parsePhase15WalletAuthChallengeMatrix(text: string): Phase15WalletAuthChallengeMatrix {
  const parsed = JSON.parse(text) as Phase15WalletAuthChallengeMatrix;
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("phase15_wallet_auth_challenge_matrix_json_not_object");
  }
  return parsed;
}

export async function evaluatePhase15WalletAuthChallengeMatrix(
  matrix: Phase15WalletAuthChallengeMatrix,
  matrixPath = PHASE15_WALLET_AUTH_CHALLENGE_PATH,
  verifier: Phase15WalletSignatureVerifier = verifyWalletSignatureWithCast,
): Promise<Phase15WalletAuthChallengeReport> {
  const blockers: string[] = [];
  const warnings = [
    "wallet_auth_challenge_is_local_rehearsal_not_production_identity_provider",
    "production_wallet_authentication_requires_managed_nonce_store",
    "deployed_relay_auth_middleware_required_for_production",
    "session_authorization_remains_server_side",
  ];
  const checks: string[] = [];
  const challenges = Array.isArray(matrix.challenges) ? matrix.challenges : [];

  if (matrix.schemaVersion !== "phase15.wallet_auth_challenge_matrix.v1") blockers.push("matrix_schema_invalid");
  else checks.push("matrix_schema_valid");
  if (matrix.authority !== "LOCAL_WALLET_AUTH_CHALLENGE_NOT_PRODUCTION_IDENTITY") blockers.push("matrix_authority_invalid");
  else checks.push("matrix_authority_local_rehearsal");
  if (matrix.canonicalAuthority !== false) blockers.push("matrix_claims_canonical_authority");
  else checks.push("matrix_non_canonical");
  if (matrix.settlementAuthority !== false) blockers.push("matrix_claims_settlement_authority");
  else checks.push("matrix_non_settlement");
  if (matrix.productionAuthAuthority !== false) blockers.push("matrix_claims_production_auth_authority");
  else checks.push("matrix_not_production_auth");

  validatePolicy(matrix, blockers);

  const coveredCaseIds = challenges.map((challenge) => challenge.challengeId).filter(Boolean).sort();
  const missingCaseIds = PHASE15_REQUIRED_WALLET_AUTH_CASES.filter((caseId) => !coveredCaseIds.includes(caseId));
  if (missingCaseIds.length > 0) blockers.push("matrix_missing_required_wallet_auth_cases");
  else checks.push("matrix_required_wallet_auth_cases_present");
  const duplicateCaseIds = findDuplicates(challenges.map((challenge) => challenge.challengeId));
  if (duplicateCaseIds.length > 0) blockers.push("matrix_duplicate_wallet_auth_case_ids");

  const evaluationTimeMs = Date.parse(matrix.evaluationTime);
  if (!Number.isFinite(evaluationTimeMs)) blockers.push("matrix_evaluation_time_invalid");

  const cases: Phase15WalletAuthChallengeCaseReport[] = [];
  for (const challenge of challenges) {
    const prefix = `wallet_auth_case:${challenge.challengeId || "missing_id"}`;
    validateChallengeShape(prefix, challenge, blockers);

    const verified = await verifier(challenge).catch(() => false);
    const reasonCodes = computeReasonCodes(challenge, verified, evaluationTimeMs);
    const acceptedForSessionHandoff = verified && reasonCodes.length === 0;

    if (verified !== challenge.expected?.verified) blockers.push(`${prefix}:verified_expectation_mismatch`);
    if (acceptedForSessionHandoff !== challenge.expected?.acceptedForSessionHandoff) {
      blockers.push(`${prefix}:acceptance_expectation_mismatch`);
    }
    if (!sameSorted(reasonCodes, challenge.expected?.reasonCodes ?? [])) blockers.push(`${prefix}:reason_codes_mismatch`);

    if (verified) checks.push(`${prefix}:wallet_signature_verified`);
    else checks.push(`${prefix}:wallet_signature_rejected`);
    if (reasonCodes.includes("wallet_challenge_expired")) checks.push(`${prefix}:expiration_enforced`);
    if (reasonCodes.includes("client_authority_claimed")) checks.push(`${prefix}:client_authority_claim_rejected`);

    cases.push({
      challengeId: challenge.challengeId,
      accountId: challenge.accountId,
      walletAddress: challenge.walletAddress,
      sessionId: challenge.sessionId,
      verified,
      acceptedForSessionHandoff,
      reasonCodes,
      challengeHash: stableHash({
        challengeId: challenge.challengeId,
        accountId: challenge.accountId,
        walletAddress: challenge.walletAddress,
        sessionId: challenge.sessionId,
        nonce: challenge.nonce,
        issuedAt: challenge.issuedAt,
        expiresAt: challenge.expiresAt,
        message: challenge.message,
        signature: challenge.signature,
      }),
      verifier: "cast_wallet_verify",
      canonicalAuthority: false,
      settlementAuthority: false,
      productionAuthAuthority: false,
    });
  }

  if (cases.some((entry) => entry.acceptedForSessionHandoff)) checks.push("wallet_auth_acceptance_path_covered");
  if (cases.some((entry) => entry.reasonCodes.includes("wallet_signature_invalid"))) checks.push("wallet_signature_rejection_path_covered");
  if (cases.some((entry) => entry.reasonCodes.includes("wallet_challenge_expired"))) checks.push("wallet_challenge_expiration_path_covered");
  if (cases.some((entry) => entry.reasonCodes.includes("client_authority_claimed"))) checks.push("client_authority_rejection_path_covered");

  return finalizePhase15WalletAuthChallengeReport({
    schemaVersion: "phase15.wallet_auth_challenge_report.v1",
    authority: "non_canonical_wallet_auth_challenge_rehearsal",
    reportHash: "",
    canonicalAuthority: false,
    settlementAuthority: false,
    productionAuthAuthority: false,
    status: blockers.length === 0 ? "passed" : "blocked",
    matrixPath,
    matrixId: matrix.matrixId,
    challengeCount: challenges.length,
    acceptedChallengeIds: cases.filter((entry) => entry.acceptedForSessionHandoff).map((entry) => entry.challengeId).sort(),
    rejectedChallengeIds: cases.filter((entry) => !entry.acceptedForSessionHandoff).map((entry) => entry.challengeId).sort(),
    coveredCaseIds,
    missingCaseIds,
    duplicateCaseIds,
    cases,
    blockers: Array.from(new Set(blockers)).sort(),
    warnings,
    checks: Array.from(new Set(checks)).sort(),
    matrixHash: stableHash(matrix),
  });
}

export async function runPhase15WalletAuthChallengeCli(
  argv = process.argv.slice(2),
  io: {
    readText?: (path: string) => Promise<string>;
    writeText?: (path: string, text: string) => Promise<void>;
    stdout?: (text: string) => void;
    stderr?: (text: string) => void;
    verifier?: Phase15WalletSignatureVerifier;
  } = {},
): Promise<Phase15WalletAuthChallengeReport> {
  const input = parseArgs(argv);
  const readText = io.readText ?? ((path) => readFile(path, "utf8"));
  const writeText = io.writeText ?? ((path, text) => writeFile(path, text, "utf8"));
  const stdout = io.stdout ?? ((text) => process.stdout.write(text));
  const stderr = io.stderr ?? ((text) => process.stderr.write(text));
  const matrixPath = input.matrixPath ?? PHASE15_WALLET_AUTH_CHALLENGE_PATH;

  try {
    const matrix = parsePhase15WalletAuthChallengeMatrix(await readText(matrixPath));
    const report = await evaluatePhase15WalletAuthChallengeMatrix(matrix, matrixPath, io.verifier ?? verifyWalletSignatureWithCast);
    const rendered = JSON.stringify(report, null, input.pretty ? 2 : 0);
    if (input.outPath) await writeText(input.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    if (report.status !== "passed") stderr(`Phase 15 wallet auth challenge ${report.status}: ${report.blockers.join(", ")}\n`);
    return report;
  } catch (error) {
    const report = finalizePhase15WalletAuthChallengeReport({
      schemaVersion: "phase15.wallet_auth_challenge_report.v1",
      authority: "non_canonical_wallet_auth_challenge_rehearsal",
      reportHash: "",
      canonicalAuthority: false,
      settlementAuthority: false,
      productionAuthAuthority: false,
      status: "failed",
      matrixPath,
      challengeCount: 0,
      acceptedChallengeIds: [],
      rejectedChallengeIds: [],
      coveredCaseIds: [],
      missingCaseIds: [...PHASE15_REQUIRED_WALLET_AUTH_CASES],
      duplicateCaseIds: [],
      cases: [],
      blockers: [`phase15_wallet_auth_challenge_failed:${messageFromError(error)}`],
      warnings: ["wallet_auth_challenge_is_local_rehearsal_not_production_identity_provider"],
      checks: [],
    });
    const rendered = JSON.stringify(report, null, input.pretty ? 2 : 0);
    if (input.outPath) await writeText(input.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    stderr(`Phase 15 wallet auth challenge failed: ${messageFromError(error)}\n`);
    return report;
  }
}

function finalizePhase15WalletAuthChallengeReport(
  report: Phase15WalletAuthChallengeReport,
): Phase15WalletAuthChallengeReport {
  return {
    ...report,
    reportHash: computePhase15WalletAuthChallengeReportHash(report),
  };
}

async function verifyWalletSignatureWithCast(challenge: Pick<Phase15WalletAuthChallenge, "walletAddress" | "message" | "signature">): Promise<boolean> {
  try {
    await execFileAsync("cast", ["wallet", "verify", "--address", challenge.walletAddress, challenge.message, challenge.signature], {
      windowsHide: true,
    });
    return true;
  } catch {
    return false;
  }
}

function validatePolicy(matrix: Phase15WalletAuthChallengeMatrix, blockers: string[]): void {
  const policy = matrix.validationPolicy;
  if (policy?.requiresEthereumSignedMessageVerification !== true) blockers.push("policy_missing_ethereum_signed_message_verification");
  if (policy?.requiresSessionBinding !== true) blockers.push("policy_missing_session_binding");
  if (policy?.requiresNonce !== true) blockers.push("policy_missing_nonce");
  if (policy?.requiresExpiration !== true) blockers.push("policy_missing_expiration");
  if (policy?.clientCanAuthorizeSession !== false) blockers.push("policy_allows_client_session_authorization");
  if (policy?.clientCanSettleCanon !== false) blockers.push("policy_allows_client_canon_settlement");
}

function validateChallengeShape(prefix: string, challenge: Phase15WalletAuthChallenge, blockers: string[]): void {
  if (!challenge.challengeId?.trim()) blockers.push(`${prefix}:challenge_id_missing`);
  if (!challenge.accountId?.trim()) blockers.push(`${prefix}:account_id_missing`);
  if (!ADDRESS_PATTERN.test(challenge.walletAddress ?? "")) blockers.push(`${prefix}:wallet_address_invalid`);
  if (!challenge.sessionId?.trim()) blockers.push(`${prefix}:session_id_missing`);
  if (!challenge.nonce?.trim()) blockers.push(`${prefix}:nonce_missing`);
  if (!Number.isFinite(Date.parse(challenge.issuedAt))) blockers.push(`${prefix}:issued_at_invalid`);
  if (!Number.isFinite(Date.parse(challenge.expiresAt))) blockers.push(`${prefix}:expires_at_invalid`);
  if (!challenge.message?.includes(challenge.sessionId)) blockers.push(`${prefix}:message_missing_session_binding`);
  if (!challenge.message?.includes(challenge.nonce)) blockers.push(`${prefix}:message_missing_nonce_binding`);
  if (!SIGNATURE_PATTERN.test(challenge.signature ?? "")) blockers.push(`${prefix}:signature_invalid_shape`);
}

function computeReasonCodes(challenge: Phase15WalletAuthChallenge, verified: boolean, evaluationTimeMs: number): string[] {
  const reasonCodes: string[] = [];
  if (!verified) reasonCodes.push("wallet_signature_invalid");
  if (Number.isFinite(evaluationTimeMs) && Date.parse(challenge.expiresAt) <= evaluationTimeMs) {
    reasonCodes.push("wallet_challenge_expired");
  }
  if (challenge.clientAuthorityClaimed) reasonCodes.push("client_authority_claimed");
  return reasonCodes.sort();
}

function parseArgs(argv: string[]): { matrixPath?: string; outPath?: string; pretty: boolean } {
  const input: { matrixPath?: string; outPath?: string; pretty: boolean } = { pretty: false };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--matrix") input.matrixPath = requireValue(argv, ++index, arg);
    else if (arg === "--out") input.outPath = requireValue(argv, ++index, arg);
    else if (arg === "--pretty") input.pretty = true;
    else if (arg === "--help" || arg === "-h") {
      throw new Error("usage: npm run network:wallet-auth -- [--matrix matrix.json] [--out report.json] [--pretty]");
    } else {
      throw new Error(`unknown_arg:${arg}`);
    }
  }
  return input;
}

function sameSorted(left: string[], right: string[]): boolean {
  return JSON.stringify([...left].sort()) === JSON.stringify([...right].sort());
}

function findDuplicates(values: string[]): string[] {
  const seen = new Set<string>();
  const duplicates = new Set<string>();
  for (const value of values) {
    if (seen.has(value)) duplicates.add(value);
    seen.add(value);
  }
  return Array.from(duplicates).sort();
}

function stableHash(value: unknown): string {
  return `sha256:${createHash("sha256").update(JSON.stringify(stableJson(value))).digest("hex")}`;
}

function stableJson(value: unknown): unknown {
  if (Array.isArray(value)) return value.map((item) => stableJson(item));
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>)
        .sort(([left], [right]) => left.localeCompare(right))
        .map(([key, entry]) => [key, stableJson(entry)]),
    );
  }
  return value;
}

function requireValue(argv: string[], index: number, flag: string): string {
  const value = argv[index];
  if (!value || value.startsWith("--")) throw new Error(`missing_value:${flag}`);
  return value;
}

function messageFromError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  runPhase15WalletAuthChallengeCli().then((report) => {
    process.exitCode = report.status === "passed" ? 0 : 2;
  });
}
