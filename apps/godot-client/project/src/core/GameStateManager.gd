extends Node

enum State {
	BOOT,
	SYNC_REQUIRED,
	READY,
	ERROR
}

var runtime_context: Variant
var current_state := State.BOOT

func initialize(context: Variant) -> void:
	runtime_context = context
	current_state = State.BOOT

func transition_to(next_state: State) -> void:
	current_state = next_state

func get_state_name() -> String:
	return State.keys()[current_state]
