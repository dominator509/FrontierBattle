extends RefCounted
class_name Phase11QuestProgressModel20260521

static func mark_objective_complete(quest_state: Dictionary, objective_id: String) -> Dictionary:
	var out := quest_state.duplicate(true)
	var completed: Array = out.get("completed_objectives", []).duplicate(true)
	if not objective_id in completed:
		completed.append(objective_id)
	out["completed_objectives"] = completed
	return out

static func quest_requires_validation(quest_definition: Dictionary) -> bool:
	return bool(quest_definition.get("world_changing", false)) or bool(quest_definition.get("reward_bearing", false))

