"""Structured form of the three result blocks.

The shape mirrors what the original Markdown prompt already returned: tasks
grouped by area, a total with an optional breakdown and assumptions, and risks
with a topic and a detail. Field descriptions are sent to Gemini in the schema.
"""

from enum import StrEnum

from pydantic import BaseModel, Field


class TaskArea(BaseModel):
    area: str | None = Field(
        default=None, description="Functional or technical area that groups the tasks"
    )
    tasks: list[str] = Field(description="Concrete technical tasks, one per entry")


class EffortItem(BaseModel):
    item: str = Field(description="Part of the work being estimated")
    effort: str = Field(description="Rough effort with its unit, e.g. '3-5 days'")


class Estimation(BaseModel):
    total: str | None = Field(
        default=None, description="Rough total in days or weeks, short, e.g. '3 to 5 weeks'"
    )
    breakdown: list[EffortItem] = Field(
        default_factory=list, description="Rough effort per part of the work, when it can be given"
    )
    assumptions: list[str] = Field(
        default_factory=list, description="Assumptions the estimation depends on"
    )
    notes: list[str] = Field(
        default_factory=list, description="Any other remark that qualifies the estimation"
    )


class RiskKind(StrEnum):
    RISK = "risk"
    AMBIGUITY = "ambiguity"
    MISSING_INFORMATION = "missing_information"


class Risk(BaseModel):
    kind: RiskKind | None = Field(
        default=None,
        description=(
            "risk: something that may go wrong. ambiguity: stated but unclear. "
            "missing_information: not stated in the requirements"
        ),
    )
    topic: str | None = Field(default=None, description="Short name of the point")
    detail: str = Field(description="Explanation, including the questions to clarify")


class AnalysisReport(BaseModel):
    tasks: list[TaskArea]
    estimation: Estimation
    risks: list[Risk]
