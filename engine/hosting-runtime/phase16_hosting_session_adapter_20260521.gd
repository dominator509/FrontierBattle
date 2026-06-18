extends RefCounted
class_name Phase16HostingSessionAdapter20260521

const SCHEMA_VERSION := "phase16.hosting_session_adapter.v1"
const AUTHORITY := "HOSTING_SESSION_ADAPTER_LOCAL_EVIDENCE_NOT_DEPLOYED_HOSTING"

func build_hosting_session_plan(session_request: Dictionary, host_manifests: Array, checkpoint: Dictionary = {}) -> Dictionary:
	var blockers: Array[String] = []
	var checks: Array[String] = []
	var eligible_hosts: Array = []
	var rejected_hosts: Array = []
	var session_type := str(session_request.get("session_type", ""))
	var risk_tier := _normalize_risk_tier(str(session_request.get("risk_tier", "")))
	var high_risk := risk_tier == "high_review_required"

	if session_type == "":
		blockers.append("session_type_missing")
	if risk_tier == "":
		blockers.append("risk_tier_missing")
	if bool(session_request.get("client_can_settle_canon", false)):
		blockers.append("client_settlement_authority_claimed")
	if bool(session_request.get("canonical_authority", false)):
		blockers.append("session_request_claims_canonical_authority")
	if not _is_sha256(str(session_request.get("ruleset_hash", ""))):
		blockers.append("ruleset_hash_invalid")
	if not _is_sha256(str(session_request.get("manifest_hash", ""))):
		blockers.append("manifest_hash_invalid")
	if not _is_sha256(str(checkpoint.get("checkpoint_hash", ""))):
		blockers.append("checkpoint_hash_invalid")
	if bool(checkpoint.get("settlement_requires_validation", true)) != true:
		blockers.append("checkpoint_missing_settlement_validation")
	if bool(checkpoint.get("evidence_only", true)) != true:
		blockers.append("checkpoint_claims_canonical_authority")

	for manifest in host_manifests:
		if not (manifest is Dictionary):
			rejected_hosts.append({"host_id": "unknown", "reason": "host_manifest_not_dictionary"})
			continue
		var reason := _host_rejection_reason(manifest, session_type, risk_tier)
		if reason == "":
			eligible_hosts.append(_host_summary(manifest))
		else:
			rejected_hosts.append({"host_id": str(manifest.get("host_id", "")), "reason": reason})

	if eligible_hosts.is_empty():
		blockers.append("no_eligible_host")
	else:
		checks.append("eligible_host_selected")

	var selected_host: Dictionary = {} if eligible_hosts.is_empty() else eligible_hosts[0]
	var fallback := _build_fallback(checkpoint, high_risk)
	var migration := _build_migration(session_request, selected_host, checkpoint)
	var relay_evidence := _build_relay_evidence(session_request, selected_host, checkpoint)

	if fallback.get("settle_automatically") == false:
		checks.append("relay_fallback_blocks_auto_settlement")
	if migration.get("preserve_replay_evidence") == true:
		checks.append("host_migration_preserves_replay_evidence")
	if relay_evidence.get("settlement_authority") == false:
		checks.append("host_relay_evidence_non_settlement")

	var report := {
		"schema_version": SCHEMA_VERSION,
		"authority": AUTHORITY,
		"canonical_authority": false,
		"settlement_authority": false,
		"status": "ready_for_validator_review" if blockers.is_empty() else "blocked",
		"session_id": str(session_request.get("session_id", "")),
		"session_type": session_type,
		"risk_tier": risk_tier,
		"high_risk": high_risk,
		"selected_host": selected_host,
		"eligible_hosts": eligible_hosts,
		"rejected_hosts": rejected_hosts,
		"fallback": fallback,
		"migration": migration,
		"relay_evidence": relay_evidence,
		"client_can_settle_canon": false,
		"deployed_hosting_required_for_production": true,
		"validator_replay_required_for_settlement": true,
		"blockers": blockers,
		"checks": checks
	}
	report["hosting_plan_hash"] = _stable_hash(report)
	return report

func _host_rejection_reason(manifest: Dictionary, session_type: String, risk_tier: String) -> String:
	if bool(manifest.get("canonical_authority", true)):
		return "host_claims_canonical_authority"
	if str(manifest.get("host_id", "")) == "":
		return "host_id_missing"
	if not _is_sha256(str(manifest.get("build_hash", ""))):
		return "host_build_hash_invalid"
	if str(manifest.get("protocol_version", "")) == "":
		return "host_protocol_version_missing"
	if not manifest.get("supported_session_types", []).has(session_type):
		return "session_type_not_supported"
	if not _host_supports_risk(manifest, risk_tier):
		return "risk_tier_not_supported"
	if risk_tier == "high_review_required" and str(manifest.get("trust_tier", "")) != "trusted_for_high_risk_with_review":
		return "host_not_trusted_for_high_risk_review"
	return ""

func _host_summary(manifest: Dictionary) -> Dictionary:
	return {
		"host_id": str(manifest.get("host_id", "")),
		"build_hash": str(manifest.get("build_hash", "")),
		"protocol_version": str(manifest.get("protocol_version", "")),
		"trust_tier": str(manifest.get("trust_tier", "unknown")),
		"migration_support": bool(manifest.get("migration_support", manifest.get("migration_supported", false))),
		"relay_fallback_support": bool(manifest.get("relay_fallback_support", manifest.get("relay_fallback_supported", false))),
		"canonical_authority": false,
		"settlement_authority": false
	}

func _build_fallback(checkpoint: Dictionary, high_risk: bool) -> Dictionary:
	return {
		"schema_version": "phase16.relay_fallback.v1",
		"state": "review_required" if high_risk else "recoverable_pause",
		"last_checkpoint_hash": str(checkpoint.get("checkpoint_hash", "")),
		"settle_automatically": false,
		"reason": "host_unavailable",
		"validator_review_required": high_risk,
		"canonical_authority": false
	}

func _build_migration(session_request: Dictionary, selected_host: Dictionary, checkpoint: Dictionary) -> Dictionary:
	return {
		"schema_version": "phase16.host_migration_request.v1",
		"session_id": str(session_request.get("session_id", "")),
		"from_host_id": str(checkpoint.get("host_id", "")),
		"to_host_id": str(selected_host.get("host_id", "")),
		"checkpoint_hash": str(checkpoint.get("checkpoint_hash", "")),
		"requires_client_ack": true,
		"preserve_replay_evidence": true,
		"settlement_authority": false
	}

func _build_relay_evidence(session_request: Dictionary, selected_host: Dictionary, checkpoint: Dictionary) -> Dictionary:
	var evidence := {
		"schema_version": "phase16.host_relay_evidence.v1",
		"session_id": str(session_request.get("session_id", "")),
		"host_id": str(selected_host.get("host_id", "")),
		"ruleset_hash": str(session_request.get("ruleset_hash", "")),
		"manifest_hash": str(session_request.get("manifest_hash", "")),
		"checkpoint_hash": str(checkpoint.get("checkpoint_hash", "")),
		"command_log_hash": str(checkpoint.get("command_log_hash", "")),
		"replay_hash": str(checkpoint.get("replay_hash", "")),
		"canonical_authority": false,
		"settlement_authority": false,
		"validator_replay_required": true
	}
	evidence["relay_evidence_hash"] = _stable_hash(evidence)
	return evidence

func _host_supports_risk(manifest: Dictionary, risk_tier: String) -> bool:
	var tiers: Array = manifest.get("supported_risk_tiers", [])
	return tiers.has(risk_tier) or tiers.has("high_risk_with_review") and risk_tier == "high_review_required"

func _normalize_risk_tier(risk_tier: String) -> String:
	if risk_tier == "high_risk_with_review":
		return "high_review_required"
	return risk_tier

func _is_sha256(value: String) -> bool:
	if not value.begins_with("sha256:") or value.length() != 71:
		return false
	for index in range(7, value.length()):
		var ch := value.substr(index, 1)
		if not ((ch >= "0" and ch <= "9") or (ch >= "a" and ch <= "f")):
			return false
	return true

func _stable_hash(value: Variant) -> String:
	return "sha256:" + JSON.stringify(_canonicalize(value)).sha256_text()

func _canonicalize(value: Variant) -> Variant:
	if value is Dictionary:
		var out := {}
		var keys: Array = value.keys()
		keys.sort()
		for key in keys:
			out[key] = _canonicalize(value[key])
		return out
	if value is Array:
		var out_array := []
		for item in value:
			out_array.append(_canonicalize(item))
		return out_array
	return value
