"""Failures the API layer knows how to explain without leaking internals.

`code` is the contract with the interface, which has its own friendly text for
each one (frontend/src/utils/errorCopy.js). `message` is the plain version.
"""


class AnalysisError(Exception):
    code = "analysis_failed"
    status = 502
    message = "The analysis could not be completed. Try again."

    def __init__(self, retry_after: int | None = None):
        super().__init__(self.message)
        self.retry_after = retry_after


class AINotConfigured(AnalysisError):
    code = "ai_not_configured"
    status = 503
    message = "The server has no valid Gemini key."


class AIRateLimited(AnalysisError):
    code = "ai_rate_limited"
    status = 429
    message = "Gemini received too many requests in the last minute. Wait and try again."


class AIQuotaExhausted(AnalysisError):
    code = "ai_quota_exhausted"
    status = 429
    message = "The Gemini quota of this demo is used up. Try again later."


class AITimeout(AnalysisError):
    code = "ai_timeout"
    status = 504
    message = "Gemini took too long to answer. Try again, or shorten the requirements."


class AIUnavailable(AnalysisError):
    code = "ai_unavailable"
    status = 503
    message = "Gemini is overloaded right now. Try again in a moment."


class AIBlocked(AnalysisError):
    code = "ai_blocked"
    status = 422
    message = "Gemini's safety filters stopped this text. Rephrase it and try again."


class AIAnswerTooLong(AnalysisError):
    code = "ai_answer_too_long"
    status = 422
    message = "The analysis did not fit in one answer. Split the requirements into parts."


class AIBadResponse(AnalysisError):
    code = "ai_bad_response"
    status = 502
    message = "Gemini did not return a usable analysis. Try again, or rephrase the requirements."


class ClientRateLimited(AnalysisError):
    code = "rate_limited"
    status = 429
    message = "You have reached the analysis limit for now."


class DailyLimitReached(AnalysisError):
    code = "daily_limit"
    status = 429
    message = "This demo has reached its daily analysis limit."


class ServerBusy(AnalysisError):
    code = "server_busy"
    status = 503
    message = "Several analyses are already running. Try again in a few seconds."


class InvalidStructuredReport(Exception):
    """The model answered, but not with the expected JSON. Triggers the fallback."""
