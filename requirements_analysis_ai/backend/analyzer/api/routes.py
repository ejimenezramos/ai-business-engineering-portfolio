"""REST endpoints. Handlers are sync: FastAPI runs them in a worker thread."""

from datetime import UTC, datetime

from fastapi import APIRouter, Request
from pydantic import BaseModel, Field, field_validator

from ..domain.analysis_service import Analysis
from .limits import client_id

router = APIRouter(prefix="/api/v1")

MIN_CHARS = 10


class AnalysisRequest(BaseModel):
    # Hard ceiling; the configurable limit is applied in the handler.
    requirements: str = Field(max_length=50_000)

    @field_validator("requirements")
    @classmethod
    def _meaningful(cls, value: str) -> str:
        value = value.replace("\x00", "").strip()
        if len(value) < MIN_CHARS or not any(c.isalpha() for c in value):
            raise ValueError("Describe the requirements in at least one sentence.")
        return value


class AnalysisResponse(Analysis):
    generated_at: datetime


class RequirementsTooLong(Exception):
    def __init__(self, limit: int):
        self.limit = limit


@router.get("/health")
def health(request: Request) -> dict:
    return {"status": "ok", "ai_configured": bool(request.app.state.settings.gemini_api_key)}


@router.post("/analyses")
def create_analysis(body: AnalysisRequest, request: Request) -> AnalysisResponse:
    state = request.app.state
    if len(body.requirements) > state.settings.max_requirements_chars:
        raise RequirementsTooLong(state.settings.max_requirements_chars)
    with state.limiter.analysis_slot(client_id(request, state.settings.trusted_ip_header)):
        analysis = state.service.analyze(body.requirements)
    return AnalysisResponse(
        report=analysis.report,
        plan=analysis.plan,
        model=analysis.model,
        translation=analysis.translation,
        generated_at=datetime.now(UTC),
    )
