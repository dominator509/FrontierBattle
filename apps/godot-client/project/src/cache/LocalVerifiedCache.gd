extends RefCounted
class_name LocalVerifiedCache

var records := {}

func put_verified(record_id: String, manifest_hash: String, payload: Dictionary) -> bool:
	if record_id.strip_edges() == "":
		return false
	if not _is_sha256_hash(manifest_hash):
		return false
	records[record_id] = {
		"manifest_hash": manifest_hash,
		"payload": payload,
		"authority": "cache_only"
	}
	return true

func get_record(record_id: String) -> Dictionary:
	return records.get(record_id, {})

func is_canonical_authority() -> bool:
	return false

func _is_sha256_hash(value: String) -> bool:
	if not value.begins_with("sha256:"):
		return false
	if value.length() != 71:
		return false
	for index in range(7, value.length()):
		var code := value.unicode_at(index)
		var is_digit := code >= 48 and code <= 57
		var is_lower_hex := code >= 97 and code <= 102
		if not (is_digit or is_lower_hex):
			return false
	return true
