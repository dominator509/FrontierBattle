extends RefCounted
class_name Phase18TelemetryContextCollector20260521

func collect_context(overrides: Dictionary = {}) -> Dictionary:
    var context := {
        "schema_version": "phase18_20260521",
        "app_version": overrides.get("app_version", "dev"),
        "engine": "Godot 4.x scaffold",
        "protocol_version": overrides.get("protocol_version", "dev-protocol"),
        "chain_network": overrides.get("chain_network", "not_connected"),
        "gui_manifest_hash": overrides.get("gui_manifest_hash", "unknown"),
        "canon_manifest_hash": overrides.get("canon_manifest_hash", "unknown"),
        "world_sync_status": overrides.get("world_sync_status", "unknown"),
        "last_zone_id": overrides.get("last_zone_id", "unknown"),
        "last_chunk_id": overrides.get("last_chunk_id", "unknown"),
        "content_pack_ids": overrides.get("content_pack_ids", []),
        "content_pack_status": overrides.get("content_pack_status", "unknown"),
        "session_id_hash": overrides.get("session_id_hash", "none"),
        "host_trust_tier": overrides.get("host_trust_tier", "unknown"),
        "recent_command_log_hash": overrides.get("recent_command_log_hash", "none"),
        "recent_log_buffer": overrides.get("recent_log_buffer", [])
    }
    return context
