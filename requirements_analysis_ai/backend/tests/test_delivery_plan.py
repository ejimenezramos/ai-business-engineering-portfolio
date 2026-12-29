from analyzer.domain.delivery_plan import build_plan
from analyzer.domain.models import DayRange, Stage, Task


def stage(tasks, uat, production):
    return Stage(
        name="x",
        tasks=[Task(description="t", effort=DayRange(min=a, max=b)) for a, b in tasks],
        uat=DayRange(min=uat[0], max=uat[1]),
        production=DayRange(min=production[0], max=production[1]),
    )


def spans(schedule):
    return [
        tuple((s.start, s.end) for s in (row.development, row.uat, row.production))
        for row in schedule
    ]


def test_next_stage_is_built_during_uat():
    plan = build_plan(
        [stage([(1, 2), (2, 3)], (1, 2), (0.5, 1)), stage([(2, 4)], (1, 1), (0.5, 1))]
    )
    assert spans(plan.lowest) == [((0, 3), (3, 4), (4, 4.5)), ((3, 5), (5, 6), (6, 6.5))]
    assert spans(plan.highest) == [((0, 5), (5, 7), (7, 8)), ((5, 9), (9, 10), (10, 11))]
    assert plan.development == DayRange(min=5, max=9)
    assert plan.uat == DayRange(min=2, max=3)
    assert plan.duration == DayRange(min=6.5, max=11)


def test_uat_and_releases_do_not_overlap():
    plan = build_plan([stage([(1, 1)], (5, 5), (1, 1)), stage([(1, 1)], (0, 0), (1, 1))])
    assert spans(plan.lowest)[1] == ((1, 2), (6, 6), (7, 8))


def test_no_plan_without_every_figure():
    complete = stage([(1, 2)], (1, 1), (1, 1))
    assert build_plan([]) is None
    assert build_plan([complete, complete.model_copy(update={"uat": None})]) is None
    assert build_plan([complete, Stage(tasks=[Task(description="t")])]) is None


def test_reversed_range_is_put_in_order():
    assert DayRange(min=3, max=1) == DayRange(min=1, max=3)
