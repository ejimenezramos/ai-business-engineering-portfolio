"""Failures the API layer knows how to explain without leaking internals."""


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
    message = "The AI service is not configured on the server."


class AIRateLimited(AnalysisError):
    code = "ai_rate_limited"
    status = 429
    message = "Gemini has reached its usage limit. Wait a moment and try again."


class AITimeout(AnalysisError):
    code = "ai_timeout"
    status = 504
    message = "Gemini took too long to answer. Try again, or shorten the requirements."


class AIUnavailable(AnalysisError):
    code = "ai_unavailable"
    status = 502
    message = "Gemini is not available right now. Try again in a moment."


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
