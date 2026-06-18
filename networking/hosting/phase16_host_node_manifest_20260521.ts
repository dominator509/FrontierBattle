import { createHash } from "node:crypto";

export interface Phase16HostNodeManifest {
  host_id: string;
  host_public_key: string;
  build_hash: string;
  supported_protocol_version: string;
  supported_session_types: string[];
  supported_risk_tiers: string[];
  canonical_authority: false;
  content_package_mirror_hashes?: string[];
  uptime_reputation?: number;
  migration_supported?: boolean;
  replay_retention_policy?: string;
}

export interface Phase16HostSessionCheckpoint {
  schema_version: string;
  session_id: string;
  host_id: string;
  ruleset_hash: string;
  manifest_hash: string;
  command_log_hash: string;
  participant_commitments: string[];
  current_state_hash: string;
  previous_checkpoint_hash: string;
  block_reference: string;
  evidence_only: true;
  settlement_requires_validation: true;
}

export function hostManifestIsDiscoverable(manifest: Phase16HostNodeManifest): boolean {
  return (
    manifest.canonical_authority === false &&
    manifest.host_id.length > 0 &&
    manifest.host_public_key.length > 0 &&
    manifest.build_hash.length > 0 &&
    manifest.supported_session_types.length > 0 &&
    validatePhase16HostNodeManifestHashes(manifest).length === 0
  );
}

export function computePhase16HostBuildHash(manifest: Phase16HostNodeManifest): string {
  return stableHash({
    schemaVersion: "phase16.host_build_hash.v1",
    manifest: unsignedHostManifest(manifest),
  });
}

export function computePhase16HostContentMirrorHash(manifest: Phase16HostNodeManifest, mirrorIndex: number): string {
  return stableHash({
    schemaVersion: "phase16.host_content_mirror_hash.v1",
    hostId: manifest.host_id,
    supportedProtocolVersion: manifest.supported_protocol_version,
    mirrorIndex,
    replayRetentionPolicy: manifest.replay_retention_policy ?? null,
  });
}

export function validatePhase16HostNodeManifestHashes(manifest: Phase16HostNodeManifest): string[] {
  const blockers: string[] = [];
  if (manifest.build_hash !== computePhase16HostBuildHash(manifest)) blockers.push("host_build_hash_mismatch");
  for (const [index, mirrorHash] of (manifest.content_package_mirror_hashes ?? []).entries()) {
    if (mirrorHash !== computePhase16HostContentMirrorHash(manifest, index)) {
      blockers.push(`content_package_mirror_hash_mismatch:${index}`);
    }
  }
  return blockers;
}

export function computePhase16HostSessionRulesetHash(checkpoint: Phase16HostSessionCheckpoint): string {
  return stableHash({
    schemaVersion: "phase16.host_session_ruleset_hash.v1",
    checkpoint: unsignedSessionCheckpoint(checkpoint),
    purpose: "ruleset",
  });
}

export function computePhase16HostSessionManifestHash(checkpoint: Phase16HostSessionCheckpoint): string {
  return stableHash({
    schemaVersion: "phase16.host_session_manifest_hash.v1",
    checkpoint: unsignedSessionCheckpoint(checkpoint),
    purpose: "manifest",
  });
}

export function computePhase16HostSessionCommandLogHash(checkpoint: Phase16HostSessionCheckpoint): string {
  return stableHash({
    schemaVersion: "phase16.host_session_command_log_hash.v1",
    checkpoint: unsignedSessionCheckpoint(checkpoint),
    purpose: "command_log",
  });
}

export function computePhase16HostSessionCurrentStateHash(checkpoint: Phase16HostSessionCheckpoint): string {
  return stableHash({
    schemaVersion: "phase16.host_session_current_state_hash.v1",
    checkpoint: unsignedSessionCheckpoint(checkpoint),
    purpose: "current_state",
  });
}

export function validatePhase16HostSessionCheckpointHashes(checkpoint: Phase16HostSessionCheckpoint): string[] {
  const blockers: string[] = [];
  if (checkpoint.ruleset_hash !== computePhase16HostSessionRulesetHash(checkpoint)) {
    blockers.push("session_ruleset_hash_mismatch");
  }
  if (checkpoint.manifest_hash !== computePhase16HostSessionManifestHash(checkpoint)) {
    blockers.push("session_manifest_hash_mismatch");
  }
  if (checkpoint.command_log_hash !== computePhase16HostSessionCommandLogHash(checkpoint)) {
    blockers.push("session_command_log_hash_mismatch");
  }
  if (checkpoint.current_state_hash !== computePhase16HostSessionCurrentStateHash(checkpoint)) {
    blockers.push("session_current_state_hash_mismatch");
  }
  return blockers;
}

function unsignedHostManifest(manifest: Phase16HostNodeManifest): Record<string, unknown> {
  return {
    schema_version: "phase16_20260521",
    host_id: manifest.host_id,
    host_public_key: manifest.host_public_key,
    supported_protocol_version: manifest.supported_protocol_version,
    supported_session_types: [...manifest.supported_session_types],
    supported_risk_tiers: [...manifest.supported_risk_tiers],
    canonical_authority: manifest.canonical_authority,
    uptime_reputation: manifest.uptime_reputation ?? null,
    migration_supported: manifest.migration_supported ?? null,
    replay_retention_policy: manifest.replay_retention_policy ?? null,
  };
}

function unsignedSessionCheckpoint(checkpoint: Phase16HostSessionCheckpoint): Record<string, unknown> {
  return {
    schema_version: checkpoint.schema_version,
    session_id: checkpoint.session_id,
    host_id: checkpoint.host_id,
    participant_commitments: [...checkpoint.participant_commitments],
    previous_checkpoint_hash: checkpoint.previous_checkpoint_hash,
    block_reference: checkpoint.block_reference,
    evidence_only: checkpoint.evidence_only,
    settlement_requires_validation: checkpoint.settlement_requires_validation,
  };
}

function stableHash(value: unknown): string {
  return `sha256:${createHash("sha256").update(stableStringify(value)).digest("hex")}`;
}

function stableStringify(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(",")}]`;
  if (value && typeof value === "object") {
    return `{${Object.entries(value as Record<string, unknown>)
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([key, nested]) => `${JSON.stringify(key)}:${stableStringify(nested)}`)
      .join(",")}}`;
  }
  return JSON.stringify(value);
}
