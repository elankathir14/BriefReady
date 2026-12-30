from __future__ import annotations

from pydantic import ValidationError

from app.core.exceptions import InvalidProviderResponseError
from app.providers.base import AnalysisProvider
from app.schemas.analysis import AnalysisRequest, AnalysisResponse
from app.services.analysis_service import (
    build_initial_brief,
    compute_quality_metrics,
    validate_analysis_consistency,
)
from app.services.specialists.ambiguity_detector import detect_and_normalize_ambiguities
from app.services.specialists.clarification_generator import (
    process_clarification_questions,
)
from app.services.specialists.deliverable_classifier import (
    classify_and_normalize_deliverables,
)
from app.services.specialists.missing_info_detector import (
    detect_and_normalize_missing_info,
)
from app.services.specialists.requirement_extractor import (
    normalize_confirmed_requirements,
)


class AnalysisOrchestrator:
    """Coordinates provider invocation, specialist post-processing, and validation.

    Uses a single primary AI call inside the injected AnalysisProvider, then runs
    four deterministic specialist services plus deliverable classification and
    strict evidence/consistency validation.
    """

    def __init__(self, provider: AnalysisProvider) -> None:
        self._provider = provider

    def analyse(self, payload: AnalysisRequest) -> AnalysisResponse:
        raw_result = self._provider.analyse(payload.request)

        try:
            validated = AnalysisResponse.model_validate(raw_result)
        except ValidationError as exc:
            raise InvalidProviderResponseError() from exc

        # Validate raw provider output BEFORE enrichment so fabricated quotes or
        # dangling provider references are rejected rather than silently repaired.
        validate_analysis_consistency(payload.request, validated)

        enrich_gaps = not validated.metadata.is_sample_data

        confirmed, confirmed_remap = normalize_confirmed_requirements(validated.confirmed)
        unclear, unclear_remap = detect_and_normalize_ambiguities(
            payload.request,
            validated.unclear,
            enrich=enrich_gaps,
        )
        missing, missing_remap = detect_and_normalize_missing_info(
            payload.request,
            validated.missing,
            unclear,
            enrich=enrich_gaps,
        )

        id_remap = {**confirmed_remap, **unclear_remap, **missing_remap}

        questions = process_clarification_questions(
            validated.clarification_questions,
            unclear=unclear,
            missing=missing,
            id_remap=id_remap,
            generate_for_uncovered_gaps=enrich_gaps,
        )
        deliverables = classify_and_normalize_deliverables(
            validated.deliverables,
            confirmed,
            promote_explicit=enrich_gaps,
        )

        brief = (
            validated.brief
            if validated.metadata.is_sample_data
            else build_initial_brief(confirmed, unclear)
        )

        enriched = validated.model_copy(
            update={
                "confirmed": confirmed,
                "unclear": unclear,
                "missing": missing,
                "clarification_questions": questions,
                "deliverables": deliverables,
                "brief": brief,
            }
        )

        # Re-validate consistency after deterministic specialist processing.
        validate_analysis_consistency(payload.request, enriched)
        return enriched.model_copy(
            update={"quality_metrics": compute_quality_metrics(enriched)}
        )
