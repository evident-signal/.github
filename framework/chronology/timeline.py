from dataclasses import dataclass


@dataclass(frozen=True)
class TimelineEvent:
    event_id: str
    title: str
    iso_date: str
    continuity: str
    notes: str = ""
