import { validatePhase16HostNodeManifestHashes, type Phase16HostNodeManifest } from "./phase16_host_node_manifest_20260521";

export function assertHostBoundary(manifest: Phase16HostNodeManifest): void {
  if (manifest.canonical_authority !== false) throw new Error("host boundary violation: canonical authority claimed");
  if (!manifest.build_hash || !manifest.host_public_key) throw new Error("host manifest missing signing/build identity");
  const hashBlockers = validatePhase16HostNodeManifestHashes(manifest);
  if (hashBlockers.length > 0) throw new Error(`host manifest hash mismatch: ${hashBlockers.join(",")}`);
}

export function requiresReviewForRiskTier(riskTier: string): boolean {
  return riskTier === "high_review_required";
}
