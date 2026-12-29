"""Business logic: turn requirements into a validated report with its plan."""

from collections.abc import Callable
from typing import Protocol

from pydantic import BaseModel

from .delivery_plan import DeliveryPlan, build_plan
from .errors import AIBadResponse, InvalidStructuredReport
from .markdown_report import parse_markdown_report
from .models import AnalysisReport, Translation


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
    # None when the requirements were already in English.
    translation: Translation | None


class AnalysisService:
    def __init__(
        self,
        model: RequirementsModel,
        translate: Callable[[str], Translation | None],
        is_english: Callable[[str], bool],
    ):
        self._model = model
        self._translate = translate
        self._is_english = is_english

    def analyze(self, requirements: str) -> Analysis:
        translation = self._translate(requirements)
        report, model = self._report(translation.text if translation else requirements)
        return Analysis(
            report=report, plan=build_plan(report.stages), model=model, translation=translation
        )

    def _report(self, requirements: str) -> tuple[AnalysisReport, str]:
        try:
            report, model = self._model.structured_report(requirements)
            if self._in_english(report):
                return report, model
        except InvalidStructuredReport:
            pass
        # Second and last attempt, with the original Markdown prompt.
        text, model = self._model.markdown_report(requirements)
        report = parse_markdown_report(text)
        if report is None or not self._in_english(report):
            raise AIBadResponse()
        return report, model

    def _in_english(self, report: AnalysisReport) -> bool:
        texts = [task.description for stage in report.stages for task in stage.tasks]
        return self._is_english(" ".join(texts + [risk.detail for risk in report.risks]))
