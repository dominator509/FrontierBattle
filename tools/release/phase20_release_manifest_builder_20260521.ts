// Phase 20 scaffold only. Compiled locally, but not production release authority.
export type Phase20ReleaseManifest = {
  releaseId: string;
  version: string;
  channel: 'dev' | 'internal' | 'alpha' | 'beta' | 'release-candidate' | 'production';
  targetPlatform: string;
  buildRef: string;
  packageHashes: Record<string, string>;
  supportedRulesets: string[];
  schemaVersions: Record<string, string>;
  contractAddresses: Record<string, string>;
  telemetryPolicyVersion: string;
  signature?: string;
};

export function buildPhase20ReleaseManifest(input: Phase20ReleaseManifest): Phase20ReleaseManifest {
  if (!input.releaseId || !input.version || !input.channel) {
    throw new Error('releaseId, version, and channel are required');
  }
  return { ...input };
}
