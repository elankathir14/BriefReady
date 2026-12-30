"""Deterministic requirement normalization and deduplication specialist."""

from __future__ import annotations

import re

from app.schemas.requirement import ConfirmedRequirement, Evidence


def normalize_label(text: str) -> str:
    """Normalize a requirement/question title for deterministic deduplication."""
    cleaned = re.sub(r"[^a-z0-9\s]+", " ", text.lower())
    return re.sub(r"\s+", " ", cleaned).strip()


def merge_unique_evidence(
    existing: list[Evidence],
    incoming: list[Evidence],
) -> list[Evidence]:
    """Append incoming evidence items whose verbatim quote is not yet recorded."""
    seen_quotes = {ev.quote for ev in existing}
    merged = list(existing)
    for ev in incoming:
        if ev.quote not in seen_quotes:
            seen_quotes.add(ev.quote)
            merged.append(ev)
    return merged


def normalize_confirmed_requirements(
    confirmed: list[ConfirmedRequirement],
) -> tuple[list[ConfirmedRequirement], dict[str, str]]:
    """Deduplicate confirmed requirements while preserving verbatim evidence.

    Returns `(deduplicated_items, id_remap)` where `id_remap` maps merged
    duplicate IDs to their surviving canonical requirement ID.
    """
    by_key: dict[str, ConfirmedRequirement] = {}
    ordered_keys: list[str] = []
    id_remap: dict[str, str] = {}

    for item in confirmed:
        key = normalize_label(item.title)
        if not key:
            key = item.id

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
            }
        )
        ordered_keys.append(key)

    return [by_key[key] for key in ordered_keys], id_remap
