"""Deterministic deliverable classification and deduplication specialist."""

from __future__ import annotations

from app.schemas.requirement import (
    ConfirmedRequirement,
    Deliverable,
    DeliverableBasis,
)
from app.services.specialists.requirement_extractor import normalize_label

# Terms that indicate unresolved sub-features which must NOT be auto-promoted
# unless explicitly named inside a confirmed requirement title/evidence.
_STOPWORDS = frozenset({"a", "an", "the", "for", "and", "of", "to", "in", "on", "with", "core", "system", "draft"})


def _significant_tokens(text: str) -> set[str]:
    return {
        token
        for token in normalize_label(text).split()
        if len(token) > 2 and token not in _STOPWORDS
    }


def _matches_confirmed_requirement(
    deliverable: Deliverable,
    confirmed: list[ConfirmedRequirement],
) -> bool:
    """Return True when a deliverable maps cleanly to an explicitly confirmed item."""
    del_tokens = _significant_tokens(deliverable.title)
    if not del_tokens:
        return False

    for req in confirmed:
        req_tokens = _significant_tokens(req.title)
        if not req_tokens:
            continue
        overlap = del_tokens & req_tokens
        if overlap == del_tokens or overlap == req_tokens or (len(overlap) >= 2 and len(overlap) / len(del_tokens) >= 0.6):
            return True
    return False


def classify_and_normalize_deliverables(
    deliverables: list[Deliverable],
    confirmed: list[ConfirmedRequirement],
    *,
    promote_explicit: bool = True,
) -> list[Deliverable]:
    """Deduplicate deliverables and classify explicitly requested core scope as confirmed.

    Never promotes unrequested features into confirmed deliverables.
    """
    seen_keys: set[str] = set()
    normalized: list[Deliverable] = []

    for item in deliverables:
        key = normalize_label(item.title) or item.id
        if key in seen_keys:
            continue
        seen_keys.add(key)

        basis = item.basis
        if promote_explicit and basis == DeliverableBasis.PENDING_CLARIFICATION:
            if _matches_confirmed_requirement(item, confirmed):
                basis = DeliverableBasis.CONFIRMED

        normalized.append(
            item.model_copy(
                update={
                    "title": item.title.strip(),
                    "description": item.description.strip(),
                    "basis": basis,
                }
            )
        )

    if promote_explicit:
        used_ids = {item.id for item in normalized}
        for req in confirmed:
            if any(_matches_confirmed_requirement(d, [req]) for d in normalized):
                continue
            del_id = f"del-auto-{req.id}"
            while del_id in used_ids:
                del_id = f"{del_id}-x"
            used_ids.add(del_id)
            normalized.insert(
                0,
                Deliverable(
                    id=del_id,
                    title=req.title,
                    description=(
                        f"Explicitly requested scope ({req.description}). "
                        "Detailed features and implementation choices remain subject to clarification."
                    ),
                    basis=DeliverableBasis.CONFIRMED,
                    completed=False,
                ),
            )

    return normalized
