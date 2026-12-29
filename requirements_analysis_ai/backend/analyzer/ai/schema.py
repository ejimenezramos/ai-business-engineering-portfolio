"""JSON schema sent to Gemini. Field descriptions are part of the prompt."""

from pydantic import BaseModel, Field

from ..domain.models import (
    AnalysisReport,
    DayRange,
    Estimation,
    Risk,
    RiskKind,
    Stage,
    Task,
)

MAX_DAYS = 200


def _days(description: str):
    return Field(ge=0, le=MAX_DAYS, description=description)


class GeminiTask(BaseModel):
    description: str = Field(description="One concrete technical task")
    min_days: float = _days("Lowest rough effort in working days, in steps of 0.5")
    max_days: float = _days("Highest rough effort in working days, in steps of 0.5")


class GeminiStage(BaseModel):
    name: str = Field(description="Short name of the stage: the functional or technical area")
    tasks: list[GeminiTask]
    uat_focus: str = Field(description="What the business should check in UAT, in one sentence")
    uat_min_days: float = _days("Lowest working days of UAT. 0 if there is nothing to accept")
    uat_max_days: float = _days("Highest working days of UAT, including fixes")
    production_min_days: float = _days("Lowest working days to promote the stage to production")
    production_max_days: float = _days("Highest working days to promote the stage to production")


class GeminiRisk(BaseModel):
    kind: RiskKind = Field(
        description=(
            "risk: something that may go wrong. ambiguity: stated but unclear. "
            "missing_information: not stated in the requirements"
        )
    )
    topic: str = Field(description="Short name of the point")
    detail: str = Field(description="Explanation, including the questions to clarify")


class GeminiReport(BaseModel):
    stages: list[GeminiStage] = Field(description="Stages in delivery order")
    assumptions: list[str] = Field(description="Assumptions the estimates depend on")
    notes: list[str] = Field(description="Other remarks that qualify the estimates, if any")
    risks: list[GeminiRisk]

    def to_report(self) -> AnalysisReport:
        return AnalysisReport(
            stages=[
                Stage(
                    name=s.name,
                    tasks=[
                        Task(
                            description=t.description,
                            effort=DayRange(min=t.min_days, max=t.max_days),
                        )
                        for t in s.tasks
                    ],
                    uat=DayRange(min=s.uat_min_days, max=s.uat_max_days),
                    uat_focus=s.uat_focus,
                    production=DayRange(min=s.production_min_days, max=s.production_max_days),
                )
                for s in self.stages
            ],
            estimation=Estimation(assumptions=self.assumptions, notes=self.notes),
            risks=[Risk(kind=r.kind, topic=r.topic, detail=r.detail) for r in self.risks],
        )
