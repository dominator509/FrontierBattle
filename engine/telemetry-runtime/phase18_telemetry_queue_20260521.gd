extends RefCounted
class_name Phase18TelemetryQueue20260521

const MAX_REPORTS := 100
var queue: Array = []

func enqueue(report: Dictionary) -> bool:
    if queue.size() >= MAX_REPORTS:
        queue.pop_front()
    queue.append(report)
    return true

func dequeue_batch(limit: int = 10) -> Array:
    var batch := []
    while queue.size() > 0 and batch.size() < limit:
        batch.append(queue.pop_front())
    return batch

func size() -> int:
    return queue.size()
