from fastapi import APIRouter, Depends, status

from app.dependencies import get_analysis_orchestrator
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
        "**Phase 3 limitation:** Uses the deterministic `MockAnalysisProvider`, "
        "which supports only the demonstration request (`Build a modern website "
        "quickly with a contact page.`). Unsupported requests return HTTP 422 "
        "with error code `DEMO_SAMPLE_ONLY`."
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
        502: {
            "model": ErrorResponse,
            "description": "Analysis provider returned a malformed or inconsistent payload.",
        },
        500: {
            "model": ErrorResponse,
            "description": "Unexpected internal server error.",
        },
    },
)
def create_analysis(
    payload: AnalysisRequest,
    orchestrator: AnalysisOrchestrator = Depends(get_analysis_orchestrator),
) -> AnalysisResponse:
    return orchestrator.analyse(payload)
