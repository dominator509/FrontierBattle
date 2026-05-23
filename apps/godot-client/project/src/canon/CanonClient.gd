extends RefCounted
class_name CanonClient

var active_chain_id := 84532
var latest_manifest_hash := ""

func verify_manifest_hash(expected_hash: String, actual_hash: String) -> bool:
	if expected_hash.is_empty() or actual_hash.is_empty():
		return false
	return expected_hash == actual_hash

func can_settle_canon() -> bool:
	return false

