"""Deterministic missing-information gap detection specialist."""

from __future__ import annotations

import re
from dataclasses import dataclass

from app.schemas.requirement import MissingRequirement, UnclearRequirement
from app.services.specialists.requirement_extractor import normalize_label


@dataclass(frozen=True)
class _GapRule:
    slug: str
    category: str
    title: str
    description: str
    impact: str
    source_present_patterns: tuple[str, ...]
    existing_keywords: tuple[str, ...]
    relevance_patterns: tuple[str, ...] = ()


_STANDARD_GAP_RULES: tuple[_GapRule, ...] = (
    _GapRule(
        slug="budget",
        category="Commercial",
        title="Budget",
        description="No target budget, range, or cost ceiling was provided.",
        impact="Prevents selecting the right technical approach and scoping ongoing costs.",
        source_present_patterns=(
            r"\bbudget\b",
            r"[\$€£₹]\s?\d",
            r"\b\d[\d,]*\s*(usd|eur|gbp|inr|dollars?)\b",
        ),
        existing_keywords=("budget", "cost", "pricing", "commercial"),
    ),
    _GapRule(
        slug="timeline",
        category="Schedule",
        title="Target timeline and deadline",
        description="No concrete launch date, duration, or milestone schedule was stated.",
        impact="Prevents realistic scheduling, resourcing, and scope phasing.",
        source_present_patterns=(
            r"\bdeadline\b",
            r"\blaunch\s+(by|on|date)\b",
            r"\bwithin\s+\d+\s+(day|week|month)",
            r"\bin\s+\d+\s+(day|week|month)",
            r"\bby\s+(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|q[1-4]|20\d\d)\b",
        ),
        existing_keywords=("timeline", "deadline", "schedule", "launch date", "milestone"),
    ),
    _GapRule(
        slug="target-users",
        category="Users",
        title="Target users and roles",
        description="Primary user groups, roles, or access permissions are not specified.",
        impact="Creates uncertainty around navigation, permissions, and core user journeys.",
        source_present_patterns=(
            r"\bfor\s+(students?|teachers?|faculty|admins?|customers?|shoppers?|staff|employees?|patients?|doctors?)\b",
            r"\broles?\b",
            r"\bpersonas?\b",
            r"\btarget\s+users?\b",
            r"\baudience\b",
        ),
        existing_keywords=("user", "role", "persona", "audience"),
    ),
    _GapRule(
        slug="acceptance-criteria",
        category="Quality",
        title="Acceptance criteria",
        description="No measurable definition of completion or sign-off criteria was given.",
        impact="Increases the risk of rework and misalignment during review and launch.",
        source_present_patterns=(
            r"\bacceptance\s+criteria\b",
            r"\bdefinition\s+of\s+done\b",
            r"\bsign[- ]?off\b",
            r"\bwcag\b",
        ),
        existing_keywords=("acceptance", "definition of done", "sign-off", "qa", "launch criteria"),
    ),
    _GapRule(
        slug="content-responsibilities",
        category="Content",
        title="Content responsibilities",
        description="It is unclear who will supply final copy, branding assets, and imagery.",
        impact="Missing content frequently delays development and launch.",
        source_present_patterns=(
            r"\b(we|i|client)\s+(will\s+)?(provide|supply)\s+(?:(?:all|the|our|final)\s+)?(content|copy|images|photos|assets|logo)\b",
            r"\bcopywriting\b",
            r"\bbrand\s+guidelines\b",
        ),
        existing_keywords=("content", "copy", "asset", "branding", "imagery"),
        relevance_patterns=(
            r"\bwebsite\b",
            r"\bportfolio\b",
            r"\be-?commerce\b",
            r"\bstore\b",
            r"\bshop\b",
            r"\blanding\s+page\b",
            r"\bblog\b",
        ),
    ),
    _GapRule(
        slug="deployment",
        category="Operations",
        title="Deployment and hosting requirements",
        description="Target hosting platform, domain, or deployment environment is unspecified.",
        impact="Affects infrastructure cost, setup effort, and security configuration.",
        source_present_patterns=(
            r"\b(host|hosting|deploy|deployment|vercel|render|aws|gcp|azure|cloud|on[- ]prem)\b",
        ),
        existing_keywords=("deploy", "hosting", "infrastructure", "environment", "cloud"),
    ),
    _GapRule(
        slug="maintenance",
        category="Operations",
        title="Post-launch maintenance expectations",
        description="Ongoing support, updates, and ownership after launch are not defined.",
        impact="Leaves handover responsibilities and recurring operational costs undefined.",
        source_present_patterns=(
            r"\b(maintenance|ongoing\s+support|sla|post[- ]launch|support\s+plan)\b",
        ),
        existing_keywords=("maintenance", "support", "handover", "ongoing"),
    ),
)


def detect_and_normalize_missing_info(
    source_request: str,
    existing_missing: list[MissingRequirement],
    unclear: list[UnclearRequirement],
    *,
    enrich: bool = True,
) -> tuple[list[MissingRequirement], dict[str, str]]:
    """Deduplicate missing requirements and optionally add relevant omitted gaps.

    Never fabricates evidence on missing items.
    """
    by_key: dict[str, MissingRequirement] = {}
    ordered_keys: list[str] = []
    id_remap: dict[str, str] = {}

    for item in existing_missing:
        key = normalize_label(item.title) or item.id
        if key in by_key:
            id_remap[item.id] = by_key[key].id
            continue
        by_key[key] = item.model_copy(
            update={
                "title": item.title.strip(),
                "category": item.category.strip(),
                "description": item.description.strip(),
                "impact": item.impact.strip(),
            }
        )
        ordered_keys.append(key)

    if enrich:
        lower_source = source_request.lower()
        existing_text = " ".join(
            [
                normalize_label(f"{item.title} {item.category}")
                for item in by_key.values()
            ]
            + [
                normalize_label(f"{item.title} {item.category}")
                for item in unclear
            ]
        )
        used_ids = {item.id for item in by_key.values()}

        for rule in _STANDARD_GAP_RULES:
            if rule.relevance_patterns and not any(
                re.search(pat, lower_source) for pat in rule.relevance_patterns
            ):
                continue

            if any(re.search(pat, lower_source) for pat in rule.source_present_patterns):
                continue

            if any(keyword in existing_text for keyword in rule.existing_keywords):
                continue

            req_id = f"req-missing-auto-{rule.slug}"
            suffix = 1
            while req_id in used_ids:
                suffix += 1
                req_id = f"req-missing-auto-{rule.slug}-{suffix}"
            used_ids.add(req_id)

            key = normalize_label(rule.title)
            by_key[key] = MissingRequirement(
                id=req_id,
                category=rule.category,
                title=rule.title,
                description=rule.description,
                impact=rule.impact,
            )
            ordered_keys.append(key)
            existing_text = f"{existing_text} {key}"

    return [by_key[key] for key in ordered_keys], id_remap
