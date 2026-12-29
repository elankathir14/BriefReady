import {
  ClassificationBadge,
  ClassificationIcon,
} from "../../../components/ui/Badge";
import { CLASSIFICATION_META } from "../../../config/classificationMeta";
import type {
  ConfirmedRequirement,
  MissingRequirement,
  RequirementClassification,
  UnclearRequirement,
} from "../../../types/analysis";
import { RequirementEvidenceBlock } from "./RequirementEvidenceBlock";

interface RequirementListSectionProps {
  classification: RequirementClassification;
  items:
    | readonly ConfirmedRequirement[]
    | readonly UnclearRequirement[]
    | readonly MissingRequirement[];
}

export function RequirementListSection({
  classification,
  items,
}: RequirementListSectionProps) {
  const meta = CLASSIFICATION_META[classification];
  const headingId = `requirements-heading-${classification}`;

  return (
    <section
      className={`border-t-2 pt-4 ${meta.ruleClassName}`}
      aria-labelledby={headingId}
    >
      <div className="flex flex-col gap-1 pb-3 sm:flex-row sm:items-baseline sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <ClassificationIcon
              classification={classification}
              className={`h-4 w-4 ${meta.iconClassName}`}
            />
            <h3
              id={headingId}
              className="text-base font-semibold text-text-primary"
            >
              {meta.label} requirements
            </h3>
            <span className="font-mono text-xs tabular-nums text-text-muted">
              ({items.length})
            </span>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-text-muted">
            {meta.description}
          </p>
        </div>
      </div>

      {items.length === 0 ? (
        <p className="border-t border-border py-4 text-sm text-text-muted">
          {meta.emptyMessage}
        </p>
      ) : (
        <ul className="divide-y divide-border border-y border-border bg-surface">
          {items.map((item) => (
            <li key={item.id} className="px-4 py-4 sm:px-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-text-primary">
                    {item.title}
                  </p>
                  <p className="mt-0.5 text-[11px] text-text-muted">
                    {item.category}
                  </p>
                </div>
                <ClassificationBadge classification={item.classification} />
              </div>

              <p className="mt-2 max-w-[70ch] text-sm leading-relaxed text-text-secondary">
                {item.description}
              </p>

              {item.classification === "confirmed" ? (
                <RequirementEvidenceBlock evidence={item.evidence} />
              ) : null}

              {item.classification === "unclear" ? (
                <>
                  <p className="mt-2.5 border-l-2 border-unclear bg-unclear-bg/50 px-3 py-1.5 text-xs leading-relaxed text-text-secondary">
                    <span className="font-semibold text-unclear-text">
                      Why unclear:{" "}
                    </span>
                    {item.ambiguityReason}
                  </p>
                  <RequirementEvidenceBlock evidence={item.evidence} />
                </>
              ) : null}

              {item.classification === "missing" ? (
                <p className="mt-2.5 border-l-2 border-missing bg-missing-bg/50 px-3 py-1.5 text-xs leading-relaxed text-text-secondary">
                  <span className="font-semibold text-missing-text">
                    No evidence in client message.{" "}
                  </span>
                  <span>Impact: {item.impact}</span>
                </p>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
