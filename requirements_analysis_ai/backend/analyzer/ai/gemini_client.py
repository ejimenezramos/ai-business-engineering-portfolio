"""Google Gemini integration. The only module that knows about the SDK."""

import logging
import math
import re
import time

from google import genai
from google.genai import errors, types
from pydantic import ValidationError

from ..domain.errors import (
    AIAnswerTooLong,
    AIBadResponse,
    AIBlocked,
    AINotConfigured,
    AIQuotaExhausted,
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

# After a failure a model goes to the end of the queue for this long, so that
# the next visitors do not wait for it again.
COOLDOWN_SECONDS = 900
QUOTA_COOLDOWN_SECONDS = 3600

# Overload often lasts a few seconds. If every model fails, wait and go round again.
PAUSES_SECONDS = (3, 6)

# The default level makes the user wait much longer for a similar analysis.
THINKING = types.ThinkingConfig(thinking_level=types.ThinkingLevel.LOW)

# Another model may answer after these; a wrong key fails the same everywhere.
# In order of how soon it makes sense to try again: when every model fails, the
# user is told the most hopeful reason.
MODEL_ERRORS = (AIUnavailable, AIRateLimited, AITimeout, AIQuotaExhausted)

BLOCKED = {"SAFETY", "PROHIBITED_CONTENT", "BLOCKLIST", "SPII", "RECITATION"}


def _quota_error(error: errors.APIError) -> AIRateLimited | AIQuotaExhausted:
    """Tell a limit per minute, which passes soon, from a used-up daily quota."""
    details = str(error.details)
    if re.search(r"per_?day", details, re.IGNORECASE):
        return AIQuotaExhausted()
    delay = re.search(r"retryDelay\W+([\d.]+)s", details)
    return AIRateLimited(retry_after=max(1, math.ceil(float(delay[1]))) if delay else 60)


class GeminiRequirementsModel:
    def __init__(self, api_key: str | None, models: tuple[str, ...], timeout_seconds: int):
        self._models = models
        self._resting_until: dict[str, float] = {}
        self._client = (
            genai.Client(
                api_key=api_key,
                http_options=types.HttpOptions(
                    api_version=API_VERSION,
                    timeout=timeout_seconds * 1000,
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

    def _queue(self) -> list[str]:
        """Models in their order, with the ones that failed recently at the end."""
        now = time.monotonic()
        return sorted(self._models, key=lambda m: self._resting_until.get(m, now) > now)

    def _generate(self, prompt: str, **config) -> tuple[str, str]:
        """Ask each model in order until one answers."""
        if self._client is None:
            raise AINotConfigured()
        failures = []
        pending = self._queue()
        for pause in (*PAUSES_SECONDS, None):
            overloaded = []
            for model in pending:
                try:
                    return self._ask(model, prompt, config), model
                except MODEL_ERRORS as error:
                    failures.append(error)
                    out_of_quota = isinstance(error, AIQuotaExhausted)
                    rest = QUOTA_COOLDOWN_SECONDS if out_of_quota else COOLDOWN_SECONDS
                    self._resting_until[model] = time.monotonic() + rest
                    # Not worth insisting on a used-up quota or a slow model.
                    if isinstance(error, AIUnavailable):
                        overloaded.append(model)
            pending = overloaded
            if not pending or pause is None:
                break
            time.sleep(pause)
        raise min(failures, key=lambda error: MODEL_ERRORS.index(type(error)))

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
                raise _quota_error(error) from None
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
        return self._text(response)

    @staticmethod
    def _text(response: types.GenerateContentResponse) -> str:
        feedback = response.prompt_feedback
        reason = response.candidates[0].finish_reason if response.candidates else None
        if (feedback and feedback.block_reason) or (reason and reason.name in BLOCKED):
            raise AIBlocked()
        if reason and reason.name == "MAX_TOKENS":
            raise AIAnswerTooLong()
        if not response.text:
            raise AIBadResponse()
        return response.text
