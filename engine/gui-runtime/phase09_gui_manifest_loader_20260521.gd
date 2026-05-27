# Phase 09 version 20260521. Scaffold runtime covered by the Godot headless phase runner.

extends RefCounted
class_name Phase09GuiManifestLoader20260521

func load_manifest_from_json_text(json_text: String) -> Dictionary:
    var parsed = JSON.parse_string(json_text)
    if typeof(parsed) != TYPE_DICTIONARY:
        return {"ok": false, "error": "GUI manifest JSON did not parse into an object", "manifest": {}}
    return {"ok": true, "error": "", "manifest": parsed}

func select_screen(manifest: Dictionary, screen_id: String) -> Dictionary:
    for screen in manifest.get("screens", []):
        if screen.get("screen_id", "") == screen_id:
            return screen
    return {}
