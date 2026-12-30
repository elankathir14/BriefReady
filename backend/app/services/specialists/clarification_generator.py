"""Deterministic clarification question deduplication, grouping, and generation."""

from __future__ import annotations

from app.schemas.requirement import (
    ClarificationQuestion,
    MissingRequirement,
    QuestionPriority,
    RequirementClassification,
    UnclearRequirement,
)
from app.services.specialists.requirement_extractor import normalize_label

_PRIORITY_RANK: dict[QuestionPriority, int] = {
    QuestionPriority.HIGH: 0,
    QuestionPriority.MEDIUM: 1,
    QuestionPriority.LOW: 2,
}

_GROUP_BY_CATEGORY: dict[str, str] = {
    "commercial": "Budget & Timeline",
    "schedule": "Budget & Timeline",
    "scope": "Scope & Features",
    "pages": "Scope & Features",
    "users": "Scope & Features",
    "features": "Scope & Features",
    "design": "Design & UX",
    "ux": "Design & UX",
    "content": "Content & Ownership",
    "quality": "Quality & Acceptance",
    "architecture": "Technical & Operations",
    "integration": "Technical & Operations",
    "technical": "Technical & Operations",
    "operations": "Technical & Operations",
}

_DEFAULT_MISSING_QUESTIONS: dict[str, tuple[QuestionPriority, str, str]] = {
    "budget": (
        QuestionPriority.HIGH,
        "What is your target budget range for building and operating this project?",
        "Shapes technical architecture, build-vs-buy choices, and ongoing costs.",
    ),
    "timeline": (
        QuestionPriority.HIGH,
        "What target launch date or milestone schedule do you have in mind?",
        "Turns scheduling into an actionable plan and clarifies scope phasing.",
    ),
    "target users": (
        QuestionPriority.HIGH,
        "Who are the primary user groups or roles, and what should each role be able to do?",
        "Defines permissions, core workflows, and interface priorities.",
    ),
    "acceptance criteria": (
        QuestionPriority.MEDIUM,
        "What specific criteria must be verified before you consider the project ready for launch?",
        "Establishes objective sign-off expectations and avoids late rework.",
    ),
    "content responsibilities": (
        QuestionPriority.MEDIUM,
        "Will your team provide final copy, brand assets, and imagery, or should content creation be scoped?",
        "Clarifies ownership and prevents schedule blockers caused by missing content.",
    ),
    "deployment": (
        QuestionPriority.LOW,
        "Do you have a preferred hosting platform, domain setup, or deployment environment?",
        "Defines infrastructure requirements and handover expectations.",
    ),
    "maintenance": (
        QuestionPriority.LOW,
        "Who will handle updates, monitoring, and maintenance after launch?",
        "Clarifies ongoing operational ownership and recurring costs.",
    ),
}


def _infer_group(category: str | None) -> str:
    if not category:
        return "General Clarification"
    return _GROUP_BY_CATEGORY.get(category.strip().lower(), "Scope & Features")


def process_clarification_questions(
    questions: list[ClarificationQuestion],
    *,
    unclear: list[UnclearRequirement],
    missing: list[MissingRequirement],
    id_remap: dict[str, str],
    generate_for_uncovered_gaps: bool = True,
) -> list[ClarificationQuestion]:
    """Remap merged IDs, deduplicate, group, generate missing gap questions, and sort."""
    category_by_id: dict[str, str] = {
        **{item.id: item.category for item in unclear},
        **{item.id: item.category for item in missing},
    }

    seen_questions: set[str] = set()
    covered_req_ids: set[str] = set()
    processed: list[ClarificationQuestion] = []

    for item in questions:
        remapped_ids = list(
            dict.fromkeys(id_remap.get(req_id, req_id) for req_id in item.related_requirement_ids)
        )
        key = normalize_label(item.question)
        if key in seen_questions:
            continue
        seen_questions.add(key)
        covered_req_ids.update(remapped_ids)

        first_category = next(
            (category_by_id[req_id] for req_id in remapped_ids if req_id in category_by_id),
            None,
        )
        processed.append(
            item.model_copy(
                update={
                    "question": item.question.strip(),
                    "rationale": item.rationale.strip(),
                    "related_requirement_ids": remapped_ids,
                    "group": item.group or _infer_group(first_category),
                }
            )
        )

    if generate_for_uncovered_gaps:
        used_ids = {item.id for item in processed}
        for gap in missing:
            if gap.id in covered_req_ids:
                continue
            gap_key = normalize_label(gap.title)
            matched = next(
                (
                    cfg
                    for needle, cfg in _DEFAULT_MISSING_QUESTIONS.items()
                    if needle in gap_key
                ),
                (
                    QuestionPriority.MEDIUM,
                    f"Can you clarify your expectations regarding {gap.title.lower()}?",
                    gap.impact,
                ),
            )
            priority, question_text, rationale = matched
            q_key = normalize_label(question_text)
            if q_key in seen_questions:
                continue
            q_id = f"q-auto-{gap.id}"
            while q_id in used_ids:
                q_id = f"{q_id}-x"
            used_ids.add(q_id)
            seen_questions.add(q_key)
            processed.append(
                ClarificationQuestion(
                    id=q_id,
                    question=question_text,
                    rationale=rationale,
                    priority=priority,
                    related_requirement_ids=[gap.id],
                    related_classification=RequirementClassification.MISSING,
                    group=_infer_group(gap.category),
                )
            )

        for item in unclear:
            if item.id in covered_req_ids:
                continue
            quote = item.evidence[0].quote
            question_text = f"What concrete criteria or target do you mean by '{quote}' ({item.title.lower()})?"
            q_key = normalize_label(question_text)
            if q_key in seen_questions:
                continue
            q_id = f"q-auto-{item.id}"
            while q_id in used_ids:
                q_id = f"{q_id}-x"
            used_ids.add(q_id)
            seen_questions.add(q_key)
            processed.append(
                ClarificationQuestion(
                    id=q_id,
                    question=question_text,
                    rationale=item.ambiguity_reason,
                    priority=QuestionPriority.HIGH
                    if item.category.strip().lower() == "schedule"
                    else QuestionPriority.MEDIUM,
                    related_requirement_ids=[item.id],
                    related_classification=RequirementClassification.UNCLEAR,
                    group=_infer_group(item.category),
                )
            )

    processed.sort(key=lambda q: _PRIORITY_RANK[q.priority])
    return processed
