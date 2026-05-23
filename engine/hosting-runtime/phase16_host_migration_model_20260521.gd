extends RefCounted
class_name Phase16HostMigrationModel20260521

func build_migration_request(session_id: String, from_host_id: String, to_host_id: String, checkpoint_hash: String) -> Dictionary:
    return {
        "schema_version": "phase16_20260521",
        "session_id": session_id,
        "from_host_id": from_host_id,
        "to_host_id": to_host_id,
        "checkpoint_hash": checkpoint_hash,
        "requires_client_ack": true,
        "preserve_replay_evidence": true
    }
