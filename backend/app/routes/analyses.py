from fastapi import APIRouter, Depends, status

from app.core.rate_limiter import ConcurrencyGuard
from app.dependencies import (
    enforce_analysis_rate_limit,
    get_analysis_orchestrator,
    get_concurrency_guard,
)
from app.schemas.analysis import AnalysisRequest, AnalysisResponse
from app.schemas.errors import ErrorResponse
from app.services.analysis_orchestrator import AnalysisOrchestrator

router = APIRouter(tags=["analyses"])


@router.post(
    "/analyses",
    response_model=AnalysisResponse,
    status_code=status.HTTP_200_OK,
    summary="Analyse a client request",
    description=(
        "Validates a raw client request and returns a structured requirement "
        "breakdown, verbatim evidence quotes, clarification questions, draft "
        "deliverables, and an editable project brief.\n\n"
        "Provider behavior is controlled by `ANALYSIS_PROVIDER`:\n"
        "- `mock` (default): deterministic demonstration request only; "
        "unsupported inputs return HTTP 422 `DEMO_SAMPLE_ONLY`.\n"
        "- `gemini`: live single-call structured analysis using Google Gemini "
        "and `GEMINI_MODEL`."
    ),
    responses={
        413: {
            "model": ErrorResponse,
            "description": "Request payload exceeded the configured body size limit.",
        },
        422: {
            "model": ErrorResponse,
            "description": "Validation failure or unsupported request in mock mode (`DEMO_SAMPLE_ONLY`).",
        },
        429: {
            "model": ErrorResponse,
            "description": "Upstream AI provider rate limit exceeded.",
        },
        502: {
            "model": ErrorResponse,
            "description": "Analysis provider returned a malformed or inconsistent payload.",
        },
        503: {
            "model": ErrorResponse,
            "description": "Configured analysis provider is unavailable or missing configuration.",
        },
        504: {
            "model": ErrorResponse,
            "description": "Upstream AI provider request timed out.",
        },
        500: {
            "model": ErrorResponse,
            "description": "Unexpected internal server error.",
        },
    },
)
def create_analysis(
    payload: AnalysisRequest,
    _rate_limit: None = Depends(enforce_analysis_rate_limit),
    guard: ConcurrencyGuard = Depends(get_concurrency_guard),
    orchestrator: AnalysisOrchestrator = Depends(get_analysis_orchestrator),
) -> AnalysisResponse:
    with guard.slot():
        return orchestrator.analyse(payload)
