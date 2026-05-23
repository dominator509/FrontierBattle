extends RefCounted
class_name Phase16HostManifestModel20260521

var host_id := ""
var host_public_key := ""
var build_hash := ""
var protocol_version := ""
var node_class := "experimental"
var trust_tier := "unknown"
var supported_session_types := []
var supported_risk_tiers := []
var migration_support := false
var relay_fallback_support := false
var canonical_authority := false

func from_dict(data: Dictionary) -> Phase16HostManifestModel20260521:
    host_id = str(data.get("host_id", ""))
    host_public_key = str(data.get("host_public_key", ""))
    build_hash = str(data.get("build_hash", ""))
    protocol_version = str(data.get("protocol_version", ""))
    node_class = str(data.get("node_class", "experimental"))
    trust_tier = str(data.get("trust_tier", "unknown"))
    supported_session_types = data.get("supported_session_types", [])
    supported_risk_tiers = data.get("supported_risk_tiers", [])
    migration_support = bool(data.get("migration_support", false))
    relay_fallback_support = bool(data.get("relay_fallback_support", false))
    canonical_authority = bool(data.get("canonical_authority", false))
    return self

func is_valid_boundary() -> bool:
    return canonical_authority == false and host_id != "" and build_hash != ""
