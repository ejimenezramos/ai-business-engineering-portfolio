"""Report model: what the rest of the application works with.

The AI layer has its own schema (ai/schema.py) and converts to this one. Every
figure is optional, because the Markdown fallback has no figures per task and
none may be made up.
"""

from enum import StrEnum

from pydantic import BaseModel, Field, model_validator


class DayRange(BaseModel):
    """Rough effort in working days (one developer, full time)."""

    min: float = Field(ge=0)
    max: float = Field(ge=0)

    @model_validator(mode="after")
    def _ordered(self) -> "DayRange":
        if self.min > self.max:
            self.min, self.max = self.max, self.min
        return self

    def __add__(self, other: "DayRange") -> "DayRange":
        return DayRange(min=self.min + other.min, max=self.max + other.max)


class Task(BaseModel):
    description: str
    effort: DayRange | None = None


class Stage(BaseModel):
    """A group of changes that is built, tested and released together."""

    name: str | None = None
    tasks: list[Task]
    uat: DayRange | None = None
    uat_focus: str | None = None
    production: DayRange | None = None


class EffortItem(BaseModel):
    item: str
    effort: str


class Estimation(BaseModel):
    # `total` and `breakdown` are free text and only come from the Markdown fallback.
    total: str | None = None
    breakdown: list[EffortItem] = Field(default_factory=list)
    assumptions: list[str] = Field(default_factory=list)
    notes: list[str] = Field(default_factory=list)


class RiskKind(StrEnum):
    RISK = "risk"
    AMBIGUITY = "ambiguity"
    MISSING_INFORMATION = "missing_information"


class Risk(BaseModel):
    kind: RiskKind | None = None
    topic: str | None = None
    detail: str


class AnalysisReport(BaseModel):
    stages: list[Stage]
    estimation: Estimation
    risks: list[Risk]


class Translation(BaseModel):
    """The requirements in English, when they were written in another language."""

    language: str
    # None when no translation service answered and the text was used as it was.
    provider: str | None
    text: str
