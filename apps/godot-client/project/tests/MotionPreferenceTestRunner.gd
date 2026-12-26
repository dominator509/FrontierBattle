extends SceneTree
class TestCombat extends "res://src/combat/CampaignCombatView.gd":
	var system_preference := -1
	func _system_motion_preference() -> int:
		return system_preference

func _initialize() -> void:
	call_deferred("_run")

func _run() -> void:
	var combat := TestCombat.new()
	root.add_child(combat)
	var toggle: Button = combat.get("_motion_toggle")
	combat._update_motion_toggle()
	assert(combat._reduce_motion() and toggle.text == "Enable motion" and not toggle.disabled)
	combat._toggle_motion()
	assert(not combat._reduce_motion() and toggle.text == "Reduce motion")
	combat._toggle_motion()
	assert(combat._reduce_motion() and toggle.text == "Enable motion")
	combat.system_preference = 1
	combat._update_motion_toggle()
	assert(combat._reduce_motion() and toggle.disabled and toggle.accessibility_name == "Motion reduced by system")
	combat._toggle_motion()
	assert(combat._reduce_motion())
	combat.system_preference = 0
	combat.set("_motion_choice", -1)
	combat._update_motion_toggle()
	assert(not combat._reduce_motion() and toggle.text == "Reduce motion")
	combat.free()
	print("Motion preference: unknown opt-in, system reduced, and session toggle passed")
	quit()
