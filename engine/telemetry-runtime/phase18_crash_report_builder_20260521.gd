extends RefCounted
class_name Phase18CrashReportBuilder20260521

func build_report(classification: String, severity: String, context: Dictionary, message: String, repro_steps: String = "") -> Dictionary:
    return {
        "schema_version": "phase18_20260521",
        "classification": classification,
        "severity": severity,
        "message": message,
        "repro_steps": repro_steps,
        "context": context,
        "attachments": [],
        "created_at_unix": Time.get_unix_time_from_system()
    }
