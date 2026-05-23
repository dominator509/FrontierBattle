extends Node

var log_buffer: Array[String] = []

func info(message: String) -> void:
	_record("info", message)

func warning(message: String) -> void:
	_record("warning", message)

func error(message: String) -> void:
	_record("error", message)

func _record(level: String, message: String) -> void:
	var line := "[%s] %s" % [level, message]
	log_buffer.append(line)
	print(line)
