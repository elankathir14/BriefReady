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


def test_requirement_extractor_deduplicates_and_merges_evidence() -> None:
    items = [
        ConfirmedRequirement(
            id="req-1",
            category="Scope",
            title="E-commerce website",
            description="Online shop.",
            evidence=[Evidence(id="e1", quote="e-commerce website", note="Core.")],
        ),
        ConfirmedRequirement(
            id="req-2",
            category="Scope",
            title="  e-commerce   website! ",
            description="Duplicate.",
            evidence=[
                Evidence(id="e2", quote="e-commerce website", note="Same quote."),
                Evidence(id="e3", quote="clothing shop", note="Domain."),
            ],
        ),
    ]
    deduped, remap = normalize_confirmed_requirements(items)
    assert len(deduped) == 1
    assert remap == {"req-2": "req-1"}
    assert [ev.quote for ev in deduped[0].evidence] == [
        "e-commerce website",
        "clothing shop",
    ]


def test_ambiguity_detector_finds_vague_terms_verbatim_without_duplicates() -> None:
    source = "Create a MODERN portfolio website quickly and make it user-friendly."
    existing = [
        UnclearRequirement(
            id="u-1",
            category="Design",
            title="Modern design style",
            description="Subjective aesthetic.",
            ambiguity_reason="No visual references.",
            evidence=[Evidence(id="e1", quote="MODERN", note="Existing detection.")],
        )
    ]
    items, _ = detect_and_normalize_ambiguities(source, existing, enrich=True)
    quotes = [ev.quote for item in items for ev in item.evidence]
    assert "MODERN" in quotes
    assert "quickly" in quotes
    assert "user-friendly" in quotes
    # Ensure `modern` was not duplicated.
    assert sum(1 for q in quotes if q.lower() == "modern") == 1
    assert all(q in source for q in quotes)


def test_missing_info_detector_skips_stated_budget_and_never_adds_evidence() -> None:
    source = "Build a website for students with a budget of $5,000 and launch in 4 weeks."
    missing, _ = detect_and_normalize_missing_info(source, [], [], enrich=True)
    titles = {item.title.lower() for item in missing}
    assert "budget" not in titles
    assert "target timeline and deadline" not in titles
    assert "target users and roles" not in titles
    assert "acceptance criteria" in titles
    assert "content responsibilities" in titles
    assert all(item.evidence is None for item in missing)


def test_clarification_generator_remaps_deduplicates_groups_and_adds_gap_questions() -> None:
    unclear = [
        UnclearRequirement(
            id="u-1",
            category="Schedule",
            title="Quick timeline",
            description="Relative.",
            ambiguity_reason="No date.",
            evidence=[Evidence(id="e1", quote="quickly", note="Urgency.")],
        )
    ]
    missing = [
        MissingRequirement(
            id="m-1",
            category="Commercial",
            title="Budget",
            description="Missing.",
            impact="Cannot size scope.",
        )
    ]
    questions = [
        ClarificationQuestion(
            id="q-1",
            question="When do you need it launched?",
            rationale="Schedule.",
            priority=QuestionPriority.HIGH,
            related_requirement_ids=["u-dup"],
            related_classification=RequirementClassification.UNCLEAR,
        ),
        ClarificationQuestion(
            id="q-2",
            question="  when do you need it launched? ",
            rationale="Duplicate.",
            priority=QuestionPriority.LOW,
            related_requirement_ids=["u-1"],
            related_classification=RequirementClassification.UNCLEAR,
        ),
    ]
    out = process_clarification_questions(
        questions,
        unclear=unclear,
        missing=missing,
        id_remap={"u-dup": "u-1"},
        generate_for_uncovered_gaps=True,
    )
    assert len(out) == 2
    assert out[0].related_requirement_ids == ["u-1"]
    assert out[0].group == "Budget & Timeline"
    assert out[1].related_requirement_ids == ["m-1"]
    assert out[1].priority == QuestionPriority.HIGH


def test_deliverable_classifier_promotes_explicit_core_scope_only() -> None:
    confirmed = [
        ConfirmedRequirement(
            id="c-1",
            category="Scope",
            title="E-commerce website for clothing shop",
            description="Online clothing storefront.",
            evidence=[
                Evidence(
                    id="e1",
                    quote="Build an e-commerce website for a clothing shop.",
                    note="Explicit.",
                )
            ],
        )
    ]
    deliverables = [
        Deliverable(
            id="d-1",
            title="Clothing Shop E-commerce Website",
            description="Core site.",
            basis=DeliverableBasis.PENDING_CLARIFICATION,
        ),
        Deliverable(
            id="d-2",
            title="Payment gateway integration",
            description="Unresolved provider.",
            basis=DeliverableBasis.PENDING_CLARIFICATION,
        ),
    ]
    out = classify_and_normalize_deliverables(deliverables, confirmed, promote_explicit=True)
    by_title = {item.title: item.basis for item in out}
    assert by_title["Clothing Shop E-commerce Website"] == DeliverableBasis.CONFIRMED
    assert by_title["Payment gateway integration"] == DeliverableBasis.PENDING_CLARIFICATION
