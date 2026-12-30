import pytest
from fastapi.testclient import TestClient
from pydantic import ValidationError

from app.config import settings
from app.schemas.requirement import (
    ClarificationQuestion,
    ConfirmedRequirement,
    Evidence,
    MissingRequirement,
    QuestionPriority,
    RequirementClassification,
)

ANALYSES_URL = f"{settings.api_v1_prefix}/analyses"


@pytest.mark.parametrize(
    "payload",
    [
        {"request": ""},
        {"request": "          "},
        {"request": "short"},
        {"request": "a" * (settings.request_min_length - 1)},
        {"request": "a" * (settings.request_max_length + 1)},
        {},
        {"request": 12345},
        {"request": None},
        {"request": ["Build a website"]},
        {"request": "Build a modern website quickly with a contact page.", "extra": True},
    ],
)
def test_invalid_analysis_requests_return_422(
    client: TestClient,
    payload: dict[str, object],
) -> None:
    response = client.post(ANALYSES_URL, json=payload)
    assert response.status_code == 422
    body = response.json()
    assert body["error"]["code"] == "VALIDATION_ERROR"
    assert isinstance(body["error"].get("details"), list)


def test_confirmed_requirement_requires_evidence() -> None:
    with pytest.raises(ValidationError):
        ConfirmedRequirement(
            id="req-1",
            category="Scope",
            title="Website",
            description="Build a site.",
            evidence=[],
        )


def test_evidence_rejects_blank_quote() -> None:
    with pytest.raises(ValidationError):
        Evidence(id="ev-1", quote="   ", note="Blank quote.")


def test_missing_requirement_prohibits_evidence() -> None:
    with pytest.raises(ValidationError):
        MissingRequirement(
            id="req-m1",
            category="Commercial",
            title="Budget",
            description="No budget stated.",
            impact="Cannot size scope.",
            evidence=[{"id": "ev-x", "quote": "fake", "note": "fake"}],  # type: ignore[arg-type]
        )

    with pytest.raises(ValidationError):
        MissingRequirement(
            id="req-m2",
            category="Commercial",
            title="Budget",
            description="No budget stated.",
            impact="Cannot size scope.",
            evidence=[],  # type: ignore[arg-type]
        )


def test_invalid_classification_rejected() -> None:
    with pytest.raises(ValidationError):
        ClarificationQuestion(
            id="q-1",
            question="What is the budget?",
            rationale="Scope sizing.",
            priority=QuestionPriority.HIGH,
            related_requirement_ids=["req-m1"],
            related_classification="assumed",  # type: ignore[arg-type]
        )


def test_invalid_question_priority_rejected() -> None:
    with pytest.raises(ValidationError):
        ClarificationQuestion(
            id="q-1",
            question="What is the budget?",
            rationale="Scope sizing.",
            priority="urgent",  # type: ignore[arg-type]
            related_requirement_ids=["req-m1"],
            related_classification=RequirementClassification.MISSING,
        )
