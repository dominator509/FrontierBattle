extends RefCounted
class_name Phase16HostDiscoveryClient20260521

# Discovery is a convenience layer. It is not canon.
var discovered_hosts := []

func ingest_host_manifest(manifest: Dictionary) -> void:
    if bool(manifest.get("canonical_authority", true)):
        return
    discovered_hosts.append(manifest)

func find_hosts_for_session(session_type: String, risk_tier: String) -> Array:
    var results := []
    for host in discovered_hosts:
        if host.get("supported_session_types", []).has(session_type) and host.get("supported_risk_tiers", []).has(risk_tier):
            results.append(host)
    return results
