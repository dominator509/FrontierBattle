extends RefCounted
class_name Phase18BugReportFormModel20260521

func make_manual_report(title: String, description: String, repro_steps: String, include_screenshot: bool) -> Dictionary:
    return {
        "title": title,
        "description": description,
        "repro_steps": repro_steps,
        "include_screenshot": include_screenshot,
        "user_submitted": true
    }
