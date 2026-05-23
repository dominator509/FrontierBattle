extends RefCounted
class_name Phase14AccessibilitySettingsModel20260521

var high_contrast := false
var reduced_motion := false
var scalable_text := true
var icon_labels := true

func validate_required_accessibility() -> Dictionary:
    return {
        "ok": scalable_text and icon_labels,
        "color_only_indicators_allowed": false,
        "high_contrast_available": true,
        "reduced_motion_available": true
    }
