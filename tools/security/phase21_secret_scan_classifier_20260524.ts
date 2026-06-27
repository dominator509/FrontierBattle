import { createHash } from "node:crypto";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const NON_CANONICAL_AUTHORITY = "non_canonical_secret_scan_classifier";

const SECRET_PATTERNS: { marker: Phase21SecretMarker; pattern: RegExp }[] = [
  { marker: "private_key", pattern: /\b(?:private[_\-\s]?keys?|privateKey|DEPLOYER_PRIVATE_KEY)\b/i },
  { marker: "seed_phrase", pattern: /\bseed[_\-\s]?phrases?\b/i },
  { marker: "mnemonic", pattern: /\bmnemonics?\b/i },
  { marker: "auth_token", pattern: /\bauth[_\-\s]?tokens?\b/i },
  { marker: "authorization_header", pattern: /\bauthorization\s*:/i },
  { marker: "bearer_token", pattern: /\bbearer\s+(?:token|[a-z0-9._\-]+)/i },
  { marker: "x_api_key", pattern: /\bx-api-key\b/i },
  { marker: "session_cookie", pattern: /\bsession_cookie\b/i },
  { marker: "wallet_secret", pattern: /\bwallet[_\-\s]?secret(?:s)?\b/i },
  { marker: "synthetic_secret", pattern: /\b(?:secret-password|not-a-committed-secret)\b/i },
];

const DEFAULT_EXCLUDED_DIRECTORIES = new Set([
  ".git",
  ".godot",
  "node_modules",
  "out",
  "cache",
]);

const TEXT_EXTENSIONS = new Set([
  ".cfg",
  ".csv",
  ".gd",
  ".json",
  ".lock",
  ".md",
  ".py",
  ".sol",
  ".toml",
  ".ts",
  ".txt",
  ".yaml",
  ".yml",
]);

export type Phase21SecretMarker =
  | "private_key"
  | "seed_phrase"
  | "mnemonic"
  | "auth_token"
  | "authorization_header"
  | "bearer_token"
  | "x_api_key"
  | "session_cookie"
  | "wallet_secret"
  | "synthetic_secret";

export type Phase21SecretFindingClassification =
  | "documentation_policy_reference"
  | "env_var_reference"
  | "redaction_or_scanner_rule"
  | "test_or_fixture_marker"
  | "vendored_dependency_fixture"
  | "potential_committed_secret";

export interface Phase21SecretScanFile {
  path: string;
  text: string;
}

export interface Phase21SecretScanFinding {
  path: string;
  line: number;
  column: number;
  marker: Phase21SecretMarker;
  excerpt: string;
}

export interface Phase21ClassifiedSecretFinding {
  finding: Phase21SecretScanFinding;
  classification: Phase21SecretFindingClassification;
  severity: "allowed" | "warning" | "blocker";
  reason: string;
}

export interface Phase21SecretScanReport {
  schemaVersion: "phase21.secret_scan.classification.v1";
  authority: typeof NON_CANONICAL_AUTHORITY;
  reportHash: string;
  status: "passed" | "failed";
  checks: string[];
  warnings: string[];
  blockers: string[];
  scannedFileCount: number;
  findingCount: number;
  classificationCounts: Record<Phase21SecretFindingClassification, number>;
  findings: Phase21ClassifiedSecretFinding[];
}

export function isPhase21SecretScanCanonicalAuthority(): boolean {
  return false;
}

export function collectPhase21SecretScanFiles(rootPath: string): Phase21SecretScanFile[] {
  const files: Phase21SecretScanFile[] = [];

  function visit(currentPath: string): void {
    const stats = statSync(currentPath);
    if (stats.isDirectory()) {
      const directoryName = currentPath.split(/[\\/]/).pop() ?? "";
      if (DEFAULT_EXCLUDED_DIRECTORIES.has(directoryName)) return;

      for (const entry of readdirSync(currentPath)) {
        visit(join(currentPath, entry));
      }
      return;
    }

    if (!stats.isFile() || stats.size > 1_000_000) return;

    const normalizedPath = normalizePath(relative(rootPath, currentPath));
    if (!shouldScanTextPath(normalizedPath)) return;

    files.push({
      path: normalizedPath,
      text: readFileSync(currentPath, "utf8"),
    });
  }

  visit(rootPath);
  return files;
}

export function evaluatePhase21SecretScan(input: { files: Phase21SecretScanFile[] }): Phase21SecretScanReport {
  const findings = input.files.flatMap(scanPhase21SecretPatterns);
  const classifiedFindings = findings.map(classifyPhase21SecretFinding);
  const blockers = classifiedFindings
    .filter((finding) => finding.severity === "blocker")
    .map((finding) => `unclassified_secret_pattern:${finding.finding.path}:${finding.finding.line}`);
  const warnings = classifiedFindings
    .filter((finding) => finding.severity === "warning")
    .map((finding) => `${finding.classification}:${finding.finding.path}:${finding.finding.line}`);
  const checks = ["secret_scan_files_scanned", "secret_scan_patterns_classified"];

  if (blockers.length === 0) checks.push("secret_scan_no_unclassified_secret_patterns");

  return finalizePhase21SecretScanReport({
    schemaVersion: "phase21.secret_scan.classification.v1",
    authority: NON_CANONICAL_AUTHORITY,
    status: blockers.length === 0 ? "passed" : "failed",
    checks,
    warnings,
    blockers,
    scannedFileCount: input.files.length,
    findingCount: classifiedFindings.length,
    classificationCounts: countClassifications(classifiedFindings),
    findings: classifiedFindings,
  });
}

function finalizePhase21SecretScanReport(
  report: Omit<Phase21SecretScanReport, "reportHash">,
): Phase21SecretScanReport {
  return {
    ...report,
    reportHash: computePhase21SecretScanReportHash(report),
  };
}

export function computePhase21SecretScanReportHash(
  report: Phase21SecretScanReport | Omit<Phase21SecretScanReport, "reportHash">,
): string {
  const payload = { ...report } as Record<string, unknown>;
  delete payload.reportHash;
  return stableHash(payload);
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

function scanPhase21SecretPatterns(file: Phase21SecretScanFile): Phase21SecretScanFinding[] {
  const findings: Phase21SecretScanFinding[] = [];
  const lines = file.text.split(/\r?\n/);

  lines.forEach((line, index) => {
    for (const { marker, pattern } of SECRET_PATTERNS) {
      const match = line.match(pattern);
      if (!match || match.index === undefined) continue;

      findings.push({
        path: normalizePath(file.path),
        line: index + 1,
        column: match.index + 1,
        marker,
        excerpt: line.trim(),
      });
    }
  });

  return findings;
}

function classifyPhase21SecretFinding(finding: Phase21SecretScanFinding): Phase21ClassifiedSecretFinding {
  const path = normalizePath(finding.path).toLowerCase();
  const excerpt = finding.excerpt.toLowerCase();

  if (path.includes("chain/contracts/lib/forge-std/")) {
    return classification(finding, "vendored_dependency_fixture", "warning", "vendored forge-std test/helper fixture");
  }

  if (isTestOrFixturePath(path)) {
    return classification(finding, "test_or_fixture_marker", "allowed", "test or fixture marker used to prove redaction");
  }

  if (isRedactionOrScannerRulePath(path)) {
    return classification(finding, "redaction_or_scanner_rule", "allowed", "redaction or scanner rule marker");
  }

  if (isHostedIndexerMetadataReference(excerpt)) {
    return classification(finding, "env_var_reference", "allowed", "hosted indexer metadata reference used for rehearsal configuration");
  }

  if (isLikelyAssignment(excerpt) && !isPlaceholderOrEnvReference(excerpt)) {
    return classification(finding, "potential_committed_secret", "blocker", "secret-like assignment outside allowed fixtures");
  }

  if (isInlinePolicyReference(excerpt)) {
    return classification(finding, "documentation_policy_reference", "allowed", "inline policy or scaffold boundary reference");
  }

  if (isPlaceholderOrEnvReference(excerpt)) {
    return classification(finding, "env_var_reference", "allowed", "environment variable or placeholder reference");
  }

  if (isHostedIndexerMetadataReference(excerpt)) {
    return classification(finding, "env_var_reference", "allowed", "hosted indexer metadata reference used for rehearsal configuration");
  }

  if (isDocumentationPath(path)) {
    return classification(finding, "documentation_policy_reference", "allowed", "documentation policy or checklist reference");
  }

  return classification(finding, "potential_committed_secret", "blocker", "secret-like marker outside an approved classification");
}

function classification(
  finding: Phase21SecretScanFinding,
  classificationName: Phase21SecretFindingClassification,
  severity: Phase21ClassifiedSecretFinding["severity"],
  reason: string,
): Phase21ClassifiedSecretFinding {
  return {
    finding,
    classification: classificationName,
    severity,
    reason,
  };
}

function countClassifications(
  findings: Phase21ClassifiedSecretFinding[],
): Record<Phase21SecretFindingClassification, number> {
  const counts: Record<Phase21SecretFindingClassification, number> = {
    documentation_policy_reference: 0,
    env_var_reference: 0,
    redaction_or_scanner_rule: 0,
    test_or_fixture_marker: 0,
    vendored_dependency_fixture: 0,
    potential_committed_secret: 0,
  };

  for (const finding of findings) {
    counts[finding.classification] += 1;
  }

  return counts;
}

function isTestOrFixturePath(path: string): boolean {
  return (
    path.startsWith("tests/") ||
    path.includes("-fixtures/") ||
    path.includes("/fixtures/") ||
    path.includes("content/") && path.includes("fixtures")
  );
}

function isDocumentationPath(path: string): boolean {
  return (
    path.endsWith(".md") ||
    path.includes("checklist") ||
    path.includes("roadmap") ||
    path.includes("gaps_for_codex") ||
    path.includes("changelog") ||
    path.includes("decisions")
  );
}

function isRedactionOrScannerRulePath(path: string): boolean {
  return (
    path.includes("phase18_telemetry_redactor") ||
    path.includes("phase18_telemetry_restore_drill_cli") ||
    path.includes("phase18_telemetry_ingest_api") ||
    path.includes("phase08_indexer_runtime_config") ||
    path.includes("phase08_indexer_operations_readiness") ||
    path.includes("phase09_gui_manifest_verifier") ||
    path.includes("phase19_abuse_case_matrix") ||
    path.includes("phase19_security_gate_model") ||
    path.includes("phase17_creator_manifest_sign_cli") ||
    path.includes("phase21_canon_package_sign_cli") ||
    path.includes("phase21_contract_deployment_evidence_audit_cli") ||
    path.includes("phase21_release_manifest_sign_cli") ||
    path.includes("phase21_settlement_broadcast_cli") ||
    path.includes("phase21_settlement_execute_cli") ||
    path.includes("phase21_secret_scan_classifier")
  );
}

function isPlaceholderOrEnvReference(excerpt: string): boolean {
  return (
    excerpt.includes("process.env") ||
    excerpt.includes("vm.env") ||
    excerpt.includes("--deployer-key") ||
    excerpt.includes("--private-key") ||
    excerpt.includes("deployer-key") ||
    excerpt.includes("deployer_private_key") ||
    excerpt.includes("deployerprivatekey") ||
    excerpt.includes("placeholder") ||
    excerpt.includes("example.invalid") ||
    excerpt.includes("redacted") ||
    excerpt.includes("not-a-committed-secret")
  );
}

function isHostedIndexerMetadataReference(excerpt: string): boolean {
  return (
    excerpt.includes("indexer-hosted") ||
    excerpt.includes("hosted-auth") ||
    excerpt.includes("hosted_auth") ||
    excerpt.includes("indexer_hosted")
  );
}

function isInlinePolicyReference(excerpt: string): boolean {
  return excerpt.includes("does not require") || excerpt.includes("do not commit") || excerpt.includes("never commit");
}

function isLikelyAssignment(excerpt: string): boolean {
  return /(?:private[_\-\s]?key|privatekey|mnemonic|auth[_\-\s]?token|authorization|x-api-key|session_cookie|wallet[_\-\s]?secret)\s*[:=]\s*["']?[^\s"']+/i.test(
    excerpt,
  );
}

function shouldScanTextPath(path: string): boolean {
  const lower = path.toLowerCase();
  const extensionMatch = lower.match(/(\.[^.\\/]+)$/);
  return extensionMatch ? TEXT_EXTENSIONS.has(extensionMatch[1] ?? "") : false;
}

function normalizePath(path: string): string {
  return path.replace(/\\/g, "/");
}
