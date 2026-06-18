extends RefCounted
class_name CanonClient

var active_chain_id := 84532
var latest_manifest_hash := ""

func verify_manifest_hash(expected_hash: String, actual_hash: String) -> bool:
	if not _is_sha256_hash(expected_hash) or not _is_sha256_hash(actual_hash):
		return false
	return expected_hash == actual_hash

func can_settle_canon() -> bool:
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
