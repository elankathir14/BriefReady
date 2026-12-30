"""Strict evidence, consistency, and deterministic completeness validator."""

from __future__ import annotations

import re

from app.core.exceptions import InvalidProviderResponseError
from app.schemas.analysis import AnalysisQualityMetrics, AnalysisResponse
from app.schemas.requirement import (
    DeliverableBasis,
    Evidence,
    MissingRequirement,
    QuestionPriority,
)
from app.services.specialists.requirement_extractor import normalize_label

# Terms that are purely vague adjectives/adverbs and cannot alone confirm a requirement.
_VAGUE_ONLY_QUOTES = frozenset(
    {
        "modern",
        "quickly",
        "quick",
        "fast",
        "asap",
        "soon",
        "urgent",
        "simple",
        "clean",
        "nice",
        "good",
        "great",
        "best",
        "professional",
        "scalable",
        "robust",
        "flexible",
        "affordable",
        "cheap",
        "seamless",
        "intuitive",
        "user-friendly",
    }
)

# Specific technologies/vendors that must not appear in `confirmed` requirements
# unless explicitly stated in the original client request.
_SPECIFIC_TECH_TERMS = (
    "stripe",
    "paypal",
    "razorpay",
    "shopify",
    "woocommerce",
    "magento",
    "wordpress",
    "webflow",
    "react",
    "nextjs",
    "next.js",
    "angular",
    "vue",
    "django",
    "flask",
    "fastapi",
    "node.js",
    "express",
    "postgresql",
    "postgres",
    "mysql",
    "mongodb",
    "firebase",
    "supabase",
    "redis",
    "aws",
    "azure",
    "gcp",
    "docker",
    "kubernetes",
    "twilio",
    "sendgrid",
    "oauth",
    "jwt",
    "biometric",
    "graphql",
)

_CURRENCY_AMOUNT_PATTERN = re.compile(
    r"(?:[\$€£₹]\s?\d[\d,]*(?:\.\d+)?|\b\d[\d,]*(?:\.\d+)?\s*(?:usd|eur|gbp|inr|dollars?|euros?|rupees?)\b)",
    flags=re.IGNORECASE,
)

_DURATION_PATTERN = re.compile(
    r"\b\d+\s*(?:days?|weeks?|months?|years?)\b",
    flags=re.IGNORECASE,
)


def _validate_evidence_span(
    source_request: str,
    ev: Evidence,
    *,
    label: str,
) -> None:
    if ev.quote not in source_request:
        raise InvalidProviderResponseError(
            f"{label} evidence quotation was not found verbatim in source request."
        )

    if (ev.start_offset is None) != (ev.end_offset is None):
        raise InvalidProviderResponseError(
            f"{label} evidence must specify both start_offset and end_offset or neither."
        )

    if ev.start_offset is not None and ev.end_offset is not None:
        if ev.end_offset <= ev.start_offset or ev.end_offset > len(source_request):
            raise InvalidProviderResponseError(
                f"{label} evidence offsets are out of bounds for source request."
            )
        if source_request[ev.start_offset : ev.end_offset] != ev.quote:
            raise InvalidProviderResponseError(
                f"{label} evidence offsets do not match quoted text."
            )


def _check_unsupported_confirmed_claims(
    source_request: str,
    title: str,
    description: str,
) -> None:
    combined = f"{title} {description}"
    lower_source = source_request.lower()
    lower_combined = combined.lower()

    for match in _CURRENCY_AMOUNT_PATTERN.finditer(combined):
        amount = match.group(0).strip().lower()
        normalized_amount = re.sub(r"\s+", "", amount)
        normalized_source = re.sub(r"\s+", "", lower_source)
        if normalized_amount not in normalized_source:
            raise InvalidProviderResponseError(
                "Confirmed requirement introduces a budget or monetary amount absent from the client request."
            )

    for match in _DURATION_PATTERN.finditer(combined):
        duration = re.sub(r"\s+", " ", match.group(0).strip().lower())
        normalized_source = re.sub(r"\s+", " ", lower_source)
        if duration not in normalized_source:
            raise InvalidProviderResponseError(
                "Confirmed requirement introduces a timeline duration absent from the client request."
            )

    for tech in _SPECIFIC_TECH_TERMS:
        if re.search(rf"(?<![a-z0-9]){re.escape(tech)}(?![a-z0-9])", lower_combined):
            if not re.search(rf"(?<![a-z0-9]){re.escape(tech)}(?![a-z0-9])", lower_source):
                raise InvalidProviderResponseError(
                    "Confirmed requirement introduces a technical assumption absent from the client request."
                )


def _check_confirmed_quote_is_substantive(evidence_list: list[Evidence]) -> None:
    non_vague = [
        ev for ev in evidence_list if normalize_label(ev.quote) not in _VAGUE_ONLY_QUOTES
    ]
    if not non_vague:
        raise InvalidProviderResponseError(
            "Confirmed requirement cannot rely solely on a vague subjective term as evidence."
        )


def _assert_missing_has_no_evidence(item: MissingRequirement) -> None:
    if item.evidence is not None:
        raise InvalidProviderResponseError(
            "Missing requirement must not include fabricated evidence."
        )


def validate_analysis_consistency(
    source_request: str,
    response: AnalysisResponse,
) -> None:
    """Validate verbatim quotes, offsets, ID uniqueness, contradictions, and claims."""
    if response.source_request != source_request:
        raise InvalidProviderResponseError(
            "Provider response source request does not match submitted input."
        )

    all_requirement_ids: set[str] = set()
    classification_by_title: dict[str, str] = {}

    def register_req(req_id: str, title: str, classification: str) -> None:
        if req_id in all_requirement_ids:
            raise InvalidProviderResponseError(
                "Duplicate requirement identifier detected in analysis response."
            )
        all_requirement_ids.add(req_id)

        title_key = normalize_label(title)
        if title_key:
            existing = classification_by_title.get(title_key)
            if existing is not None and existing != classification:
                raise InvalidProviderResponseError(
                    "Contradictory classification detected for the same requirement."
                )
            classification_by_title[title_key] = classification

    for item in response.confirmed:
        register_req(item.id, item.title, "confirmed")
        for ev in item.evidence:
            _validate_evidence_span(source_request, ev, label="Confirmed requirement")
        _check_confirmed_quote_is_substantive(item.evidence)
        _check_unsupported_confirmed_claims(source_request, item.title, item.description)

    for item in response.unclear:
        register_req(item.id, item.title, "unclear")
        for ev in item.evidence:
            _validate_evidence_span(source_request, ev, label="Unclear requirement")

    for item in response.missing:
        register_req(item.id, item.title, "missing")
        _assert_missing_has_no_evidence(item)

    question_ids: set[str] = set()
    for question in response.clarification_questions:
        if question.id in question_ids:
            raise InvalidProviderResponseError(
                "Duplicate clarification question identifier detected."
            )
        question_ids.add(question.id)
        for req_id in question.related_requirement_ids:
            if req_id not in all_requirement_ids:
                raise InvalidProviderResponseError(
                    "Clarification question references an unknown requirement ID."
                )

    deliverable_ids: set[str] = set()
    for deliverable in response.deliverables:
        if deliverable.id in deliverable_ids:
            raise InvalidProviderResponseError(
                "Duplicate deliverable identifier detected."
            )
        deliverable_ids.add(deliverable.id)
        for req_id in deliverable.related_requirement_ids:
            if req_id not in all_requirement_ids:
                raise InvalidProviderResponseError(
                    "Deliverable references an unknown requirement ID."
                )


def compute_quality_metrics(response: AnalysisResponse) -> AnalysisQualityMetrics:
    """Compute transparent deterministic brief-completeness metrics.

    Formula (100 points max — measures brief completeness, NOT AI accuracy):
    - +25 if >= 1 confirmed requirement exists
    - +20 if no missing item covers budget
    - +20 if no missing item covers timeline/deadline/schedule
    - +15 if no missing item covers acceptance criteria
    - +20 scaled inversely by unclear items: round(20 / (1 + unclear_count))
    """
    unresolved_text = " ".join(
        normalize_label(f"{item.title} {item.category}")
        for item in (*response.missing, *response.unclear)
    )
    score = 0
    if len(response.confirmed) >= 1:
        score += 25
    if not any(k in unresolved_text for k in ("budget", "cost", "pricing", "commercial")):
        score += 20
    if not any(k in unresolved_text for k in ("timeline", "deadline", "schedule")):
        score += 20
    if "acceptance" not in unresolved_text:
        score += 15
    score += round(20 / (1 + len(response.unclear)))
    score = max(0, min(100, score))

    confirmed_deliverables = sum(
        1 for d in response.deliverables if d.basis == DeliverableBasis.CONFIRMED
    )
    pending_deliverables = len(response.deliverables) - confirmed_deliverables
    high_priority_questions = sum(
        1 for q in response.clarification_questions if q.priority == QuestionPriority.HIGH
    )

    return AnalysisQualityMetrics(
        confirmed_count=len(response.confirmed),
        unclear_count=len(response.unclear),
        missing_count=len(response.missing),
        high_priority_questions_count=high_priority_questions,
        confirmed_deliverables_count=confirmed_deliverables,
        pending_deliverables_count=pending_deliverables,
        readiness_score=score,
        readiness_note=(
            "Deterministic brief-completeness indicator (0–100): +25 confirmed scope, "
            "+20 budget defined, +20 timeline defined, +15 acceptance criteria defined, "
            "+20 scaled by 1/(1 + unclear items). Measures completeness only, not AI "
            "accuracy or probability of project success."
        ),
    )
