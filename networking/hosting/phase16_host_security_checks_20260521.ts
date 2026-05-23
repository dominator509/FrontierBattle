import { Phase16HostNodeManifest } from "./phase16_host_node_manifest_20260521";

export function assertHostBoundary(manifest: Phase16HostNodeManifest): void {
  if (manifest.canonical_authority !== false) throw new Error("host boundary violation: canonical authority claimed");
  if (!manifest.build_hash || !manifest.host_public_key) throw new Error("host manifest missing signing/build identity");
}

export function requiresReviewForRiskTier(riskTier: string): boolean {
  return riskTier === "high_review_required";
}
