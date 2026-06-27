import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import {
  evaluatePhase21ProductionEvidenceReadiness,
  type Phase21ProductionEvidenceInput,
  type Phase21ProductionEvidenceReport,
} from "../release/phase20_release_gate_checker_20260521";

export interface Phase21ProductionEvidenceCliIo {
  readText(path: string): Promise<string>;
  writeText(path: string, text: string): Promise<void>;
  stdout(text: string): void;
  stderr(text: string): void;
  env: Record<string, string | undefined>;
}

interface ParsedArgs {
  inputPath?: string;
  outputPath?: string;
  pretty: boolean;
  flagValues: Partial<Phase21ProductionEvidenceInput>;
}

type EvidenceKey = keyof Phase21ProductionEvidenceInput;

const EVIDENCE_FIELDS: Array<{ key: EvidenceKey; flag: string; env: string }> = [
  { key: "gitRemoteConfigured", flag: "--git-remote-configured", env: "PHASE21_GIT_REMOTE_CONFIGURED" },
  {
    key: "remoteCiRunHistoryPresent",
    flag: "--remote-ci-run-history-present",
    env: "PHASE21_REMOTE_CI_RUN_HISTORY_PRESENT",
  },
  { key: "liveRpcCredentialsPresent", flag: "--live-rpc-credentials-present", env: "PHASE21_LIVE_RPC_CREDENTIALS_PRESENT" },
  {
    key: "baseSepoliaDeploymentExecuted",
    flag: "--base-sepolia-deployment-executed",
    env: "PHASE21_BASE_SEPOLIA_DEPLOYMENT_EXECUTED",
  },
  {
    key: "sourceVerificationCompleted",
    flag: "--source-verification-completed",
    env: "PHASE21_SOURCE_VERIFICATION_COMPLETED",
  },
  {
    key: "deployedDatabaseDryRunCompleted",
    flag: "--deployed-database-dry-run-completed",
    env: "PHASE21_DEPLOYED_DATABASE_DRY_RUN_COMPLETED",
  },
  {
    key: "hostedServiceDeploymentPresent",
    flag: "--hosted-service-deployment-present",
    env: "PHASE21_HOSTED_SERVICE_DEPLOYMENT_PRESENT",
  },
  {
    key: "deployedMonitoringAlertingPresent",
    flag: "--deployed-monitoring-alerting-present",
    env: "PHASE21_DEPLOYED_MONITORING_ALERTING_PRESENT",
  },
  {
    key: "productionDrRestoreCompleted",
    flag: "--production-dr-restore-completed",
    env: "PHASE21_PRODUCTION_DR_RESTORE_COMPLETED",
  },
  { key: "formalGasReviewCompleted", flag: "--formal-gas-review-completed", env: "PHASE21_FORMAL_GAS_REVIEW_COMPLETED" },
  {
    key: "governanceTimelockReviewCompleted",
    flag: "--governance-timelock-review-completed",
    env: "PHASE21_GOVERNANCE_TIMELOCK_REVIEW_COMPLETED",
  },
  { key: "externalAuditCompleted", flag: "--external-audit-completed", env: "PHASE21_EXTERNAL_AUDIT_COMPLETED" },
  { key: "signingSecretsManaged", flag: "--signing-secrets-managed", env: "PHASE21_SIGNING_SECRETS_MANAGED" },
  { key: "signedArtifactsProduced", flag: "--signed-artifacts-produced", env: "PHASE21_SIGNED_ARTIFACTS_PRODUCED" },
  { key: "platformExportsExecuted", flag: "--platform-exports-executed", env: "PHASE21_PLATFORM_EXPORTS_EXECUTED" },
  {
    key: "godotWebEvidenceBundlePresent",
    flag: "--godot-web-evidence-bundle-present",
    env: "PHASE21_GODOT_WEB_EVIDENCE_BUNDLE_PRESENT",
  },
  {
    key: "webBrowserMatrixSmokePresent",
    flag: "--web-browser-matrix-smoke-present",
    env: "PHASE21_WEB_BROWSER_MATRIX_SMOKE_PRESENT",
  },
  {
    key: "desktopInstallerSmokeEvidencePresent",
    flag: "--desktop-installer-smoke-evidence-present",
    env: "PHASE21_DESKTOP_INSTALLER_SMOKE_EVIDENCE_PRESENT",
  },
  {
    key: "mobileStoreReadinessEvidencePresent",
    flag: "--mobile-store-readiness-evidence-present",
    env: "PHASE21_MOBILE_STORE_READINESS_EVIDENCE_PRESENT",
  },
  {
    key: "manifestTrustEvidencePresent",
    flag: "--manifest-trust-evidence-present",
    env: "PHASE21_MANIFEST_TRUST_EVIDENCE_PRESENT",
  },
  {
    key: "platformExportEvidenceBundlePresent",
    flag: "--platform-export-evidence-bundle-present",
    env: "PHASE21_PLATFORM_EXPORT_EVIDENCE_BUNDLE_PRESENT",
  },
  {
    key: "platformPromotionEvidencePresent",
    flag: "--platform-promotion-evidence-present",
    env: "PHASE21_PLATFORM_PROMOTION_EVIDENCE_PRESENT",
  },
  {
    key: "promotionPipelineEvidencePresent",
    flag: "--promotion-pipeline-evidence-present",
    env: "PHASE21_PROMOTION_PIPELINE_EVIDENCE_PRESENT",
  },
  { key: "releaseApprovalsPresent", flag: "--release-approvals-present", env: "PHASE21_RELEASE_APPROVALS_PRESENT" },
  {
    key: "platformLegalSecurityPrivacyApprovalsPresent",
    flag: "--platform-legal-security-privacy-approvals-present",
    env: "PHASE21_PLATFORM_LEGAL_SECURITY_PRIVACY_APPROVALS_PRESENT",
  },
];

const FLAG_TO_KEY = new Map(EVIDENCE_FIELDS.map((field) => [field.flag, field.key] as const));
const USAGE = [
  "Usage: npm run evidence:production -- [--input evidence.json] [boolean flags] [--out report.json] [--pretty]",
  "",
  "Produces a non-canonical Phase 21 production evidence report from explicit booleans.",
  "If --input is supplied, boolean flags are rejected to avoid ambiguous operator evidence.",
].join("\n");

export async function runPhase21ProductionEvidenceCli(
  args: readonly string[] = process.argv.slice(2),
  io: Phase21ProductionEvidenceCliIo = nodeIo,
): Promise<Phase21ProductionEvidenceReport> {
  const parsed = parseArgs(args);
  const input = parsed.inputPath
    ? validateProductionEvidenceInput(JSON.parse(await io.readText(parsed.inputPath)))
    : buildInputFromEnvAndFlags(io.env, parsed.flagValues);
  const report = evaluatePhase21ProductionEvidenceReadiness(input);
  const json = `${JSON.stringify(report, null, parsed.pretty ? 2 : 0)}\n`;
  if (parsed.outputPath) await io.writeText(parsed.outputPath, json);
  else io.stdout(json);
  if (report.status !== "ready_for_release_review") {
    io.stderr(`Phase 21 production evidence blocked: ${report.blockers.join(", ")}\n`);
  }
  return report;
}

export function buildPhase21ProductionEvidenceInputFromEnv(
  env: Record<string, string | undefined>,
): Phase21ProductionEvidenceInput {
  return buildInputFromEnvAndFlags(env, {});
}

function parseArgs(args: readonly string[]): ParsedArgs {
  const parsed: ParsedArgs = { pretty: false, flagValues: {} };
  for (let index = 0; index < args.length; index++) {
    const arg = args[index];
    if (arg === "--help" || arg === "-h") throw new CliUsageError(USAGE);
    if (arg === "--pretty") {
      parsed.pretty = true;
      continue;
    }
    const key = FLAG_TO_KEY.get(arg);
    if (key) {
      parsed.flagValues[key] = true;
      continue;
    }
    const value = args[index + 1];
    if (!value || value.startsWith("--")) throw new CliUsageError(`Missing value for ${arg}\n\n${USAGE}`);
    if (arg === "--input") parsed.inputPath = value;
    else if (arg === "--out") parsed.outputPath = value;
    else throw new CliUsageError(`Unknown argument: ${arg}\n\n${USAGE}`);
    index++;
  }
  if (parsed.inputPath && Object.keys(parsed.flagValues).length > 0) {
    throw new CliUsageError(`Do not combine --input with boolean evidence flags.\n\n${USAGE}`);
  }
  return parsed;
}

function buildInputFromEnvAndFlags(
  env: Record<string, string | undefined>,
  flagValues: Partial<Phase21ProductionEvidenceInput>,
): Phase21ProductionEvidenceInput {
  return Object.fromEntries(
    EVIDENCE_FIELDS.map(({ key, env: envKey }) => [key, flagValues[key] ?? parseBooleanEnv(env[envKey]) ?? false]),
  ) as Phase21ProductionEvidenceInput;
}

function validateProductionEvidenceInput(value: unknown): Phase21ProductionEvidenceInput {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new CliUsageError("Production evidence input must be a JSON object.");
  }
  const record = value as Record<string, unknown>;
  const input = {} as Phase21ProductionEvidenceInput;
  for (const { key } of EVIDENCE_FIELDS) {
    if (typeof record[key] !== "boolean") {
      throw new CliUsageError(`Production evidence field must be boolean: ${key}`);
    }
    input[key] = record[key];
  }
  return input;
}

function parseBooleanEnv(value: string | undefined): boolean | undefined {
  if (value === undefined || value === "") return undefined;
  const normalized = value.trim().toLowerCase();
  if (["1", "true", "yes", "y", "on"].includes(normalized)) return true;
  if (["0", "false", "no", "n", "off"].includes(normalized)) return false;
  throw new CliUsageError(`Invalid boolean environment value: ${value}`);
}

function messageFromError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

class CliUsageError extends Error {}

const nodeIo: Phase21ProductionEvidenceCliIo = {
  readText: (path) => readFile(path, "utf8"),
  writeText: (path, text) => writeFile(path, text, "utf8"),
  stdout: (text) => process.stdout.write(text),
  stderr: (text) => process.stderr.write(text),
  env: process.env,
};

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  runPhase21ProductionEvidenceCli().then(
    (report) => {
      process.exitCode = report.status === "ready_for_release_review" ? 0 : 2;
    },
    (error) => {
      process.stderr.write(`${messageFromError(error)}\n`);
      process.exitCode = error instanceof CliUsageError ? 2 : 1;
    },
  );
}
