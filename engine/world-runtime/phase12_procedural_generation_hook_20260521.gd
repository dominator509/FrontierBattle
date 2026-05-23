# Procedural generation hook metadata. Does not generate canonical content by itself.
class_name Phase12ProceduralGenerationHook
extends RefCounted

static func canonical_generator_fingerprint(generator_id: String, generator_version: String, seed: String, input_hash: String) -> String:
	return "%s:%s:%s:%s" % [generator_id, generator_version, seed, input_hash]

static func requires_canon_approval(generator_record: Dictionary) -> bool:
	return str(generator_record.get("authority", "")) != "local_preview_only"
