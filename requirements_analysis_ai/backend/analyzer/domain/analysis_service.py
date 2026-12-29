"""Business logic: turn requirements into a validated report with its plan."""

from typing import Protocol

from pydantic import BaseModel

from .delivery_plan import DeliveryPlan, build_plan
from .errors import AIBadResponse, InvalidStructuredReport
from .markdown_report import parse_markdown_report
from .models import AnalysisReport


class RequirementsModel(Protocol):
    """What the service needs from an AI provider."""

    # Both return the answer and the name of the model that gave it.
    def structured_report(self, requirements: str) -> tuple[AnalysisReport, str]: ...

    def markdown_report(self, requirements: str) -> tuple[str, str]: ...


class Analysis(BaseModel):
    report: AnalysisReport
    # None when the report has no figures for every task and stage.
    plan: DeliveryPlan | None
    model: str


class AnalysisService:
    def __init__(self, model: RequirementsModel):
        self._model = model

    def analyze(self, requirements: str) -> Analysis:
        try:
            report, model = self._model.structured_report(requirements)
        except InvalidStructuredReport:
            # Second and last attempt, with the original Markdown prompt.
            text, model = self._model.markdown_report(requirements)
            report = parse_markdown_report(text)
            if report is None:
                raise AIBadResponse() from None
        return Analysis(report=report, plan=build_plan(report.stages), model=model)
