extends RefCounted
class_name Phase16HostTrustPolicy20260521

func can_host_session(host_manifest: Dictionary, session_type: String, risk_tier: String) -> bool:
    if bool(host_manifest.get("canonical_authority", true)):
        return false
    var trust := str(host_manifest.get("trust_tier", "unknown"))
    if risk_tier == "high_review_required":
        return trust == "trusted_for_high_risk_with_review"
    if risk_tier == "standard":
        return trust in ["trusted_for_standard_sessions", "trusted_for_high_risk_with_review"]
    if risk_tier == "low":
        return trust in ["trusted_for_low_risk", "trusted_for_standard_sessions", "trusted_for_high_risk_with_review"]
    return risk_tier == "private_non_canonical"
