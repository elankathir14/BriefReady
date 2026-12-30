from enum import Enum
from typing import Annotated, Literal

from pydantic import ConfigDict, Field, field_validator

from app.schemas.common import CamelModel


class RequirementClassification(str, Enum):
    CONFIRMED = "confirmed"
    UNCLEAR = "unclear"
    MISSING = "missing"


class QuestionPriority(str, Enum):
    HIGH = "high"
    MEDIUM = "medium"
    LOW = "low"


class DeliverableBasis(str, Enum):
    CONFIRMED = "confirmed"
    PENDING_CLARIFICATION = "pending_clarification"


class Evidence(CamelModel):
    id: str = Field(min_length=1)
    quote: str = Field(min_length=1)
    note: str = Field(min_length=1)
    start_offset: int | None = Field(default=None, ge=0)
    end_offset: int | None = Field(default=None, ge=0)

    @field_validator("quote", "note", "id")
    @classmethod
    def require_non_blank(cls, value: str) -> str:
        if not value.strip():
            raise ValueError("Evidence fields cannot be blank.")
        return value


class _BaseRequirement(CamelModel):
    model_config = ConfigDict(
        alias_generator=CamelModel.model_config["alias_generator"],
        from_attributes=False,
        extra="forbid",
        populate_by_name=True,
        serialize_by_alias=True,
        str_strip_whitespace=False,
    )

    id: str = Field(min_length=1)
    title: str = Field(min_length=1)
    description: str = Field(min_length=1)
    category: str = Field(min_length=1)


class ConfirmedRequirement(_BaseRequirement):
    classification: Literal[RequirementClassification.CONFIRMED] = (
        RequirementClassification.CONFIRMED
    )
    evidence: list[Evidence] = Field(min_length=1)


class UnclearRequirement(_BaseRequirement):
    classification: Literal[RequirementClassification.UNCLEAR] = (
        RequirementClassification.UNCLEAR
    )
    evidence: list[Evidence] = Field(min_length=1)
    ambiguity_reason: str = Field(min_length=1)


class MissingRequirement(_BaseRequirement):
    classification: Literal[RequirementClassification.MISSING] = (
        RequirementClassification.MISSING
    )
    evidence: None = Field(default=None, exclude=True)
    impact: str = Field(min_length=1)

    @field_validator("evidence", mode="before")
    @classmethod
    def forbid_evidence(cls, value: object) -> None:
        if value is not None:
            raise ValueError("Missing requirements must not contain evidence.")
        return None


Requirement = Annotated[
    ConfirmedRequirement | UnclearRequirement | MissingRequirement,
    Field(discriminator="classification"),
]


class ClarificationQuestion(CamelModel):
    id: str = Field(min_length=1)
    question: str = Field(min_length=1)
    rationale: str = Field(min_length=1)
    priority: QuestionPriority
    related_requirement_ids: list[str] = Field(min_length=1)
    related_classification: RequirementClassification
    group: str | None = None


class Deliverable(CamelModel):
    id: str = Field(min_length=1)
    title: str = Field(min_length=1)
    description: str = Field(min_length=1)
    basis: DeliverableBasis
    completed: bool = False
    related_requirement_ids: list[str] = Field(default_factory=list)
