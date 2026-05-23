# Chunk streamer scaffold. Fetching/IO is intentionally deferred.
class_name Phase12ChunkStreamer
extends RefCounted

var loaded_chunks: Dictionary = {}

func register_loaded_chunk(chunk_key: String, chunk_data: Dictionary) -> void:
	loaded_chunks[chunk_key] = chunk_data

func is_loaded(chunk_key: String) -> bool:
	return loaded_chunks.has(chunk_key)

func get_loaded_chunk(chunk_key: String) -> Dictionary:
	return loaded_chunks.get(chunk_key, {})

func required_neighbor_keys(chunk: Dictionary) -> Array[String]:
	var keys: Array[String] = []
	for k in chunk.get("neighbor_chunks", []):
		keys.append(str(k))
	return keys

func unload_chunk(chunk_key: String) -> void:
	loaded_chunks.erase(chunk_key)
