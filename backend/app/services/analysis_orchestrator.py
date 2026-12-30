from __future__ import annotations

from pydantic import ValidationError

from app.core.exceptions import InvalidProviderResponseError
from app.providers.base import AnalysisProvider
from app.schemas.analysis import AnalysisRequest, AnalysisResponse
from app.services.analysis_service import validate_analysis_consistency


class AnalysisOrchestrator:
    """Coordinates request analysis using an injected AnalysisProvider.

    Phase 3 scope: invoke provider, validate structured contract and evidence
    consistency, and return AnalysisResponse. Phase 4 specialist stages
    (requirement extraction, ambiguity/missing detection, clarification
    generation, and brief synthesis) can plug behind this boundary without
    changing route handlers.
    """

    def __init__(self, provider: AnalysisProvider) -> None:
        self._provider = provider

    def analyse(self, payload: AnalysisRequest) -> AnalysisResponse:
        raw_result = self._provider.analyse(payload.request)

        try:
            validated = AnalysisResponse.model_validate(raw_result)
        except ValidationError as exc:
            raise InvalidProviderResponseError() from exc

        validate_analysis_consistency(payload.request, validated)
        return validated
