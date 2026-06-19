import { createHash } from "node:crypto";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

type GapReconciliationStatus = "passed" | "blocked";

interface GapReconciliationReport {
  schemaVersion: "phase21.gap_reconciliation_validation.v1";
  authority: "non_canonical_gap_reconciliation_validator";
  canonicalAuthority: false;
  settlementAuthority: false;
  status: GapReconciliationStatus;
  requiredActiveBacklog: string;
  gapFileCount: number;
  handoffQueueEntries: number;
  checks: string[];
  blockers: string[];
  reportHash: string;
}

interface QueueEntry {
  [field: string]: string;
}

const ACTIVE_BACKLOG = "GAPS_FOR_CODEX_PHASE21_20260521.md";
const GAP_FILE_PREFIX = /^GAPS_FOR_CODEX(?:_PHASE\d{2}(?:_CORRECTED)?_\d{8})?\.md$/i;

const RECONCILIATION_REQUIRED_TERMS = [
  "reconciliation status:",
  "filled locally",
  "still internally fillable",
  "external evidence required",
] as const;

const STALE_STATUS_PATTERNS = [
  /phase 19 is complete\.\s*phase 20 is next\./i,
  /phase 20 is complete\.\s*phase 21 is next\./i,
  /phase 21 is complete\.\s*phase 22 is next\./i,
] as const;

const VALID_QUEUE_STATUSES = ["OPEN", "RESOLVED", "DEFERRED", "ESCALATED", "STALE"] as const;

export function computePhase21GapReconciliationReportHash(
  report: GapReconciliationReport | Omit<GapReconciliationReport, "reportHash">,
): string {
  const unsigned = { ...report } as Partial<GapReconciliationReport>;
  delete unsigned.reportHash;
  return stableHash(unsigned);
}

export function buildGapReconciliationReport(root = process.cwd()): GapReconciliationReport {
  const checks: string[] = [];
  const blockers: string[] = [];
  const gapFiles = readdirSync(root)
    .filter((name) => GAP_FILE_PREFIX.test(name))
    .filter((name) => name.startsWith("GAPS_FOR_CODEX"))
    .sort();

  const validGapFiles = gapFiles.filter((name) => name.toLowerCase() !== ".ds_store");
  checks.push(`gap_file_scan_count:${validGapFiles.length}`);

  const handoffQueueText = readRequiredText(root, "spec/HANDOFF_QUEUE.md", blockers);
  const queueEntries = handoffQueueText ? parseHandoffQueue(handoffQueueText, blockers) : [];
  checks.push(`handoff_queue_entries_present:${queueEntries.length}`);

  if (handoffQueueText && !handoffQueueText.includes(`active_software_backlog: "${ACTIVE_BACKLOG}"`)) {
    blockers.push("handoff_queue_active_backlog_pointer_missing");
  } else if (handoffQueueText) {
    checks.push("handoff_queue_active_backlog_pointer_present");
  }

  if (!validGapFiles.includes(ACTIVE_BACKLOG)) {
    blockers.push(`active_backlog_missing:${ACTIVE_BACKLOG}`);
  }

  for (const file of validGapFiles) {
    const text = readRequiredText(root, file, blockers);
    if (!text) continue;

    if (!text.includes(`### Phase 21 Reconciliation`) && !text.includes(`## Phase 21 Reconciliation`)) {
      blockers.push(`gap_file_missing_phase21_reconciliation_header:${file}`);
      continue;
    }

    const textLower = text.toLowerCase();
    for (const term of RECONCILIATION_REQUIRED_TERMS) {
      if (!textLower.includes(term)) {
        blockers.push(`gap_file_missing_reconciliation_term:${file}:${term}`);
      }
    }

    if (!text.includes(ACTIVE_BACKLOG)) {
      blockers.push(`gap_file_missing_active_backlog_pointer:${file}`);
    }

    if (isStaleStatusText(textLower)) {
      blockers.push(`gap_file_contains_stale_status:${file}`);
    }

    if (text.includes("TODO")) {
      checks.push(`gap_file_contains_todo_note:${file}`);
    }

    checks.push(`gap_file_reconciled:${file}`);
  }

  return finalizeGapReconciliationReport({
    schemaVersion: "phase21.gap_reconciliation_validation.v1",
    authority: "non_canonical_gap_reconciliation_validator",
    canonicalAuthority: false,
    settlementAuthority: false,
    status: blockers.length === 0 ? "passed" : "blocked",
    requiredActiveBacklog: ACTIVE_BACKLOG,
    gapFileCount: validGapFiles.length,
    handoffQueueEntries: queueEntries.length,
    checks,
    blockers,
  });
}

function finalizeGapReconciliationReport(
  report: Omit<GapReconciliationReport, "reportHash">,
): GapReconciliationReport {
  return {
    ...report,
    reportHash: computePhase21GapReconciliationReportHash(report),
  };
}

function parseHandoffQueue(text: string, blockers: string[]): QueueEntry[] {
  const yamlBlock = text.match(/```yaml\s*([\s\S]*?)```/i)?.[1] ?? "";
  if (!yamlBlock) {
    blockers.push("handoff_queue_yaml_block_missing");
    return [];
  }

  const entries: QueueEntry[] = [];
  let current: QueueEntry | undefined;
  for (const line of yamlBlock.split(/\r?\n/)) {
    const idMatch = line.match(/^- id:\s*(.+)$/);
    if (idMatch) {
      current = { id: unquote(idMatch[1].trim()) };
      entries.push(current);
      continue;
    }
    if (!current) continue;
    const fieldMatch = line.match(/^\s+([a-zA-Z_]+):\s*(.*)$/);
    if (!fieldMatch) continue;
    current[fieldMatch[1]] = unquote(fieldMatch[2].trim());
  }

  if (entries.length === 0) {
    blockers.push("handoff_queue_entries_missing");
  }

  for (const entry of entries) {
    const label = entry.id || "unknown";
    if (!entry.id) {
      blockers.push(`handoff_queue_entry_missing_id:${label}`);
      continue;
    }
    if (!/^(?:LEGACY-GAP|GAP)-\d{4}-\d{2}-\d{2}-\d{3}$/.test(entry.id)) {
      blockers.push(`handoff_queue_entry_invalid_id:${label}`);
    }
    if (!entry.phase || entry.phase !== "RETROFIT") {
      blockers.push(`handoff_queue_entry_invalid_phase:${label}:${entry.phase || "missing"}`);
    }
    if (!entry.status || !VALID_QUEUE_STATUSES.includes(entry.status as typeof VALID_QUEUE_STATUSES[number])) {
      blockers.push(`handoff_queue_entry_invalid_status:${label}:${entry.status || "missing"}`);
    }
    if (entry.status === "DEFERRED" || entry.status === "STALE") {
      blockers.push(`handoff_queue_entry_blocked_status:${label}:${entry.status}`);
    }
    if (!entry.risk_tier || !/^T[1-4]$/.test(entry.risk_tier)) {
      blockers.push(`handoff_queue_entry_invalid_risk_tier:${label}:${entry.risk_tier || "missing"}`);
    }
    if (!entry.owner || !entry.logged_by || !entry.drift_category || !entry.remediation_deferred_until) {
      blockers.push(`handoff_queue_entry_missing_required_fields:${label}`);
    }
  }

  return entries;
}

function isStaleStatusText(textLower: string): boolean {
  return STALE_STATUS_PATTERNS.some((pattern) => pattern.test(textLower));
}

function readRequiredText(root: string, relativePath: string, blockers: string[]): string | undefined {
  const path = join(root, relativePath);
  if (!fileExists(path)) {
    blockers.push(`required_file_missing:${relativePath}`);
    return undefined;
  }
  return readFileSync(path, "utf8");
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
  const report = buildGapReconciliationReport();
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
