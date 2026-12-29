"""Places each stage on a calendar of working days.

Gemini estimates efforts; the dates are plain arithmetic, so the same efforts
always give the same plan. The rules:

1. One developer builds the stages one after another.
2. A stage is delivered to the test environment when its development ends.
3. Its UAT starts then, or when the UAT of the previous stage ends.
4. Its promotion to production follows its UAT, after the previous promotion.

Development of the next stage goes on while the previous one is in UAT.
"""

from pydantic import BaseModel

from .models import DayRange, Stage

NOTHING = DayRange(min=0, max=0)


class Span(BaseModel):
    """Elapsed working days since the start: 0 to 3 covers days 1, 2 and 3."""

    start: float
    end: float


class StageSchedule(BaseModel):
    development: Span
    uat: Span
    production: Span


class DeliveryPlan(BaseModel):
    development: DayRange
    uat: DayRange
    production: DayRange
    duration: DayRange
    # One entry per stage, in order, with the lowest and the highest estimates.
    lowest: list[StageSchedule]
    highest: list[StageSchedule]


def _schedule(efforts: list[tuple[float, float, float]]) -> list[StageSchedule]:
    result = []
    built = tested = released = 0.0
    for development, uat, production in efforts:
        development_span = Span(start=built, end=built + development)
        built = development_span.end
        uat_start = max(built, tested)
        tested = uat_start + uat
        release_start = max(tested, released)
        released = release_start + production
        result.append(
            StageSchedule(
                development=development_span,
                uat=Span(start=uat_start, end=tested),
                production=Span(start=release_start, end=released),
            )
        )
    return result


def build_plan(stages: list[Stage]) -> DeliveryPlan | None:
    """Return the plan, or None when any stage lacks figures: a partial plan would mislead."""
    if not stages or any(
        s.uat is None
        or s.production is None
        or not s.tasks
        or any(t.effort is None for t in s.tasks)
        for s in stages
    ):
        return None

    development = [sum((t.effort for t in s.tasks), NOTHING) for s in stages]
    uat = [s.uat for s in stages]
    production = [s.production for s in stages]
    rows = list(zip(development, uat, production, strict=True))
    lowest = _schedule([(d.min, u.min, p.min) for d, u, p in rows])
    highest = _schedule([(d.max, u.max, p.max) for d, u, p in rows])
    return DeliveryPlan(
        development=sum(development, NOTHING),
        uat=sum(uat, NOTHING),
        production=sum(production, NOTHING),
        duration=DayRange(min=lowest[-1].production.end, max=highest[-1].production.end),
        lowest=lowest,
        highest=highest,
    )
