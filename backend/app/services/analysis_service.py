"""Domain helpers for analysis validation and draft brief assembly."""

from __future__ import annotations

from app.core.exceptions import InvalidProviderResponseError
from app.schemas.analysis import AnalysisResponse
from app.schemas.brief import ProjectBrief
from app.schemas.requirement import (
    ConfirmedRequirement,
    MissingRequirement,
    UnclearRequirement,
)

TBD_LABEL = "TBD — awaiting client clarification"


def build_initial_brief(
    confirmed: list[ConfirmedRequirement],
    unclear: list[UnclearRequirement],
) -> ProjectBrief:
    """Build an initial editable ProjectBrief strictly separating confirmed scope."""
    confirmed_titles = [item.title.strip() for item in confirmed if item.title.strip()]
    derived_title = (
        f"{' & '.join(confirmed_titles[:2])} (Draft)"
        if confirmed_titles
        else "Untitled Project Brief (Draft)"
    )

    return ProjectBrief(
        title=derived_title,
        summary=(
            "Draft brief generated from the explicitly confirmed requirements in "
            "the client request. Unclear and missing details are kept separate "
            "and marked TBD until confirmed."
        ),
        confirmed_scope=[item.title for item in confirmed],
        items_needing_clarification=[
            f"{item.title} — {item.ambiguity_reason}" for item in unclear
        ],
        budget=TBD_LABEL,
        timeline=TBD_LABEL,
        page_count=TBD_LABEL,
        content_responsibilities=TBD_LABEL,
        acceptance_criteria=TBD_LABEL,
        additional_notes="",
    )


def validate_analysis_consistency(
    source_request: str,
    response: AnalysisResponse,
) -> None:
    """Verify verbatim evidence integrity and requirement cross-references."""
    if response.source_request != source_request:
        raise InvalidProviderResponseError(
            "Provider response source request does not match submitted input."
        )

    all_requirement_ids: set[str] = set()

    for item in response.confirmed:
        all_requirement_ids.add(item.id)
        for ev in item.evidence:
            if ev.quote not in source_request:
                raise InvalidProviderResponseError(
                    "Confirmed requirement evidence quotation was not found verbatim in source request."
                )

    for item in response.unclear:
        all_requirement_ids.add(item.id)
        for ev in item.evidence:
            if ev.quote not in source_request:
                raise InvalidProviderResponseError(
                    "Unclear requirement evidence quotation was not found verbatim in source request."
                )

    for item in response.missing:
        all_requirement_ids.add(item.id)
        _assert_missing_has_no_evidence(item)

    for question in response.clarification_questions:
        for req_id in question.related_requirement_ids:
            if req_id not in all_requirement_ids:
                raise InvalidProviderResponseError(
                    "Clarification question references an unknown requirement ID."
                )


def _assert_missing_has_no_evidence(item: MissingRequirement) -> None:
    if item.evidence is not None:
        raise InvalidProviderResponseError(
            "Missing requirement must not include fabricated evidence."
        )
