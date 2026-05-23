extends RefCounted
class_name Phase18DuplicateGrouper20260521

func make_group_key(report: Dictionary) -> String:
    var context: Dictionary = report.get("context", {})
    var raw := "%s|%s|%s|%s|%s" % [
        report.get("classification", "UNKNOWN"),
        context.get("app_version", "unknown"),
        context.get("gui_manifest_hash", "unknown"),
        context.get("canon_manifest_hash", "unknown"),
        report.get("message", "").substr(0, 96)
    ]
    return raw.sha256_text()
