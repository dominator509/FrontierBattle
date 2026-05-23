extends RefCounted
class_name LocalVerifiedCache

var records := {}

func put_verified(record_id: String, manifest_hash: String, payload: Dictionary) -> void:
	records[record_id] = {
		"manifest_hash": manifest_hash,
		"payload": payload,
		"authority": "cache_only"
	}

func get_record(record_id: String) -> Dictionary:
	return records.get(record_id, {})

func is_canonical_authority() -> bool:
	return false

