import { hostManifestIsDiscoverable, type Phase16HostNodeManifest } from "./phase16_host_node_manifest_20260521";

export class Phase16HostDiscoveryService {
  private hosts: Phase16HostNodeManifest[] = [];

  registerHost(manifest: Phase16HostNodeManifest): void {
    if (manifest.canonical_authority !== false) throw new Error("host cannot claim canonical authority");
    if (!hostManifestIsDiscoverable(manifest)) throw new Error("host manifest is not discoverable");
    this.hosts.push(manifest);
  }

  findHosts(sessionType: string, riskTier: string): Phase16HostNodeManifest[] {
    return this.hosts.filter((host) =>
      host.supported_session_types.includes(sessionType) && host.supported_risk_tiers.includes(riskTier)
    );
  }
}
