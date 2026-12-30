import pytest

from app.core.exceptions import InvalidProviderResponseError
from app.providers.mock_provider import MockAnalysisProvider, SAMPLE_CLIENT_REQUEST
from app.schemas.requirement import (
    ConfirmedRequirement,
    Deliverable,
    DeliverableBasis,
    Evidence,
)
from app.services.evidence_validator import (
    compute_quality_metrics,
    validate_analysis_consistency,
)


def test_evidence_offsets_must_match_verbatim_quote() -> None:
    response = MockAnalysisProvider().analyse(SAMPLE_CLIENT_REQUEST)
    quote = "Build a modern website"
    start = SAMPLE_CLIENT_REQUEST.index(quote)
    response.confirmed[0].evidence[0].start_offset = start
    response.confirmed[0].evidence[0].end_offset = start + len(quote)
    validate_analysis_consistency(SAMPLE_CLIENT_REQUEST, response)

    response.confirmed[0].evidence[0].start_offset = start + 1
    with pytest.raises(InvalidProviderResponseError):
        validate_analysis_consistency(SAMPLE_CLIENT_REQUEST, response)


def test_duplicate_requirement_id_rejected() -> None:
    response = MockAnalysisProvider().analyse(SAMPLE_CLIENT_REQUEST)
    response.unclear[0].id = response.confirmed[0].id
    with pytest.raises(InvalidProviderResponseError):
        validate_analysis_consistency(SAMPLE_CLIENT_REQUEST, response)


def test_contradictory_classification_rejected() -> None:
    response = MockAnalysisProvider().analyse(SAMPLE_CLIENT_REQUEST)
    response.confirmed.append(
        ConfirmedRequirement(
            id="req-contra",
            category="Design",
            title="Modern design style",
            description="Same concept duplicated in confirmed and unclear.",
            evidence=[
                Evidence(id="ev-contra", quote="Build a modern website", note="Quote.")
            ],
        )
    )
    with pytest.raises(InvalidProviderResponseError):
        validate_analysis_consistency(SAMPLE_CLIENT_REQUEST, response)


def test_vague_only_confirmed_quote_rejected() -> None:
    response = MockAnalysisProvider().analyse(SAMPLE_CLIENT_REQUEST)
    response.confirmed[0].evidence = [
        Evidence(id="ev-vague", quote="modern", note="Only vague adjective.")
    ]
    with pytest.raises(InvalidProviderResponseError):
        validate_analysis_consistency(SAMPLE_CLIENT_REQUEST, response)


def test_unsupported_budget_deadline_and_tech_rejected() -> None:
    for bad_desc in (
        "Website development with a $15,000 budget.",
        "Website delivered within 3 weeks.",
        "Website built with Stripe and PostgreSQL.",
    ):
        response = MockAnalysisProvider().analyse(SAMPLE_CLIENT_REQUEST)
        response.confirmed[0].description = bad_desc
        with pytest.raises(InvalidProviderResponseError):
            validate_analysis_consistency(SAMPLE_CLIENT_REQUEST, response)


def test_deliverable_with_unknown_requirement_reference_rejected() -> None:
    response = MockAnalysisProvider().analyse(SAMPLE_CLIENT_REQUEST)
    response.deliverables.append(
        Deliverable(
            id="del-bad-ref",
            title="Mystery item",
            description="References unknown requirement.",
            basis=DeliverableBasis.CONFIRMED,
            related_requirement_ids=["req-does-not-exist"],
        )
    )
    with pytest.raises(InvalidProviderResponseError):
        validate_analysis_consistency(SAMPLE_CLIENT_REQUEST, response)


def test_compute_quality_metrics_deterministic_completeness_formula() -> None:
    response = MockAnalysisProvider().analyse(SAMPLE_CLIENT_REQUEST)
    metrics = compute_quality_metrics(response)
    assert metrics.confirmed_count == 2
    assert metrics.unclear_count == 2
    assert metrics.missing_count == 4
    assert metrics.high_priority_questions_count == 3
    assert metrics.confirmed_deliverables_count == 2
    assert metrics.pending_deliverables_count == 4
    # 25 (confirmed) + 0 (budget missing) + 0 (timeline unclear/unresolved)
    # + 0 (acceptance missing) + round(20 / 3) = 7 -> 32
    assert metrics.readiness_score == 32
    assert "not AI accuracy" in metrics.readiness_note
