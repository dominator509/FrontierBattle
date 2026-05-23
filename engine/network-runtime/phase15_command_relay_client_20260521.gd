extends RefCounted
class_name Phase15CommandRelayClient20260521

var accepted_commands: Array[Dictionary] = []

func submit_command(command: Dictionary) -> Dictionary:
	if not command.has("session_id") or not command.has("sequence"):
		return {"accepted": false, "reason": "missing_session_or_sequence"}
	accepted_commands.append(command)
	return {"accepted": true, "authority": "relay_evidence_only"}

