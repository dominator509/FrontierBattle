extends Control
class_name Phase14VisualDebugOverlay20260521

var visual_state_summary := {}

func set_visual_state_summary(summary: Dictionary) -> void:
    visual_state_summary = summary
    queue_redraw()

func _draw() -> void:
    # Placeholder debug overlay only. Production UI scenes are out of Phase 14 scope.
    pass
