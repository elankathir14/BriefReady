from datetime import datetime
from enum import Enum

from pydantic import ConfigDict, Field, field_validator

from app.config import settings
from app.schemas.brief import ProjectBrief
from app.schemas.common import CamelModel
from app.schemas.requirement import (
    ClarificationQuestion,
    ConfirmedRequirement,
    Deliverable,
    MissingRequirement,
    UnclearRequirement,
)


class AnalysisMode(str, Enum):
    MOCK = "mock"
    LIVE = "live"


class AnalysisMetadata(CamelModel):
    mode: AnalysisMode
    is_sample_data: bool
    provider_name: str
    model_label: str
    analysed_at: datetime


class AnalysisRequest(CamelModel):
    model_config = ConfigDict(
        extra="forbid",
        populate_by_name=True,
        json_schema_extra={
            "examples": [
                {"request": "Build a modern website quickly with a contact page."}
            ]
        },
    )

    request: str = Field(
        description=(
            "Raw client request message. Original wording and whitespace are "
            "preserved for verbatim evidence mapping."
        )
    )

    @field_validator("request")
    @classmethod
    def validate_request_text(cls, value: str) -> str:
        trimmed = value.strip()
        if not trimmed:
            raise ValueError("Client request cannot be empty or whitespace only.")
        if len(trimmed) < settings.request_min_length:
            raise ValueError(
                f"Client request must be at least {settings.request_min_length} characters long."
            )
        if len(value) > settings.request_max_length:
            raise ValueError(
                f"Client request must not exceed {settings.request_max_length} characters."
            )
        # Preserve original request text untouched for verbatim evidence quotes.
        return value


class AnalysisQualityMetrics(CamelModel):
    """Deterministic brief-completeness indicators (not AI accuracy or confidence)."""

    confirmed_count: int = Field(ge=0)
    unclear_count: int = Field(ge=0)
    missing_count: int = Field(ge=0)
    high_priority_questions_count: int = Field(ge=0)
    confirmed_deliverables_count: int = Field(ge=0)
    pending_deliverables_count: int = Field(ge=0)
    readiness_score: int = Field(ge=0, le=100)
    readiness_note: str


class AnalysisResponse(CamelModel):
    model_config = ConfigDict(
        alias_generator=CamelModel.model_config["alias_generator"],
        populate_by_name=True,
        serialize_by_alias=True,
        json_schema_extra={
            "examples": [
                {
                    "id": "sample-modern-website-001",
                    "metadata": {
                        "mode": "mock",
                        "isSampleData": True,
                        "providerName": "mock",
                        "modelLabel": "Sample mock dataset (no AI model called)",
                        "analysedAt": "2026-12-30T14:00:00Z",
                    },
                    "sourceRequest": "Build a modern website quickly with a contact page.",
                    "summary": (
                        "Two confirmed requirements, two unclear items, and four "
                        "missing project details."
                    ),
                    "confirmed": [
                        {
                            "id": "req-confirmed-website",
                            "classification": "confirmed",
                            "category": "Scope",
                            "title": "Website development",
                            "description": "The project requires designing and building a website.",
                            "evidence": [
                                {
                                    "id": "ev-website-1",
                                    "quote": "Build a modern website",
                                    "note": "Directly states the core deliverable is a website.",
                                }
                            ],
                        }
                    ],
                    "unclear": [],
                    "missing": [],
                    "clarificationQuestions": [],
                    "deliverables": [],
                    "brief": {
                        "title": "Website development & Contact page (Draft)",
                        "summary": "Draft brief from confirmed requirements only.",
                        "confirmedScope": ["Website development"],
                        "itemsNeedingClarification": [],
                        "budget": "TBD — awaiting client clarification",
                        "timeline": "TBD — awaiting client clarification",
                        "pageCount": "TBD — awaiting client clarification",
                        "contentResponsibilities": "TBD — awaiting client clarification",
                        "acceptanceCriteria": "TBD — awaiting client clarification",
                        "additionalNotes": "",
                    },
                }
            ]
        },
    )

    id: str
    metadata: AnalysisMetadata
    source_request: str
    summary: str
    confirmed: list[ConfirmedRequirement]
    unclear: list[UnclearRequirement]
    missing: list[MissingRequirement]
    clarification_questions: list[ClarificationQuestion]
    deliverables: list[Deliverable]
    brief: ProjectBrief
    quality_metrics: AnalysisQualityMetrics | None = None
