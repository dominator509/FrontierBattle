# Map events are local/runtime signals unless later validated/settled.
class_name Phase12MapEventDispatcher
extends RefCounted

var emitted_events: Array[Dictionary] = []

func emit_map_event(event: Dictionary) -> Dictionary:
	var copy := event.duplicate(true)
	copy["canonical_authority"] = false
	copy["requires_validation"] = bool(event.get("requires_validation", false))
	emitted_events.append(copy)
	return copy
