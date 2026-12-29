"""Google Gemini integration. The only module that knows about the SDK."""

import logging

from google import genai
from google.genai import errors, types
from pydantic import ValidationError

from ..domain.errors import (
    AIBadResponse,
    AINotConfigured,
    AIRateLimited,
    AITimeout,
    AIUnavailable,
    InvalidStructuredReport,
)
from ..domain.models import AnalysisReport
from .prompts import MARKDOWN_PROMPT, STRUCTURED_PROMPT, build
from .schema import GeminiReport

logger = logging.getLogger(__name__)

# Upper bound on what a single call can cost.
MAX_OUTPUT_TOKENS = 16_384

# "-latest" model aliases answer 404 in v1, which is the default of the SDK.
API_VERSION = "v1beta"


class GeminiRequirementsModel:
    def __init__(self, api_key: str | None, model: str, timeout_seconds: int):
        self._model = model
        self._client = (
            genai.Client(
                api_key=api_key,
                http_options=types.HttpOptions(
                    api_version=API_VERSION, timeout=timeout_seconds * 1000
                ),
            )
            if api_key
            else None
        )

    def structured_report(self, requirements: str) -> AnalysisReport:
        text = self._generate(
            build(STRUCTURED_PROMPT, requirements),
            response_mime_type="application/json",
            response_schema=GeminiReport,
        )
        try:
            return GeminiReport.model_validate_json(text).to_report()
        except ValidationError as error:
            # Log field paths only: the content may be the user's own text.
            logger.warning("Structured report rejected: %s", [e["loc"] for e in error.errors()])
            raise InvalidStructuredReport() from None

    def markdown_report(self, requirements: str) -> str:
        return self._generate(build(MARKDOWN_PROMPT, requirements))

    def _generate(self, prompt: str, **config) -> str:
        if self._client is None:
            raise AINotConfigured()
        try:
            response = self._client.models.generate_content(
                model=self._model,
                contents=prompt,
                config=types.GenerateContentConfig(max_output_tokens=MAX_OUTPUT_TOKENS, **config),
            )
        except errors.APIError as error:
            # Status only: the full error can echo the request.
            logger.warning("Gemini error %s %s", error.code, error.status)
            if error.code == 429:
                raise AIRateLimited() from None
            if error.code in (408, 504):
                raise AITimeout() from None
            if error.code in (401, 403) or "API key" in (error.message or ""):
                raise AINotConfigured() from None
            raise AIUnavailable() from None
        except Exception as error:  # network failures, whose types vary by transport
            logger.warning("Gemini call failed: %s", type(error).__name__)
            if "timeout" in type(error).__name__.lower():
                raise AITimeout() from None
            raise AIUnavailable() from None
        if not response.text:
            raise AIBadResponse()
        return response.text
