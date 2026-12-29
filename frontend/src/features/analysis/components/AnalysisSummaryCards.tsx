import { ClassificationIcon } from "../../../components/ui/Badge";
import { HelpCircleIcon } from "../../../components/ui/Icons";
import { CLASSIFICATION_META } from "../../../config/classificationMeta";
import type { AnalysisCounts } from "../../../utils/analysisMetrics";

interface AnalysisSummaryCardsProps {
  counts: AnalysisCounts;
}

export function AnalysisSummaryCards({ counts }: AnalysisSummaryCardsProps) {
  const items = [
    {
      key: "confirmed",
      label: CLASSIFICATION_META.confirmed.label,
      count: counts.confirmed,
      helper: "Backed by client quotes",
      accentClass: CLASSIFICATION_META.confirmed.textClassName,
      icon: (
        <ClassificationIcon
          classification="confirmed"
          className={`h-3.5 w-3.5 ${CLASSIFICATION_META.confirmed.iconClassName}`}
        />
      ),
    },
    {
      key: "unclear",
      label: CLASSIFICATION_META.unclear.label,
      count: counts.unclear,
      helper: "Vague or subjective wording",
      accentClass: CLASSIFICATION_META.unclear.textClassName,
      icon: (
        <ClassificationIcon
          classification="unclear"
          className={`h-3.5 w-3.5 ${CLASSIFICATION_META.unclear.iconClassName}`}
        />
      ),
    },
    {
      key: "missing",
      label: CLASSIFICATION_META.missing.label,
      count: counts.missing,
      helper: "Not stated in message",
      accentClass: CLASSIFICATION_META.missing.textClassName,
      icon: (
        <ClassificationIcon
          classification="missing"
          className={`h-3.5 w-3.5 ${CLASSIFICATION_META.missing.iconClassName}`}
        />
      ),
    },
    {
      key: "questions",
      label: "Questions",
      count: counts.questions,
      helper: "Prioritised follow-ups",
      accentClass: "text-text-primary",
      icon: <HelpCircleIcon className="h-3.5 w-3.5 text-accent" />,
    },
  ];

  return (
    <section
      aria-label="Analysis summary counts"
      className="grid grid-cols-2 divide-y divide-border overflow-hidden rounded-lg border border-border bg-surface lg:grid-cols-4 lg:divide-x lg:divide-y-0"
    >
      {items.map((item, idx) => (
        <div
          key={item.key}
          className={`p-4 sm:px-5 ${
            idx % 2 === 1 ? "border-l border-border lg:border-l-0" : ""
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-text-secondary">
              {item.label}
            </p>
            {item.icon}
          </div>
          <p
            className={`mt-1.5 text-2xl font-semibold tabular-nums tracking-tight sm:text-3xl ${item.accentClass}`}
          >
            {item.count}
          </p>
          <p className="mt-0.5 text-[11px] text-text-muted">{item.helper}</p>
        </div>
      ))}
    </section>
  );
}
