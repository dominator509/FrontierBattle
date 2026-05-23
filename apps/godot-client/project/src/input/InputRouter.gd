extends Node
class_name InputRouter

signal command_submitted(command: Dictionary)

var command_sequence := 0

func submit_command(command_type: String, payload: Dictionary) -> Dictionary:
	command_sequence += 1
	var command := {
		"sequence": command_sequence,
		"command_type": command_type,
		"payload": payload,
		"authority": "client_intent_only"
	}
	command_submitted.emit(command)
	return command

