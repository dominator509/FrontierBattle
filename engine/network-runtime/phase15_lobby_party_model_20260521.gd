extends RefCounted
class_name Phase15LobbyPartyModel20260521

var participants: Array[String] = []

func add_participant(participant_id: String) -> void:
	if not participant_id in participants:
		participants.append(participant_id)

func has_participant(participant_id: String) -> bool:
	return participant_id in participants

