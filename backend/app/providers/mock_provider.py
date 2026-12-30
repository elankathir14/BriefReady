from __future__ import annotations

import re
from datetime import datetime, timezone

from app.core.exceptions import DemoSampleOnlyError
from app.schemas.analysis import AnalysisMetadata, AnalysisMode, AnalysisResponse
from app.schemas.requirement import (
    ClarificationQuestion,
    ConfirmedRequirement,
    Deliverable,
    DeliverableBasis,
    Evidence,
    MissingRequirement,
    QuestionPriority,
    RequirementClassification,
    UnclearRequirement,
)
from app.services.analysis_service import build_initial_brief

SAMPLE_CLIENT_REQUEST = "Build a modern website quickly with a contact page."
SAMPLE_ANALYSIS_ID = "sample-modern-website-001"
SAMPLE_MODEL_LABEL = "Sample mock dataset (no AI model called)"


def normalize_request_for_comparison(text: str) -> str:
    """Normalize whitespace, case, and optional trailing period for sample matching."""
    collapsed = re.sub(r"\s+", " ", text.strip())
    return collapsed.removesuffix(".").lower()


def is_sample_client_request(request_text: str) -> bool:
    return (
        normalize_request_for_comparison(request_text)
        == normalize_request_for_comparison(SAMPLE_CLIENT_REQUEST)
    )


def _extract_verbatim_span(source_request: str, canonical_phrase: str) -> str:
    """Slice the exact matching substring from source_request for verbatim evidence.

    Handles supported sample input variations (casing, repeated whitespace, and
    an optional trailing period) while guaranteeing `quote in source_request`.
    """
    has_optional_period = canonical_phrase.endswith(".")
    core_phrase = canonical_phrase.removesuffix(".")
    tokens = core_phrase.split()
    pattern = r"\s+".join(re.escape(token) for token in tokens)
    if has_optional_period:
        pattern = f"{pattern}\\.?"

    match = re.search(pattern, source_request, flags=re.IGNORECASE)
    if match is None:
        return canonical_phrase
    return match.group(0)


class MockAnalysisProvider:
    """Deterministic Phase 3 provider supporting only the approved demo request.

    Never fabricates analysis results for arbitrary client requests.
    """

    @property
    def name(self) -> str:
        return "mock"

    def analyse(self, source_request: str) -> AnalysisResponse:
        if not is_sample_client_request(source_request):
            raise DemoSampleOnlyError()

        confirmed = [
            ConfirmedRequirement(
                id="req-confirmed-website",
                category="Scope",
                title="Website development",
                description="The project requires designing and building a website.",
                evidence=[
                    Evidence(
                        id="ev-website-1",
                        quote=_extract_verbatim_span(
                            source_request, "Build a modern website"
                        ),
                        note="Directly states the core deliverable is a website.",
                    )
                ],
            ),
            ConfirmedRequirement(
                id="req-confirmed-contact-page",
                category="Pages",
                title="Contact page",
                description="The website must include a dedicated contact page.",
                evidence=[
                    Evidence(
                        id="ev-contact-1",
                        quote=_extract_verbatim_span(
                            source_request, "with a contact page."
                        ),
                        note="Explicitly requests a contact page as part of the website.",
                    )
                ],
            ),
        ]

        unclear = [
            UnclearRequirement(
                id="req-unclear-design-style",
                category="Design",
                title="Modern design style",
                description="The desired visual direction is described only as 'modern'.",
                ambiguity_reason=(
                    "'Modern' is subjective—it does not specify layout style, "
                    "typography, colour palette, brand guidelines, or reference sites."
                ),
                evidence=[
                    Evidence(
                        id="ev-modern-1",
                        quote=_extract_verbatim_span(source_request, "modern website"),
                        note="Uses an undefined aesthetic adjective without visual criteria.",
                    )
                ],
            ),
            UnclearRequirement(
                id="req-unclear-timeline",
                category="Schedule",
                title="Completion timeline described as quickly",
                description=(
                    "The client expects rapid delivery without stating a target "
                    "date or milestone window."
                ),
                ambiguity_reason=(
                    "'Quickly' could mean several days, two weeks, or a month "
                    "depending on stakeholder expectations and approval speed."
                ),
                evidence=[
                    Evidence(
                        id="ev-quickly-1",
                        quote=_extract_verbatim_span(source_request, "quickly"),
                        note="Indicates urgency but provides no measurable deadline.",
                    )
                ],
            ),
        ]

        missing = [
            MissingRequirement(
                id="req-missing-budget",
                category="Commercial",
                title="Budget",
                description=(
                    "No target budget, range, or cost ceiling was provided for "
                    "design, development, or hosting."
                ),
                impact=(
                    "Prevents sizing the solution (custom build vs. template/CMS) "
                    "and scoping ongoing maintenance."
                ),
            ),
            MissingRequirement(
                id="req-missing-page-count",
                category="Scope",
                title="Total number of pages",
                description=(
                    "Only a contact page is named; the full sitemap and total "
                    "page count are not specified."
                ),
                impact=(
                    "Creates major effort uncertainty across layout design, "
                    "responsive testing, and content assembly."
                ),
            ),
            MissingRequirement(
                id="req-missing-content-ownership",
                category="Content",
                title="Content responsibilities",
                description=(
                    "It is not stated who will supply written copy, logo/brand "
                    "assets, photographs, and legal text."
                ),
                impact=(
                    "Content delays are a common schedule blocker and may require "
                    "copywriting or stock-asset budgeting."
                ),
            ),
            MissingRequirement(
                id="req-missing-acceptance-criteria",
                category="Quality",
                title="Acceptance criteria",
                description=(
                    "No definition of 'done' is provided—such as mobile "
                    "breakpoints, contact form routing, accessibility, SEO, or "
                    "browser support."
                ),
                impact=(
                    "Increases risk of rework and misalignment during review and "
                    "launch sign-off."
                ),
            ),
        ]

        clarification_questions = [
            ClarificationQuestion(
                id="q-budget",
                priority=QuestionPriority.HIGH,
                related_classification=RequirementClassification.MISSING,
                related_requirement_ids=["req-missing-budget"],
                question=(
                    "What is your target budget range for building the website, "
                    "and does it need to cover hosting or ongoing updates?"
                ),
                rationale=(
                    "Determines technical approach, visual customisation depth, "
                    "and whether third-party tools fit within scope."
                ),
            ),
            ClarificationQuestion(
                id="q-timeline",
                priority=QuestionPriority.HIGH,
                related_classification=RequirementClassification.UNCLEAR,
                related_requirement_ids=["req-unclear-timeline"],
                question=(
                    "What exact target launch date does 'quickly' mean, and is "
                    "it tied to an external event or deadline?"
                ),
                rationale=(
                    "Replaces a subjective urgency term with an actionable "
                    "schedule and highlights whether scope phasing is needed."
                ),
            ),
            ClarificationQuestion(
                id="q-page-count",
                priority=QuestionPriority.HIGH,
                related_classification=RequirementClassification.MISSING,
                related_requirement_ids=["req-missing-page-count"],
                question=(
                    "Besides the Contact page, which pages should be included "
                    "in the initial release (for example, Home, About, Services, "
                    "Pricing, or Privacy Policy)?"
                ),
                rationale=(
                    "Defines the sitemap so design and development effort can "
                    "be estimated accurately."
                ),
            ),
            ClarificationQuestion(
                id="q-content-responsibilities",
                priority=QuestionPriority.MEDIUM,
                related_classification=RequirementClassification.MISSING,
                related_requirement_ids=["req-missing-content-ownership"],
                question=(
                    "Will your team provide final copy, brand assets, and "
                    "imagery, or should content creation be included in scope?"
                ),
                rationale=(
                    "Clarifies ownership, dependencies, and turnaround times "
                    "before development begins."
                ),
            ),
            ClarificationQuestion(
                id="q-acceptance-criteria",
                priority=QuestionPriority.MEDIUM,
                related_classification=RequirementClassification.MISSING,
                related_requirement_ids=["req-missing-acceptance-criteria"],
                question=(
                    "What must be verified before launch sign-off (e.g., mobile "
                    "responsiveness, email delivery, spam protection, "
                    "accessibility target, or analytics)?"
                ),
                rationale=(
                    "Establishes objective acceptance criteria so both teams "
                    "agree when the project is complete."
                ),
            ),
            ClarificationQuestion(
                id="q-contact-details",
                priority=QuestionPriority.MEDIUM,
                related_classification=RequirementClassification.CONFIRMED,
                related_requirement_ids=["req-confirmed-contact-page"],
                question=(
                    "Which fields and submission behavior should the contact "
                    "page support (e.g., name, email, message, destination "
                    "inbox, confirmation message)?"
                ),
                rationale=(
                    "Turns a confirmed page requirement into a concrete "
                    "functional specification."
                ),
            ),
            ClarificationQuestion(
                id="q-design-references",
                priority=QuestionPriority.LOW,
                related_classification=RequirementClassification.UNCLEAR,
                related_requirement_ids=["req-unclear-design-style"],
                question=(
                    "Could you share 2–3 example websites whose look and feel "
                    "match what you mean by 'modern'?"
                ),
                rationale=(
                    "Provides concrete visual alignment before layout and "
                    "styling decisions are made."
                ),
            ),
        ]

        deliverables = [
            Deliverable(
                id="del-website-foundation",
                title="Core website build & responsive layout",
                description=(
                    "Develop the confirmed website shell with desktop, tablet, "
                    "and mobile support."
                ),
                basis=DeliverableBasis.CONFIRMED,
                completed=False,
            ),
            Deliverable(
                id="del-contact-page",
                title="Contact page implementation",
                description=(
                    "Build the confirmed contact page layout (exact form fields "
                    "and routing pending clarification)."
                ),
                basis=DeliverableBasis.CONFIRMED,
                completed=False,
            ),
            Deliverable(
                id="del-sitemap-pages",
                title="Full sitemap & additional pages",
                description=(
                    "Blocked until total number of pages and navigation "
                    "hierarchy are confirmed."
                ),
                basis=DeliverableBasis.PENDING_CLARIFICATION,
                completed=False,
            ),
            Deliverable(
                id="del-visual-direction",
                title="Visual design system & style sign-off",
                description=(
                    "Blocked until concrete references or brand guidelines "
                    "clarify 'modern'."
                ),
                basis=DeliverableBasis.PENDING_CLARIFICATION,
                completed=False,
            ),
            Deliverable(
                id="del-content-integration",
                title="Final copy & media population",
                description=(
                    "Blocked until content ownership and asset delivery "
                    "schedule are agreed."
                ),
                basis=DeliverableBasis.PENDING_CLARIFICATION,
                completed=False,
            ),
            Deliverable(
                id="del-launch-qa",
                title="Acceptance testing & launch readiness",
                description=(
                    "Blocked until measurable acceptance criteria and target "
                    "launch date are agreed."
                ),
                basis=DeliverableBasis.PENDING_CLARIFICATION,
                completed=False,
            ),
        ]

        return AnalysisResponse(
            id=SAMPLE_ANALYSIS_ID,
            metadata=AnalysisMetadata(
                mode=AnalysisMode.MOCK,
                is_sample_data=True,
                provider_name=self.name,
                model_label=SAMPLE_MODEL_LABEL,
                analysed_at=datetime.now(timezone.utc),
            ),
            source_request=source_request,
            summary=(
                "The request establishes two confirmed scope items (website "
                "development and a contact page) while leaving design direction "
                "and schedule vague, and omitting four essential delivery details."
            ),
            confirmed=confirmed,
            unclear=unclear,
            missing=missing,
            clarification_questions=clarification_questions,
            deliverables=deliverables,
            brief=build_initial_brief(confirmed, unclear),
        )
