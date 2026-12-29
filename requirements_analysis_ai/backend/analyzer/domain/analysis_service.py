"""Business logic: turn requirements into a validated report."""

import logging
from typing import Protocol

from pydantic import ValidationError

from .errors import AIBadResponse
from .markdown_report import parse_markdown_report
from .models import AnalysisReport

logger = logging.getLogger(__name__)


class RequirementsModel(Protocol):
    """What the service needs from an AI provider."""

    def structured_report(self, requirements: str) -> str: ...

    def markdown_report(self, requirements: str) -> str: ...


class AnalysisService:
    def __init__(self, model: RequirementsModel):
        self._model = model

    def analyze(self, requirements: str) -> AnalysisReport:
        try:
            return AnalysisReport.model_validate_json(self._model.structured_report(requirements))
        except ValidationError as error:
            # Log field paths only: the content may be the user's own text.
            logger.warning("Structured report rejected: %s", [e["loc"] for e in error.errors()])

        # Second and last attempt, with the original Markdown prompt.
        report = parse_markdown_report(self._model.markdown_report(requirements))
        if report is None:
            raise AIBadResponse()
        return report
