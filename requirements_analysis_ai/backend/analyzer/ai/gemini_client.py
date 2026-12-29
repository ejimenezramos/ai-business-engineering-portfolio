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

# One quick second chance when the model is overloaded; then the next model.
RETRIES = types.HttpRetryOptions(
    attempts=2, initial_delay=1, max_delay=2, http_status_codes=[500, 502, 503]
)

# The default level makes the user wait much longer for a similar analysis.
THINKING = types.ThinkingConfig(thinking_level=types.ThinkingLevel.LOW)

# Another model may answer after these. A wrong key fails the same everywhere.
MODEL_ERRORS = (AIRateLimited, AITimeout, AIUnavailable)


class GeminiRequirementsModel:
    def __init__(self, api_key: str | None, models: tuple[str, ...], timeout_seconds: int):
        self._models = models
        self._client = (
            genai.Client(
                api_key=api_key,
                http_options=types.HttpOptions(
                    api_version=API_VERSION,
                    timeout=timeout_seconds * 1000,
                    retry_options=RETRIES,
                ),
            )
            if api_key
            else None
        )

    def structured_report(self, requirements: str) -> tuple[AnalysisReport, str]:
        text, model = self._generate(
            build(STRUCTURED_PROMPT, requirements),
            response_mime_type="application/json",
            response_schema=GeminiReport,
        )
        try:
            return GeminiReport.model_validate_json(text).to_report(), model
        except ValidationError as error:
            # Log field paths only: the content may be the user's own text.
            logger.warning("Structured report rejected: %s", [e["loc"] for e in error.errors()])
            raise InvalidStructuredReport() from None

    def markdown_report(self, requirements: str) -> tuple[str, str]:
        return self._generate(build(MARKDOWN_PROMPT, requirements))

    def _generate(self, prompt: str, **config) -> tuple[str, str]:
        """Ask each model in order until one answers. Raises the first model's error."""
        if self._client is None:
            raise AINotConfigured()
        first_error = None
        for model in self._models:
            try:
                return self._ask(model, prompt, config), model
            except MODEL_ERRORS as error:
                first_error = first_error or error
        raise first_error

    def _ask(self, model: str, prompt: str, config: dict) -> str:
        try:
            response = self._client.models.generate_content(
                model=model,
                contents=prompt,
                config=types.GenerateContentConfig(
                    max_output_tokens=MAX_OUTPUT_TOKENS, thinking_config=THINKING, **config
                ),
            )
        except errors.APIError as error:
            # Status only: the full error can echo the request.
            logger.warning("%s: error %s %s", model, error.code, error.status)
            if error.code == 429:
                raise AIRateLimited() from None
            if error.code in (408, 504):
                raise AITimeout() from None
            if error.code in (401, 403) or "API key" in (error.message or ""):
                raise AINotConfigured() from None
            raise AIUnavailable() from None
        except Exception as error:  # network failures, whose types vary by transport
            logger.warning("%s: %s", model, type(error).__name__)
            if "timeout" in type(error).__name__.lower():
                raise AITimeout() from None
            raise AIUnavailable() from None
        if not response.text:
            raise AIBadResponse()
        return response.text
