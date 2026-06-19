import { createHash } from "node:crypto";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

type RetrofitStatus = "passed" | "blocked";

interface RetrofitValidationReport {
  schemaVersion: "phase21.trinity_retrofit_validation.v1";
  authority: "non_canonical_trinity_retrofit_overlay_validator";
  canonicalAuthority: false;
  settlementAuthority: false;
  status: RetrofitStatus;
  requiredSpecDocs: readonly string[];
  aiContextDocs: readonly string[];
  queueEntryCount: number;
  checks: readonly string[];
  warnings: readonly string[];
  blockers: readonly string[];
  reportHash: string;
}

interface QueueEntry {
  [field: string]: string;
}

const REQUIRED_SPEC_DOCS = [
  "ADOPTION_LADDER.md",
  "AGENT_HARNESS.md",
  "DRIFT_CONTROL.md",
  "FLOW_CONTROL.md",
  "GAP_PROTOCOL.md",
  "HANDOFF_QUEUE.md",
  "HANDOFF_QUEUE_SCHEMA.md",
  "LEGACY_GAP_SCHEMA.md",
  "MANIFEST.md",
  "PROJECT_STATE.md",
  "PROVISIONING.md",
  "REPO_INVENTORY.md",
  "RETROFIT_BOOTSTRAP.md",
  "ROLLBACK_PROTOCOL.md",
] as const;

const AI_CONTEXT_DOCS = [
  "docs/ai/REPO_BRIEF.md",
  "docs/ai/ARCHITECTURE_MAP.md",
  "docs/ai/API_CONTRACTS.md",
  "docs/ai/HANDOFF_LOG.md",
] as const;

const REQUIRED_LEGACY_GAP_FIELDS = [
  "id",
  "discovered_during",
  "existing_since",
  "drift_category",
  "risk_tier",
  "remediation_deferred_until",
  "scope",
  "blocker",
  "owner",
  "logged_by",
  "logged_at",
  "phase",
  "status",
] as const;

const BLOCKED_QUEUE_STATUSES = ["DEFERRED", "STALE"] as const;

const UNSAFE_AUTHORITY_PATTERNS = [
  /\bcanonicalAuthority\s*:\s*true\b/i,
  /\bsettlementAuthority\s*:\s*true\b/i,
  /\bproductionAuthority\s*:\s*true\b/i,
  /\bclaimsProductionComplete\s*:\s*true\b/i,
  /\bplatformApproval\s*:\s*approved\b/i,
  /\blegalApproval\s*:\s*approved\b/i,
  /\bsecurityApproval\s*:\s*approved\b/i,
  /\bprivacyApproval\s*:\s*approved\b/i,
  /\bexternalAudit\s*:\s*complete\b/i,
  /\bsignedExports\s*:\s*approved\b/i,
] as const;

export function computePhase21TrinityRetrofitValidationReportHash(
  report: RetrofitValidationReport | Omit<RetrofitValidationReport, "reportHash">,
): string {
  const unsigned = { ...report } as Partial<RetrofitValidationReport>;
  delete unsigned.reportHash;
  return stableHash(unsigned);
}

export function buildPhase21TrinityRetrofitValidationReport(root = process.cwd()): RetrofitValidationReport {
  const checks: string[] = [];
  const warnings: string[] = [];
  const blockers: string[] = [];

  for (const doc of REQUIRED_SPEC_DOCS) {
    const path = join(root, "spec", doc);
    if (fileExists(path)) checks.push(`retrofit_spec_doc_present:${doc}`);
    else blockers.push(`retrofit_spec_doc_missing:${doc}`);
  }

  for (const doc of AI_CONTEXT_DOCS) {
    const text = readRequiredText(root, doc, blockers);
    if (!text) continue;
    checks.push(`ai_context_doc_present:${doc}`);
    if (hasPlaceholderBody(text)) blockers.push(`ai_context_doc_placeholder_body:${doc}`);
    else checks.push(`ai_context_doc_filled:${doc}`);
  }

  const projectState = readRequiredText(root, "spec/PROJECT_STATE.md", blockers);
  if (projectState) {
    requireText(projectState, "SOURCE_OF_TRUTH_INDEX_PHASE21_20260521.md", "project_state_source_of_truth_pointer", checks, blockers);
    requireText(projectState, "GAPS_FOR_CODEX_PHASE21_20260521.md", "project_state_phase21_gap_pointer", checks, blockers);
  }

  const handoffQueue = readRequiredText(root, "spec/HANDOFF_QUEUE.md", blockers);
  const queueEntries = handoffQueue ? parseQueueEntries(handoffQueue) : [];
  if (handoffQueue) {
    requireText(handoffQueue, "active_software_backlog: \"GAPS_FOR_CODEX_PHASE21_20260521.md\"", "handoff_queue_points_to_phase21_backlog", checks, blockers);
    validateQueueEntries(queueEntries, checks, blockers);
  }

  const gapProtocol = readRequiredText(root, "spec/GAP_PROTOCOL.md", blockers);
  if (gapProtocol) {
    requireText(gapProtocol, "GAPS_FOR_CODEX_PHASE21_20260521.md", "gap_protocol_preserves_phase21_backlog", checks, blockers);
  }

  validateNoUnsafeAuthorityClaims(root, ["spec", "docs/ai"], checks, blockers);

  warnings.push("trinity_retrofit_overlay_is_process_context_not_production_evidence");
  warnings.push("active_software_gap_backlog_remains_phase21");
  warnings.push("external_approvals_and_hosted_services_remain_external");

  return finalizeRetrofitValidationReport({
    schemaVersion: "phase21.trinity_retrofit_validation.v1",
    authority: "non_canonical_trinity_retrofit_overlay_validator",
    canonicalAuthority: false,
    settlementAuthority: false,
    status: blockers.length === 0 ? "passed" : "blocked",
    requiredSpecDocs: REQUIRED_SPEC_DOCS,
    aiContextDocs: AI_CONTEXT_DOCS,
    queueEntryCount: queueEntries.length,
    checks,
    warnings,
    blockers,
  });
}

function finalizeRetrofitValidationReport(
  report: Omit<RetrofitValidationReport, "reportHash">,
): RetrofitValidationReport {
  return {
    ...report,
    reportHash: computePhase21TrinityRetrofitValidationReportHash(report),
  };
}

function validateQueueEntries(entries: readonly QueueEntry[], checks: string[], blockers: string[]): void {
  if (entries.length === 0) {
    blockers.push("handoff_queue_entries_missing");
    return;
  }
  checks.push("handoff_queue_entries_present");

  entries.forEach((entry, index) => {
    const label = entry.id || `entry_${index}`;
    if (!/^LEGACY-GAP-\d{4}-\d{2}-\d{2}-\d{3}$|^GAP-\d{4}-\d{2}-\d{2}-\d{3}$/.test(entry.id ?? "")) {
      blockers.push(`handoff_queue_id_invalid:${label}`);
    }
    for (const field of REQUIRED_LEGACY_GAP_FIELDS) {
      if (!entry[field]) blockers.push(`handoff_queue_field_missing:${label}:${field}`);
    }
    if (entry.owner && entry.logged_by && entry.owner === entry.logged_by) {
      blockers.push(`handoff_queue_owner_matches_logged_by:${label}`);
    }
    if (entry.phase !== "RETROFIT") blockers.push(`handoff_queue_phase_invalid:${label}`);
    if (!/^(OPEN|RESOLVED|DEFERRED|ESCALATED|STALE)$/.test(entry.status ?? "")) {
      blockers.push(`handoff_queue_status_invalid:${label}`);
    }
    if (BLOCKED_QUEUE_STATUSES.includes(entry.status as (typeof BLOCKED_QUEUE_STATUSES)[number])) {
      blockers.push(`handoff_queue_status_blocked:${label}:${entry.status}`);
    }
    if (!/^[1-8]$/.test(entry.drift_category ?? "")) blockers.push(`handoff_queue_drift_category_invalid:${label}`);
    if (!/^T[1-4]$/.test(entry.risk_tier ?? "")) blockers.push(`handoff_queue_risk_tier_invalid:${label}`);
    if (!/^T[1-4]$/.test(entry.remediation_deferred_until ?? "")) {
      blockers.push(`handoff_queue_remediation_tier_invalid:${label}`);
    }
    checks.push(`handoff_queue_entry_validated:${label}`);
  });
}

function parseQueueEntries(text: string): QueueEntry[] {
  const yamlBlock = text.match(/```yaml\s*([\s\S]*?)```/i)?.[1] ?? "";
  const entries: QueueEntry[] = [];
  let current: QueueEntry | undefined;
  for (const rawLine of yamlBlock.split(/\r?\n/)) {
    const line = rawLine.trimEnd();
    const startMatch = line.match(/^- id:\s*(.+)$/);
    if (startMatch) {
      current = { id: unquote(startMatch[1].trim()) };
      entries.push(current);
      continue;
    }
    if (!current) continue;
    const fieldMatch = line.match(/^\s+([a-zA-Z_]+):\s*(.*)$/);
    if (!fieldMatch) continue;
    current[fieldMatch[1]] = unquote(fieldMatch[2].trim());
  }
  return entries;
}

function validateNoUnsafeAuthorityClaims(root: string, relativeDirs: readonly string[], checks: string[], blockers: string[]): void {
  for (const relativeDir of relativeDirs) {
    const dir = join(root, relativeDir);
    if (!fileExists(dir)) continue;
    for (const path of walkMarkdownFiles(dir)) {
      const text = readFileSync(path, "utf8");
      for (const pattern of UNSAFE_AUTHORITY_PATTERNS) {
        if (pattern.test(text)) blockers.push(`unsafe_authority_claim:${path.replace(root, "").replace(/^[/\\]/, "")}`);
      }
    }
  }
  checks.push("retrofit_overlay_no_unsafe_authority_claims");
}

function walkMarkdownFiles(dir: string): string[] {
  const paths: string[] = [];
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    const stats = statSync(path);
    if (stats.isDirectory()) paths.push(...walkMarkdownFiles(path));
    else if (path.endsWith(".md")) paths.push(path);
  }
  return paths;
}

function hasPlaceholderBody(text: string): boolean {
  return /Status:\s*TODO/i.test(text) || /^TODO\s*$/im.test(text) || /## [^\n]+\r?\n\s*TODO\b/i.test(text);
}

function readRequiredText(root: string, relativePath: string, blockers: string[]): string | undefined {
  const path = join(root, relativePath);
  if (!fileExists(path)) {
    blockers.push(`required_file_missing:${relativePath}`);
    return undefined;
  }
  return readFileSync(path, "utf8");
}

function requireText(text: string, needle: string, check: string, checks: string[], blockers: string[]): void {
  if (text.includes(needle)) checks.push(check);
  else blockers.push(`${check}_missing`);
}

function fileExists(path: string): boolean {
  try {
    statSync(path);
    return true;
  } catch {
    return false;
  }
}

function stableHash(value: unknown): string {
  return `sha256:${createHash("sha256").update(stableJson(value)).digest("hex")}`;
}

function stableJson(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(stableJson).join(",")}]`;
  if (value && typeof value === "object") {
    return `{${Object.entries(value as Record<string, unknown>)
      .filter(([, entry]) => entry !== undefined)
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([key, entry]) => `${JSON.stringify(key)}:${stableJson(entry)}`)
      .join(",")}}`;
  }
  return JSON.stringify(value);
}

function unquote(value: string): string {
  return value.replace(/^["']|["']$/g, "");
}

function runCli(): void {
  const pretty = process.argv.includes("--pretty");
  const report = buildPhase21TrinityRetrofitValidationReport();
  const serialized = JSON.stringify(report, null, pretty ? 2 : 0);
  if (report.status === "passed") {
    process.stdout.write(`${serialized}\n`);
    return;
  }
  process.stderr.write(`${serialized}\n`);
  process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  runCli();
}
