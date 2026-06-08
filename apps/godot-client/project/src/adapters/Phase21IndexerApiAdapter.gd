extends RefCounted
class_name Phase21IndexerApiAdapter

const DeterministicStateHasher = preload("res://src/simulation/DeterministicStateHasher.gd")

const DEFAULT_BASE_URL := "http://127.0.0.1:8788"
const PHASE08_CANON_SYNC_PATH := "/phase08/verified-canon/sync"
const PHASE21_SETTLEMENT_SYNC_PATH := "/phase21/settlement/sync"
const PHASE21_ECONOMY_BALANCE_PATH := "/phase21/economy/balance"
const PHASE21_TITLE_GET_PATH := "/phase21/title/get"
const PHASE21_TITLES_BY_OWNER_PATH := "/phase21/title/by-owner"
const PHASE13_GOVERNANCE_SYNC_PATH := "/phase13/governance/sync"
const PHASE13_GOVERNANCE_PROPOSAL_PATH := "/phase13/governance/proposal"
const PHASE13_GOVERNANCE_VOTES_PATH := "/phase13/governance/votes"

var base_url := DEFAULT_BASE_URL
var _hasher := DeterministicStateHasher.new()

func configure(config: Dictionary = {}) -> void:
	base_url = _normalize_base_url(str(config.get("base_url", DEFAULT_BASE_URL)))

func build_phase21_client_readiness_handoff(input: Dictionary = {}) -> Dictionary:
	var chain_id := int(input.get("chain_id", 84532))
	var account := str(input.get("account", "0x1111111111111111111111111111111111111111")).to_lower()
	var title_id := str(input.get("title_id", "0x" + "7".repeat(64))).to_lower()
	var proposal_id := str(input.get("governance_proposal_id", "0x" + "9".repeat(64))).to_lower()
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
		}),
		_request_envelope("phase13_governance_sync", PHASE13_GOVERNANCE_SYNC_PATH, {
			"chainId": chain_id,
			"fromVersion": str(input.get("governance_from_version", "phase13-governance-empty"))
		}),
		_request_envelope("phase13_governance_proposal", PHASE13_GOVERNANCE_PROPOSAL_PATH, {
			"chainId": chain_id,
			"proposalId": proposal_id
		}),
		_request_envelope("phase13_governance_votes", PHASE13_GOVERNANCE_VOTES_PATH, {
			"chainId": chain_id,
			"proposalId": proposal_id
		})
	]
	var simulated_responses := _simulated_non_canonical_responses(chain_id, account, title_id, proposal_id)
	var validation := validate_indexer_responses(simulated_responses)
	var checks: Array[String] = [
		"phase21_indexer_api_adapter_configured",
		"phase08_canon_sync_request_prepared",
		"phase21_settlement_sync_request_prepared",
		"phase21_economy_balance_request_prepared",
		"phase21_title_get_request_prepared",
		"phase21_titles_by_owner_request_prepared",
		"phase13_governance_sync_request_prepared",
		"phase13_governance_proposal_request_prepared",
		"phase13_governance_votes_request_prepared"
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
		"governance_proposal_id": proposal_id,
		"request_count": requests.size(),
		"requests": requests,
		"validated_response_count": int(validation.get("validated_response_count", 0)),
		"all_required_endpoints_prepared": requests.size() == 8,
		"http_request_plan": build_http_request_batch(requests),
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

func build_http_request_batch(requests: Array) -> Dictionary:
	var planned_requests: Array[Dictionary] = []
	var checks: Array[String] = []
	var blockers: Array[String] = []
	for request in requests:
		var endpoint_id := str(request.get("endpoint_id", ""))
		var path := str(request.get("path", ""))
		var body: Dictionary = request.get("body", {})
		if endpoint_id.is_empty():
			blockers.append("indexer_http_request_endpoint_id_missing")
			continue
		if not path.begins_with("/"):
			blockers.append("%s_http_request_path_invalid" % endpoint_id)
			continue
		var full_url := "%s%s" % [base_url, path]
		var request_blockers: Array[String] = []
		if _url_contains_credentials(base_url):
			request_blockers.append("%s_http_request_credentialed_base_url_blocked" % endpoint_id)
		if not _is_local_base_url(base_url) and not base_url.begins_with("https://"):
			request_blockers.append("%s_http_request_deployed_endpoint_requires_https" % endpoint_id)
		blockers.append_array(request_blockers)
		var body_text := JSON.stringify(body)
		var planned := {
			"endpoint_id": endpoint_id,
			"method": "POST",
			"path": path,
			"url_redacted": _redact_url(full_url),
			"headers": ["Accept: application/json", "Content-Type: application/json"],
			"body_text": body_text,
			"body_hash": _hash(body),
			"canonical_authority": false,
			"settlement_authority": false,
			"safe_for_execution": request_blockers.is_empty()
		}
		if request_blockers.is_empty():
			planned["url"] = full_url
			checks.append("%s_http_request_ready" % endpoint_id)
		planned_requests.append(planned)
	var all_safe := blockers.is_empty() and planned_requests.size() == requests.size()
	if all_safe:
		checks.append("phase21_indexer_http_request_batch_ready")
	return {
		"schema_version": "phase21.client_indexer_http_request_batch.v1",
		"authority": "CLIENT_INDEXER_HTTP_REQUEST_PLAN_NOT_CANONICAL",
		"canonical_authority": false,
		"settlement_authority": false,
		"request_count": requests.size(),
		"executable_request_count": planned_requests.filter(func(item): return item.get("safe_for_execution") == true).size(),
		"all_requests_safe_for_execution": all_safe,
		"status": "ready" if all_safe else "blocked",
		"requests": planned_requests,
		"checks": checks,
		"blockers": blockers,
		"warnings": [
			"http_request_plan_is_client_read_plumbing_not_deployed_endpoint_evidence",
			"client_indexer_reads_remain_rebuildable_non_canonical_mirror_reads"
		],
		"request_batch_hash": _hash({"requests": planned_requests, "blockers": blockers})
	}

func validate_http_response_batch(requests: Array, http_results: Dictionary) -> Dictionary:
	var responses := {}
	var checks: Array[String] = []
	var blockers: Array[String] = []
	for request in requests:
		var endpoint_id := str(request.get("endpoint_id", ""))
		if endpoint_id.is_empty():
			blockers.append("indexer_request_endpoint_id_missing")
			continue
		if not http_results.has(endpoint_id):
			blockers.append("%s_http_result_missing" % endpoint_id)
			continue
		var parsed: Dictionary = parse_http_result(endpoint_id, http_results.get(endpoint_id, {}))
		checks.append_array(parsed.get("checks", []))
		blockers.append_array(parsed.get("blockers", []))
		if parsed.get("ok") == true:
			responses[_response_key_for_endpoint(endpoint_id)] = parsed.get("body", {})
	var authority_validation: Dictionary = validate_indexer_responses(responses)
	checks.append_array(authority_validation.get("checks", []))
	blockers.append_array(authority_validation.get("blockers", []))
	return {
		"schema_version": "phase21.client_indexer_http_response_batch.v1",
		"authority": "CLIENT_INDEXER_API_HTTP_RESPONSE_CHECK_NOT_CANONICAL",
		"canonical_authority": false,
		"settlement_authority": false,
		"request_count": requests.size(),
		"http_result_count": http_results.size(),
		"validated_response_count": int(authority_validation.get("validated_response_count", 0)),
		"all_http_responses_ok": blockers.is_empty(),
		"all_responses_non_canonical": authority_validation.get("all_responses_non_canonical", false),
		"client_can_apply_canonical_changes": false,
		"checks": checks,
		"blockers": blockers,
		"warnings": [
			"http_response_validation_is_client_readiness_evidence_not_canonical_authority",
			"deployed_indexer_endpoint_evidence_remains_external"
		],
		"response_batch_hash": _hash({"responses": responses, "blockers": blockers})
	}

func parse_http_result(endpoint_id: String, http_result: Dictionary) -> Dictionary:
	var checks: Array[String] = []
	var blockers: Array[String] = []
	if http_result.has("result"):
		var transport_result := int(http_result.get("result", -1))
		if transport_result != HTTPRequest.RESULT_SUCCESS:
			blockers.append("%s_http_transport_not_success:%s" % [endpoint_id, transport_result])
		else:
			checks.append("%s_http_transport_success" % endpoint_id)
	var status_code := int(http_result.get("status_code", 0))
	if status_code != 200:
		blockers.append("%s_http_status_not_200:%s" % [endpoint_id, status_code])
	var text := str(http_result.get("body_text", ""))
	if text.is_empty():
		blockers.append("%s_http_body_empty" % endpoint_id)
		return _parsed_http_result(endpoint_id, false, {}, checks, blockers)
	var parsed = JSON.parse_string(text)
	if typeof(parsed) != TYPE_DICTIONARY:
		blockers.append("%s_http_body_not_json_object" % endpoint_id)
		return _parsed_http_result(endpoint_id, false, {}, checks, blockers)
	checks.append("%s_http_json_object_decoded" % endpoint_id)
	if status_code == 200:
		checks.append("%s_http_status_200" % endpoint_id)
	return _parsed_http_result(endpoint_id, blockers.is_empty(), parsed, checks, blockers)

func validate_indexer_responses(responses: Dictionary) -> Dictionary:
	var checks: Array[String] = []
	var blockers: Array[String] = []
	var required := {
		"canon_sync": "non_canonical_indexer_api",
		"settlement_sync": "non_canonical_settlement_indexer_api",
		"economy_balance": "non_canonical_settlement_indexer_api",
		"title_get": "non_canonical_title_indexer_api",
		"titles_by_owner": "non_canonical_title_indexer_api",
		"governance_sync": "non_canonical_governance_indexer_api",
		"governance_proposal": "non_canonical_governance_indexer_api",
		"governance_votes": "non_canonical_governance_indexer_api"
	}
	for key in required.keys():
		if not responses.has(key):
			blockers.append("%s_response_missing" % key)
			continue
		var response: Dictionary = responses.get(key, {})
		if response.get("canonicalAuthority") != false:
			blockers.append("%s_claims_canonical_authority" % key)
		if str(key).begins_with("governance_") and response.get("activationAuthority") != false:
			blockers.append("%s_claims_activation_authority" % key)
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

func build_simulated_http_results(input: Dictionary = {}) -> Dictionary:
	var chain_id := int(input.get("chain_id", 84532))
	var account := str(input.get("account", "0x1111111111111111111111111111111111111111")).to_lower()
	var title_id := str(input.get("title_id", "0x" + "7".repeat(64))).to_lower()
	var proposal_id := str(input.get("governance_proposal_id", "0x" + "9".repeat(64))).to_lower()
	var responses := _simulated_non_canonical_responses(chain_id, account, title_id, proposal_id)
	return {
		"phase08_verified_canon_sync": _http_ok(responses.get("canon_sync", {})),
		"phase21_settlement_sync": _http_ok(responses.get("settlement_sync", {})),
		"phase21_economy_balance": _http_ok(responses.get("economy_balance", {})),
		"phase21_title_get": _http_ok(responses.get("title_get", {})),
		"phase21_titles_by_owner": _http_ok(responses.get("titles_by_owner", {})),
		"phase13_governance_sync": _http_ok(responses.get("governance_sync", {})),
		"phase13_governance_proposal": _http_ok(responses.get("governance_proposal", {})),
		"phase13_governance_votes": _http_ok(responses.get("governance_votes", {}))
	}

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

func _response_key_for_endpoint(endpoint_id: String) -> String:
	var mapping := {
		"phase08_verified_canon_sync": "canon_sync",
		"phase21_settlement_sync": "settlement_sync",
		"phase21_economy_balance": "economy_balance",
		"phase21_title_get": "title_get",
		"phase21_titles_by_owner": "titles_by_owner",
		"phase13_governance_sync": "governance_sync",
		"phase13_governance_proposal": "governance_proposal",
		"phase13_governance_votes": "governance_votes"
	}
	return str(mapping.get(endpoint_id, endpoint_id))

func _parsed_http_result(endpoint_id: String, ok: bool, body: Dictionary, checks: Array[String], blockers: Array[String]) -> Dictionary:
	return {
		"endpoint_id": endpoint_id,
		"ok": ok,
		"body": body,
		"checks": checks,
		"blockers": blockers
	}

func _http_ok(body: Dictionary) -> Dictionary:
	return {
		"status_code": 200,
		"body_text": JSON.stringify(body)
	}

func _simulated_non_canonical_responses(chain_id: int, account: String, title_id: String, proposal_id: String) -> Dictionary:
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
		},
		"governance_sync": {
			"authority": "non_canonical_governance_indexer_api",
			"canonicalAuthority": false,
			"activationAuthority": false,
			"diff": {"changedProposals": [], "changedVotes": []}
		},
		"governance_proposal": {
			"authority": "non_canonical_governance_indexer_api",
			"canonicalAuthority": false,
			"activationAuthority": false,
			"proposalId": proposal_id,
			"found": false
		},
		"governance_votes": {
			"authority": "non_canonical_governance_indexer_api",
			"canonicalAuthority": false,
			"activationAuthority": false,
			"proposalId": proposal_id,
			"votes": []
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

func _url_contains_credentials(value: String) -> bool:
	return _normalize_base_url(value).contains("@")

func _is_local_base_url(value: String) -> bool:
	var normalized := _normalize_base_url(value)
	return normalized.begins_with("http://127.0.0.1") or normalized.begins_with("http://localhost")

func _hash(value: Variant) -> String:
	return _hasher.stable_hash(value)
