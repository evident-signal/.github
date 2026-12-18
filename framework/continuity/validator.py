from typing import Iterable


def assert_unique_event_ids(event_ids: Iterable[str]) -> None:
    seen = set()
    for event_id in event_ids:
        if event_id in seen:
            raise ValueError(f"duplicate chronology event id: {event_id}")
        seen.add(event_id)
