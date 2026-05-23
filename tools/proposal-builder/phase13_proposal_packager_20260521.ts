/** Phase 13 proposal packager scaffold. Not production-ready. */
import { createHash } from 'crypto';

export function stableStringify(value: unknown): string {
  if (value === null || typeof value !== 'object') return JSON.stringify(value);
  if (Array.isArray(value)) return '[' + value.map(stableStringify).join(',') + ']';
  const obj = value as Record<string, unknown>;
  return '{' + Object.keys(obj).sort().map(k => JSON.stringify(k) + ':' + stableStringify(obj[k])).join(',') + '}';
}

export function hashProposalPayload(payload: unknown): string {
  return 'sha256:' + createHash('sha256').update(stableStringify(payload), 'utf8').digest('hex');
}

export function packageProposal(payload: any) {
  const canonical_payload_hash = hashProposalPayload(payload);
  return {
    schema_version: 'phase13.package.20260521',
    canonical_payload_hash,
    packaged_at_note: 'timestamp intentionally omitted from canonical hash in scaffold',
    payload,
  };
}
