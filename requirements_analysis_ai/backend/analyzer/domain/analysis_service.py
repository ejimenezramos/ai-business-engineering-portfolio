"""Business logic: turn requirements into a validated report with its plan."""

from typing import Protocol

from pydantic import BaseModel

from .delivery_plan import DeliveryPlan, build_plan
from .errors import AIBadResponse, InvalidStructuredReport
from .markdown_report import parse_markdown_report
from .models import AnalysisReport


class RequirementsModel(Protocol):
    """What the service needs from an AI provider."""

    def structured_report(self, requirements: str) -> AnalysisReport: ...

    def markdown_report(self, requirements: str) -> str: ...


class Analysis(BaseModel):
    report: AnalysisReport
    # None when the report has no figures for every task and stage.
    plan: DeliveryPlan | None


class AnalysisService:
    def __init__(self, model: RequirementsModel):
        self._model = model

    def analyze(self, requirements: str) -> Analysis:
        try:
            report = self._model.structured_report(requirements)
        except InvalidStructuredReport:
            # Second and last attempt, with the original Markdown prompt.
            report = parse_markdown_report(self._model.markdown_report(requirements))
            if report is None:
                raise AIBadResponse() from None
        return Analysis(report=report, plan=build_plan(report.stages))
