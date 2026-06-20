extends RefCounted
class_name Phase15WebSocketTransportAdapterExported20260608

const SCHEMA_VERSION := "phase15.godot_websocket_transport_adapter.v1"
const AUTHORITY := "GODOT_WEBSOCKET_TRANSPORT_ADAPTER_NOT_DEPLOYED_RELAY"

var endpoint_url := ""
var session_id := ""
var peer: WebSocketPeer
var prepared_frames: Array[Dictionary] = []
var last_error := ""

func configure(next_endpoint_url: String, next_session_id: String) -> Dictionary:
	endpoint_url = next_endpoint_url.strip_edges()
	session_id = next_session_id.strip_edges()
	last_error = ""
	var blockers: Array[String] = []
	if session_id.is_empty():
		blockers.append("session_id_required")
	if not _is_supported_endpoint(endpoint_url):
		blockers.append("websocket_endpoint_required")
	return {
		"schema_version": SCHEMA_VERSION,
		"authority": AUTHORITY,
		"configured": blockers.is_empty(),
		"canonical_authority": false,
		"settlement_authority": false,
		"transport_kind": "godot_websocket_peer",
		"endpoint_redacted": _redact_endpoint(endpoint_url),
		"session_id": session_id,
		"blockers": blockers,
		"warnings": _external_warnings()
	}

func build_connect_packet() -> Dictionary:
	return {
		"schema_version": "phase15.godot_websocket_connect_packet.v1",
		"authority": AUTHORITY,
		"canonical_authority": false,
		"settlement_authority": false,
		"session_id": session_id,
		"client_transport": "godot_websocket_peer",
		"requested_capabilities": [
			"ordered_command_frames",
			"relay_acknowledgements",
			"reconnect_resume_cursor",
			"replay_evidence_handoff"
		],
		"production_requirements": [
			"deployed_relay_endpoint",
			"production_wallet_or_account_signature",
			"validator_replay_service",
			"anti_cheat_policy_service"
		],
		"client_can_settle": false
	}

func connect_to_relay() -> Dictionary:
	var configured := configure(endpoint_url, session_id)
	if not configured.get("configured", false):
		last_error = "transport_not_configured"
		return _blocked_result("transport_not_configured", configured.get("blockers", []))
	peer = WebSocketPeer.new()
	var err := peer.connect_to_url(endpoint_url)
	if err != OK:
		last_error = "websocket_connect_failed:%s" % str(err)
		return _blocked_result(last_error, [last_error])
	return {
		"schema_version": "phase15.godot_websocket_connect_result.v1",
		"authority": AUTHORITY,
		"status": "connecting",
		"canonical_authority": false,
		"settlement_authority": false,
		"endpoint_redacted": _redact_endpoint(endpoint_url),
		"session_id": session_id,
		"warnings": _external_warnings()
	}

func build_command_frame(command: Dictionary) -> Dictionary:
	var blockers: Array[String] = []
	if session_id.is_empty():
		blockers.append("session_id_required")
	if command.get("session_id", "") != session_id:
		blockers.append("command_session_mismatch")
	if int(command.get("sequence", 0)) <= 0:
		blockers.append("command_sequence_required")
	var signature: Dictionary = command.get("command_signature", {})
	if signature.is_empty():
		blockers.append("command_signature_required")
	if signature.get("local_fixture", false) != true and signature.get("wallet_signature", "") == "":
		blockers.append("wallet_or_fixture_signature_required")
	if str(signature.get("signature_base64", "")).find("signature_placeholder") >= 0:
		blockers.append("signature_placeholder_rejected")
	if not blockers.is_empty():
		return _blocked_result("command_frame_blocked", blockers)

	var frame := {
		"schema_version": "phase15.godot_websocket_command_frame.v1",
		"authority": AUTHORITY,
		"canonical_authority": false,
		"settlement_authority": false,
		"session_id": session_id,
		"sequence": int(command.get("sequence", 0)),
		"command_type": command.get("command_type", ""),
		"payload": command.get("payload", {}),
		"previous_hash": command.get("previous_hash", ""),
		"command_signature": signature,
		"client_can_settle": false,
		"requires_relay_ack": true,
		"requires_validator_replay": true
	}
	var frame_json := JSON.stringify(frame)
	var result := {
		"schema_version": "phase15.godot_websocket_prepared_frame.v1",
		"authority": AUTHORITY,
		"accepted": true,
		"canonical_authority": false,
		"settlement_authority": false,
		"frame_json": frame_json,
		"frame_byte_length": frame_json.to_utf8_buffer().size(),
		"session_id": session_id,
		"sequence": frame.get("sequence"),
		"warnings": _external_warnings()
	}
	prepared_frames.append(result)
	return result

func send_prepared_frame(frame: Dictionary) -> Dictionary:
	if peer == null or peer.get_ready_state() != WebSocketPeer.STATE_OPEN:
		return _blocked_result("websocket_peer_not_open", ["websocket_peer_not_open"])
	var err := peer.send_text(str(frame.get("frame_json", "")))
	if err != OK:
		return _blocked_result("websocket_send_failed:%s" % str(err), ["websocket_send_failed"])
	return {
		"schema_version": "phase15.godot_websocket_send_result.v1",
		"authority": AUTHORITY,
		"sent": true,
		"canonical_authority": false,
		"settlement_authority": false,
		"requires_relay_ack": true,
		"requires_validator_replay": true
	}

func apply_relay_ack(ack: Dictionary) -> Dictionary:
	var accepted: bool = ack.get("accepted", false) == true and ack.get("session_id", "") == session_id
	return {
		"schema_version": "phase15.godot_websocket_relay_ack.v1",
		"authority": AUTHORITY,
		"accepted": accepted,
		"canonical_authority": false,
		"settlement_authority": false,
		"relay_evidence_only": true,
		"session_id": session_id,
		"sequence": int(ack.get("sequence", 0)),
		"reason": ack.get("reason", ""),
		"requires_validator_replay": true,
		"requires_settlement_confirmation": true
	}

func transport_snapshot() -> Dictionary:
	return {
		"schema_version": SCHEMA_VERSION,
		"authority": AUTHORITY,
		"canonical_authority": false,
		"settlement_authority": false,
		"transport_kind": "godot_websocket_peer",
		"endpoint_redacted": _redact_endpoint(endpoint_url),
		"session_id": session_id,
		"prepared_frame_count": prepared_frames.size(),
		"last_error": last_error,
		"production_blockers": [
			"deployed_relay_endpoint_required_for_production",
			"production_wallet_or_account_signature_required",
			"validator_replay_service_required_for_production",
			"live_anti_cheat_policy_required_for_production"
		],
		"warnings": _external_warnings()
	}

func _blocked_result(reason: String, blockers: Array) -> Dictionary:
	return {
		"schema_version": "phase15.godot_websocket_transport_blocked.v1",
		"authority": AUTHORITY,
		"accepted": false,
		"canonical_authority": false,
		"settlement_authority": false,
		"reason": reason,
		"blockers": blockers,
		"warnings": _external_warnings()
	}

func _is_supported_endpoint(value: String) -> bool:
	return value.begins_with("ws://") or value.begins_with("wss://")

func _redact_endpoint(value: String) -> String:
	if value.is_empty():
		return ""
	var redacted := value
	var query_index := redacted.find("?")
	if query_index >= 0:
		redacted = redacted.substr(0, query_index) + "?<redacted>"
	var marker_index := redacted.find("@")
	if marker_index >= 0:
		var scheme_index := redacted.find("://")
		if scheme_index >= 0:
			redacted = redacted.substr(0, scheme_index + 3) + "<redacted>@" + redacted.substr(marker_index + 1)
	return redacted

func _external_warnings() -> Array[String]:
	return [
		"godot_websocket_transport_adapter_is_local_client_plumbing_only",
		"deployed_relay_matchmaking_required_for_production",
		"validator_replay_service_required_for_production",
		"settlement_execution_remains_external"
	]
