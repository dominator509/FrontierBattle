extends RefCounted
class_name RuntimeContext

var canon_client: Variant
var manifest_verifier: Variant
var local_cache: Variant
var clock: Variant
var random: Variant
var command_log: Variant
var state_hasher: Variant
var protocol_authority := "chain_registry"
var client_authority := "presentation_and_simulation_only"

func is_canonical_authority() -> bool:
	return false
