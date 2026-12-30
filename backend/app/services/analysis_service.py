"""Domain helpers for analysis validation and draft brief assembly."""

from __future__ import annotations

from app.schemas.brief import ProjectBrief
from app.schemas.requirement import ConfirmedRequirement, UnclearRequirement
from app.services.evidence_validator import (
    compute_quality_metrics,
    validate_analysis_consistency,
)

TBD_LABEL = "TBD — awaiting client clarification"

__all__ = [
    "TBD_LABEL",
    "build_initial_brief",
    "compute_quality_metrics",
    "validate_analysis_consistency",
]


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
