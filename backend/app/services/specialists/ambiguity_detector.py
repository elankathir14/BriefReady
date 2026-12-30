"""Deterministic ambiguity and vague-term detection specialist."""

from __future__ import annotations

import re

from app.schemas.requirement import Evidence, UnclearRequirement
from app.services.specialists.requirement_extractor import (
    merge_unique_evidence,
    normalize_label,
)

# High-precision subjective/vague terms mapped to (category, title, explanation).
_VAGUE_TERM_RULES: tuple[tuple[str, str, str, str], ...] = (
    (
        "quickly",
        "Schedule",
        "Completion timeline described as quickly",
        "Subjective urgency term—no target launch date or milestone schedule is defined.",
    ),
    (
        "asap",
        "Schedule",
        "Completion timeline described as ASAP",
        "Does not specify an actual deadline, hard launch date, or delivery phase.",
    ),
    (
        "soon",
        "Schedule",
        "Completion timeline described as soon",
        "Relative timing term without a measurable calendar date or duration.",
    ),
    (
        "urgent",
        "Schedule",
        "Urgent delivery expectation",
        "Signals priority without defining a target delivery date or trade-offs.",
    ),
    (
        "modern",
        "Design",
        "Modern design style",
        "'Modern' is subjective—reference sites, layout direction, typography, or brand guidelines are needed.",
    ),
    (
        "sleek",
        "Design",
        "Sleek design aesthetic",
        "Subjective visual adjective that requires concrete design examples or brand standards.",
    ),
    (
        "stylish",
        "Design",
        "Stylish visual direction",
        "Subjective styling term without measurable visual or brand criteria.",
    ),
    (
        "user-friendly",
        "UX",
        "User-friendly experience expectation",
        "Needs concrete usability criteria, target user personas, or accessibility targets.",
    ),
    (
        "intuitive",
        "UX",
        "Intuitive usability expectation",
        "Subjective UX goal lacking testable flows, personas, or acceptance criteria.",
    ),
    (
        "scalable",
        "Architecture",
        "Scalability requirement",
        "No expected concurrent users, data volume, growth target, or SLA is stated.",
    ),
    (
        "affordable",
        "Commercial",
        "Affordable pricing expectation",
        "Subjective cost term without a numeric budget range or ceiling.",
    ),
    (
        "seamless",
        "Integration",
        "Seamless experience or integration",
        "Does not define which systems integrate, sync latency, or error-handling expectations.",
    ),
    (
        "simple",
        "Scope",
        "Simple scope expectation",
        "Relative complexity label that does not define exact features or exclusions.",
    ),
    (
        "professional",
        "Design",
        "Professional quality expectation",
        "Subjective quality descriptor needing concrete reference standards or review criteria.",
    ),
)


def detect_and_normalize_ambiguities(
    source_request: str,
    existing_unclear: list[UnclearRequirement],
    *,
    enrich: bool = True,
) -> tuple[list[UnclearRequirement], dict[str, str]]:
    """Deduplicate unclear items and optionally flag missed vague terms verbatim."""
    by_key: dict[str, UnclearRequirement] = {}
    ordered_keys: list[str] = []
    id_remap: dict[str, str] = {}
    covered_quotes_lower: set[str] = set()

    for item in existing_unclear:
        key = normalize_label(item.title) or item.id
        for ev in item.evidence:
            covered_quotes_lower.add(ev.quote.lower())

        if key in by_key:
            canonical = by_key[key]
            id_remap[item.id] = canonical.id
            by_key[key] = canonical.model_copy(
                update={
                    "evidence": merge_unique_evidence(
                        canonical.evidence,
                        item.evidence,
                    )
                }
            )
            continue

        by_key[key] = item.model_copy(
            update={
                "title": item.title.strip(),
                "category": item.category.strip(),
                "description": item.description.strip(),
                "ambiguity_reason": item.ambiguity_reason.strip(),
            }
        )
        ordered_keys.append(key)

    if enrich:
        used_ids = {item.id for item in by_key.values()}
        for term, category, title, reason in _VAGUE_TERM_RULES:
            match = re.search(
                rf"(?<![a-z0-9]){re.escape(term)}(?![a-z0-9])",
                source_request,
                flags=re.IGNORECASE,
            )
            if match is None:
                continue

            quote = match.group(0)
            term_key = normalize_label(title)
            already_covered = (
                term_key in by_key
                or any(term in q for q in covered_quotes_lower)
                or any(term in normalize_label(item.title) for item in by_key.values())
            )
            if already_covered:
                continue

            slug = re.sub(r"[^a-z0-9]+", "-", term.lower()).strip("-")
            req_id = f"req-unclear-auto-{slug}"
            suffix = 1
            while req_id in used_ids:
                suffix += 1
                req_id = f"req-unclear-auto-{slug}-{suffix}"
            used_ids.add(req_id)

            by_key[term_key] = UnclearRequirement(
                id=req_id,
                category=category,
                title=title,
                description=f"The request uses the ambiguous phrase '{quote}' without measurable criteria.",
                ambiguity_reason=reason,
                evidence=[
                    Evidence(
                        id=f"ev-auto-{slug}",
                        quote=quote,
                        note=f"Detected vague term '{quote}' in the original client request.",
                    )
                ],
            )
            ordered_keys.append(term_key)
            covered_quotes_lower.add(quote.lower())

    return [by_key[key] for key in ordered_keys], id_remap
