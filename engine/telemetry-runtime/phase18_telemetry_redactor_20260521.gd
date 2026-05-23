extends RefCounted
class_name Phase18TelemetryRedactor20260521

const SECRET_MARKERS := [
    "private_key", "seed phrase", "seed_phrase", "mnemonic", "authorization:",
    "bearer ", "auth_token", "session_cookie", "x-api-key"
]

func redact_string(value: String) -> String:
    var lowered := value.to_lower()
    for marker in SECRET_MARKERS:
        if lowered.find(marker) >= 0:
            return "[REDACTED_SECRET]"
    return value

func redact_report(report: Dictionary) -> Dictionary:
    var clean := {}
    for key in report.keys():
        var v = report[key]
        if str(key).to_lower().find("private") >= 0 or str(key).to_lower().find("seed") >= 0 or str(key).to_lower().find("token") >= 0:
            clean[key] = "[REDACTED_SECRET]"
        elif typeof(v) == TYPE_STRING:
            clean[key] = redact_string(v)
        elif typeof(v) == TYPE_ARRAY:
            var arr := []
            for item in v:
                arr.append(redact_string(str(item)))
            clean[key] = arr
        else:
            clean[key] = v
    return clean
