# Phase 09 version 20260521. Scaffold only; not runtime-validated in Godot editor.

extends Control
class_name Phase09GuiUpdateOverlay20260521

var current_warning: Dictionary = {}

func show_warning(warning_state: Dictionary, localization: Dictionary = {}) -> void:
    current_warning = warning_state
    # Placeholder only. Real controls/scenes are deferred to later UI implementation.
    var title_key := warning_state.get("title_key", "")
    var body_key := warning_state.get("body_key", "")
    var title := localization.get(title_key, title_key)
    var body := localization.get(body_key, body_key)
    print("[PHASE09 GUI WARNING] %s -- %s" % [title, body])

func clear_warning() -> void:
    current_warning = {}
