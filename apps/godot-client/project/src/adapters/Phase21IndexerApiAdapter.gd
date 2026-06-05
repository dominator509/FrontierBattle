extends RefCounted
class_name Phase21IndexerApiAdapter

const DeterministicStateHasher = preload("res://src/simulation/DeterministicStateHasher.gd")

const DEFAULT_BASE_URL := "http://127.0.0.1:8788"
const PHASE08_CANON_SYNC_PATH := "/phase08/verified-canon/sync"
const PHASE21_SETTLEMENT_SYNC_PATH := "/phase21/settlement/sync"
const PHASE21_ECONOMY_BALANCE_PATH := "/phase21/economy/balance"
const PHASE21_TITLE_GET_PATH := "/phase21/title/get"
const PHASE21_TITLES_BY_OWNER_PATH := "/phase21/title/by-owner"

var base_url := DEFAULT_BASE_URL
var _hasher := DeterministicStateHasher.new()

func configure(config: Dictionary = {}) -> void:
	base_url = _normalize_base_url(str(config.get("base_url", DEFAULT_BASE_URL)))

func build_phase21_client_readiness_handoff(input: Dictionary = {}) -> Dictionary:
	var chain_id := int(input.get("chain_id", 84532))
	var account := str(input.get("account", "0x1111111111111111111111111111111111111111")).to_lower()
	var title_id := str(input.get("title_id", "0x" + "7".repeat(64))).to_lower()
	var zone_id := str(input.get("zone_id", "frontier_pass"))
	var requests := [
		_request_envelope("phase08_verified_canon_sync", PHASE08_CANON_SYNC_PATH, {
			"clientVersion": str(input.get("client_version", "phase21-godot-client")),
			"knownVersion": str(input.get("known_canon_version", "phase08-empty")),
			"zoneId": zone_id
		}),
		_request_envelope("phase21_settlement_sync", PHASE21_SETTLEMENT_SYNC_PATH, {
			"chainId": chain_id,
			"fromVersion": str(input.get("settlement_from_version", "phase21-settlement-empty"))
		}),
		_request_envelope("phase21_economy_balance", PHASE21_ECONOMY_BALANCE_PATH, {
			"chainId": chain_id,
			"account": account,
			"assetId": str(input.get("asset_id", "credits"))
		}),
		_request_envelope("phase21_title_get", PHASE21_TITLE_GET_PATH, {
			"chainId": chain_id,
			"titleId": title_id
		}),
		_request_envelope("phase21_titles_by_owner", PHASE21_TITLES_BY_OWNER_PATH, {
			"chainId": chain_id,
			"owner": account
		})
	]
	var simulated_responses := _simulated_non_canonical_responses(chain_id, account, title_id)
	var validation := validate_indexer_responses(simulated_responses)
	var checks: Array[String] = [
		"phase21_indexer_api_adapter_configured",
		"phase08_canon_sync_request_prepared",
		"phase21_settlement_sync_request_prepared",
		"phase21_economy_balance_request_prepared",
		"phase21_title_get_request_prepared",
		"phase21_titles_by_owner_request_prepared"
	]
	checks.append_array(validation.get("checks", []))
	var blockers: Array[String] = validation.get("blockers", []).duplicate(true)
	return {
		"schema_version": "phase21.client_indexer_readiness_handoff.v1",
		"authority": "CLIENT_INDEXER_API_ADAPTER_NOT_CANONICAL",
		"canonical_authority": false,
		"settlement_authority": false,
		"base_url_redacted": _redact_url(base_url),
		"chain_id": chain_id,
		"zone_id": zone_id,
		"account": account,
		"title_id": title_id,
		"request_count": requests.size(),
		"requests": requests,
		"validated_response_count": int(validation.get("validated_response_count", 0)),
		"all_required_endpoints_prepared": requests.size() == 5,
		"all_responses_non_canonical": validation.get("all_responses_non_canonical", false),
		"client_can_apply_canonical_changes": false,
		"requires_deployed_indexer_for_production": true,
		"checks": checks,
		"blockers": blockers,
		"warnings": [
			"client_indexer_reads_are_rebuildable_mirror_inputs_not_canonical_authority",
			"deployed_indexer_endpoint_evidence_remains_external"
		],
		"handoff_hash": _hash({"requests": requests, "validation": validation})
	}

func validate_indexer_responses(responses: Dictionary) -> Dictionary:
	var checks: Array[String] = []
	var blockers: Array[String] = []
	var required := {
		"canon_sync": "non_canonical_indexer_api",
		"settlement_sync": "non_canonical_settlement_indexer_api",
		"economy_balance": "non_canonical_settlement_indexer_api",
		"title_get": "non_canonical_title_indexer_api",
		"titles_by_owner": "non_canonical_title_indexer_api"
	}
	for key in required.keys():
		if not responses.has(key):
			blockers.append("%s_response_missing" % key)
			continue
		var response: Dictionary = responses.get(key, {})
		if response.get("canonicalAuthority") != false:
			blockers.append("%s_claims_canonical_authority" % key)
		if response.get("authority") != required.get(key):
			blockers.append("%s_authority_invalid" % key)
		else:
			checks.append("%s_non_canonical_authority_valid" % key)
	return {
		"checks": checks,
		"blockers": blockers,
		"validated_response_count": checks.size(),
		"all_responses_non_canonical": blockers.is_empty() and checks.size() == required.size()
	}

func can_settle_canon() -> bool:
	return false

func _request_envelope(endpoint_id: String, path: String, body: Dictionary) -> Dictionary:
	return {
		"endpoint_id": endpoint_id,
		"method": "POST",
		"path": path,
		"url_redacted": "%s%s" % [_redact_url(base_url), path],
		"body": body,
		"canonical_authority": false,
		"settlement_authority": false,
		"requires_https_for_deployed_endpoint": not base_url.begins_with("http://127.0.0.1") and not base_url.begins_with("http://localhost")
	}

func _simulated_non_canonical_responses(chain_id: int, account: String, title_id: String) -> Dictionary:
	return {
		"canon_sync": {
			"authority": "non_canonical_indexer_api",
			"canonicalAuthority": false,
			"chainId": chain_id,
			"diff": {"changedRecords": []}
		},
		"settlement_sync": {
			"authority": "non_canonical_settlement_indexer_api",
			"canonicalAuthority": false,
			"diff": {"changedSettlements": []}
		},
		"economy_balance": {
			"authority": "non_canonical_settlement_indexer_api",
			"canonicalAuthority": false,
			"account": account,
			"balance": null
		},
		"title_get": {
			"authority": "non_canonical_title_indexer_api",
			"canonicalAuthority": false,
			"titleId": title_id,
			"found": false
		},
		"titles_by_owner": {
			"authority": "non_canonical_title_indexer_api",
			"canonicalAuthority": false,
			"owner": account,
			"titles": []
		}
	}

func _normalize_base_url(value: String) -> String:
	var trimmed := value.strip_edges()
	if trimmed.is_empty():
		return DEFAULT_BASE_URL
	while trimmed.ends_with("/"):
		trimmed = trimmed.substr(0, trimmed.length() - 1)
	return trimmed

func _redact_url(value: String) -> String:
	var normalized := _normalize_base_url(value)
	if normalized.contains("@"):
		var scheme_split := normalized.split("://", false, 1)
		if scheme_split.size() == 2:
			var after_scheme := str(scheme_split[1])
			var host_part := after_scheme.split("@", false, 1)
			if host_part.size() == 2:
				return "%s://<redacted>@%s" % [scheme_split[0], host_part[1]]
	return normalized

func _hash(value: Variant) -> String:
	return _hasher.stable_hash(value)
