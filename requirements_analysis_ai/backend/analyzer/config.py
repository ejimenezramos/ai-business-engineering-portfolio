"""Runtime settings, read from environment variables only."""

import os
from dataclasses import dataclass, field


def _int(name: str, default: int) -> int:
    value = int(os.getenv(name) or default)
    if value < 1:
        raise ValueError(f"{name} must be a positive integer")
    return value


def _csv(name: str, default: tuple[str, ...] = ()) -> tuple[str, ...]:
    value = os.getenv(name)
    if value is None:
        return default
    return tuple(v.strip() for v in value.split(",") if v.strip())


@dataclass(frozen=True)
class Settings:
    # repr=False keeps the key out of logs and tracebacks.
    gemini_api_key: str | None = field(default=None, repr=False)
    gemini_model: str = "gemini-flash-latest"
    # Tried in order when the main model is overloaded, too slow or withdrawn.
    # Google's capacity is per model. The light ones answer in seconds, so they go first.
    gemini_backup_models: tuple[str, ...] = (
        "gemini-3.5-flash-lite",
        "gemini-3.1-flash-lite",
        "gemini-3.6-flash",
        "gemini-3.5-flash",
    )
    gemini_timeout_seconds: int = 30
    # Translation into English. MyMemory works without any of these.
    deepl_api_key: str | None = field(default=None, repr=False)
    mymemory_email: str | None = field(default=None, repr=False)
    max_requirements_chars: int = 8000
    rate_limit_requests: int = 5
    rate_limit_window_seconds: int = 600
    daily_analysis_limit: int = 100
    max_concurrent_analyses: int = 4
    trusted_ip_header: str | None = None
    allowed_origins: tuple[str, ...] = ()
    static_dir: str | None = None

    @classmethod
    def from_env(cls) -> "Settings":
        return cls(
            gemini_api_key=os.getenv("GEMINI_API_KEY") or None,
            gemini_model=os.getenv("GEMINI_MODEL") or cls.gemini_model,
            gemini_backup_models=_csv("GEMINI_BACKUP_MODELS", cls.gemini_backup_models),
            gemini_timeout_seconds=_int("GEMINI_TIMEOUT_SECONDS", cls.gemini_timeout_seconds),
            deepl_api_key=os.getenv("DEEPL_API_KEY") or None,
            mymemory_email=os.getenv("MYMEMORY_EMAIL") or None,
            max_requirements_chars=_int("MAX_REQUIREMENTS_CHARS", cls.max_requirements_chars),
            rate_limit_requests=_int("RATE_LIMIT_REQUESTS", cls.rate_limit_requests),
            rate_limit_window_seconds=_int(
                "RATE_LIMIT_WINDOW_SECONDS", cls.rate_limit_window_seconds
            ),
            daily_analysis_limit=_int("DAILY_ANALYSIS_LIMIT", cls.daily_analysis_limit),
            max_concurrent_analyses=_int("MAX_CONCURRENT_ANALYSES", cls.max_concurrent_analyses),
            trusted_ip_header=os.getenv("TRUSTED_IP_HEADER") or None,
            allowed_origins=_csv("ALLOWED_ORIGINS"),
            static_dir=os.getenv("STATIC_DIR") or None,
        )
