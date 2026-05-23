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

export function hostManifestIsDiscoverable(manifest: Phase16HostNodeManifest): boolean {
  return (
    manifest.canonical_authority === false &&
    manifest.host_id.length > 0 &&
    manifest.host_public_key.length > 0 &&
    manifest.build_hash.length > 0 &&
    manifest.supported_session_types.length > 0
  );
}
