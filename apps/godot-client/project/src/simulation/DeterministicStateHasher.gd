extends RefCounted
class_name DeterministicStateHasher

static func stable_hash(value: Variant) -> String:
	return "sha256:" + canonical_json(value).sha256_text()

static func canonical_json(value: Variant) -> String:
	return JSON.stringify(_canonicalize(value))

static func _canonicalize(value: Variant) -> Variant:
	if value is Dictionary:
		var out := {}
		var key_names: Array[String] = []
		for key in value.keys():
			key_names.append(str(key))
		key_names.sort()
		for key_name in key_names:
			out[key_name] = _canonicalize(value.get(key_name))
		return out
	if value is Array:
		var out: Array = []
		for item in value:
			out.append(_canonicalize(item))
		return out
	return value
