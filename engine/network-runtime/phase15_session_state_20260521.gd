extends RefCounted
class_name Phase15SessionState20260521

var session_id := ""
var session_type := ""
var command_cursor := 0
var non_canonical := true
var settlement_requires_validation := true

func advance_cursor(sequence: int) -> bool:
	if sequence <= command_cursor:
		return false
	command_cursor = sequence
	return true

