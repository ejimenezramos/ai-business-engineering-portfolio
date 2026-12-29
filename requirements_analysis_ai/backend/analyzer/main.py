"""Application factory. Run with: uvicorn analyzer.main:app"""

import logging
from pathlib import Path

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles

from .ai.gemini_client import GeminiRequirementsModel
from .api.limits import UsageLimiter
from .api.routes import RequirementsTooLong, router
from .config import Settings
from .domain.analysis_service import AnalysisService, RequirementsModel
from .domain.errors import AnalysisError
from .translation.language import foreign_language
from .translation.providers import DeepL, MyMemory
from .translation.translator import Translator

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

MAX_BODY_BYTES = 256 * 1024
DOCS_URL = "/api/docs"

SECURITY_HEADERS = {
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "X-Frame-Options": "DENY",
}
CSP = (
    "default-src 'self'; img-src 'self' data:; font-src 'self' data:; "
    "style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'"
)


def error_response(status: int, code: str, message: str, retry_after: int | None = None):
    return JSONResponse(
        {"error": {"code": code, "message": message, "retry_after_seconds": retry_after}},
        status_code=status,
        headers={"Retry-After": str(retry_after)} if retry_after else None,
    )


def build_translator(settings: Settings) -> Translator:
    deepl = [DeepL(settings.deepl_api_key)] if settings.deepl_api_key else []
    return Translator([*deepl, MyMemory(settings.mymemory_email)])


def create_app(
    settings: Settings | None = None,
    model: RequirementsModel | None = None,
    translator: Translator | None = None,
) -> FastAPI:
    settings = settings or Settings.from_env()
    app = FastAPI(
        title="AI Requirements Analyzer API", version="2.1.0", docs_url=DOCS_URL, redoc_url=None
    )
    app.state.settings = settings
    app.state.limiter = UsageLimiter(settings)
    app.state.service = AnalysisService(
        model
        or GeminiRequirementsModel(
            settings.gemini_api_key,
            (settings.gemini_model, *settings.gemini_backup_models),
            settings.gemini_timeout_seconds,
        ),
        translate=(translator or build_translator(settings)).translate,
        is_english=lambda text: foreign_language(text) is None,
    )

    @app.exception_handler(AnalysisError)
    async def on_analysis_error(_: Request, error: AnalysisError):
        return error_response(error.status, error.code, error.message, error.retry_after)

    @app.exception_handler(RequirementsTooLong)
    async def on_too_long(_: Request, error: RequirementsTooLong):
        return error_response(
            422, "requirements_too_long", f"Keep the requirements under {error.limit} characters."
        )

    @app.exception_handler(RequestValidationError)
    async def on_invalid(_: Request, __: RequestValidationError):
        return error_response(
            422, "invalid_requirements", "Describe the requirements in at least one sentence."
        )

    @app.exception_handler(Exception)
    async def on_unexpected(_: Request, error: Exception):
        logger.error("Unhandled %s", type(error).__name__)
        return error_response(500, "internal_error", "Something failed on the server. Try again.")

    @app.middleware("http")
    async def guard(request: Request, call_next):
        if request.method == "POST":
            length = request.headers.get("content-length", "")
            if not length.isdigit():
                return error_response(411, "length_required", "Content-Length is required.")
            if int(length) > MAX_BODY_BYTES:
                return error_response(413, "payload_too_large", "The request is too large.")
        response = await call_next(request)
        response.headers.update(SECURITY_HEADERS)
        if request.url.path != DOCS_URL:  # Swagger UI loads its assets from a CDN
            response.headers["Content-Security-Policy"] = CSP
        return response

    if settings.allowed_origins:
        app.add_middleware(
            CORSMiddleware,
            allow_origins=list(settings.allowed_origins),
            allow_methods=["GET", "POST"],
            allow_headers=["Content-Type"],
            expose_headers=["Retry-After"],
        )

    app.include_router(router)
    if settings.static_dir and Path(settings.static_dir).is_dir():
        app.mount("/", StaticFiles(directory=settings.static_dir, html=True), name="frontend")
    return app


app = create_app()
