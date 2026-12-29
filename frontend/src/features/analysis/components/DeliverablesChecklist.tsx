import { Badge } from "../../../components/ui/Badge";
import {
  AlertTriangleIcon,
  CheckCircleIcon,
} from "../../../components/ui/Icons";
import type { Deliverable } from "../../../types/analysis";
import { countCompletedDeliverables } from "../../../utils/analysisMetrics";

interface DeliverablesChecklistProps {
  deliverables: readonly Deliverable[];
  onToggle: (deliverableId: string) => void;
}

export function DeliverablesChecklist({
  deliverables,
  onToggle,
}: DeliverablesChecklistProps) {
  const { completed, total } = countCompletedDeliverables(deliverables);

  return (
    <section
      className="border-t border-border-strong pt-4"
      aria-labelledby="deliverables-heading"
    >
      <div className="flex items-baseline justify-between gap-2 pb-3">
        <div>
          <h3
            id="deliverables-heading"
            className="text-base font-semibold text-text-primary"
          >
            Deliverables checklist
          </h3>
          <p className="mt-1 text-xs text-text-muted">
            Separates confirmed scope items from deliverables awaiting client
            answers.
          </p>
        </div>
        <span className="shrink-0 font-mono text-xs tabular-nums text-text-muted">
          {completed} / {total} checked
        </span>
      </div>

      <ul className="divide-y divide-border border-y border-border bg-surface">
        {deliverables.map((item) => {
          const inputId = `deliverable-${item.id}`;
          const isConfirmed = item.basis === "confirmed";

          return (
            <li key={item.id} className="px-4 py-3.5 sm:px-5">
              <label
                htmlFor={inputId}
                className="flex cursor-pointer items-start gap-3"
              >
                <input
                  id={inputId}
                  type="checkbox"
                  checked={item.completed}
                  onChange={() => onToggle(item.id)}
                  className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded border-border-strong bg-surface accent-primary"
                />
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`text-sm font-medium ${
                        item.completed
                          ? "text-text-muted line-through"
                          : "text-text-primary"
                      }`}
                    >
                      {item.title}
                    </span>
                    <Badge
                      className={
                        isConfirmed
                          ? "border-confirmed-border bg-confirmed-bg text-confirmed-text"
                          : "border-unclear-border bg-unclear-bg text-unclear-text"
                      }
                      icon={
                        isConfirmed ? (
                          <CheckCircleIcon className="h-3.5 w-3.5 text-confirmed" />
                        ) : (
                          <AlertTriangleIcon className="h-3.5 w-3.5 text-unclear" />
                        )
                      }
                    >
                      {isConfirmed ? "Confirmed scope" : "Pending clarification"}
                    </Badge>
                  </span>
                  <span className="mt-1 block text-xs leading-relaxed text-text-muted">
                    {item.description}
                  </span>
                </span>
              </label>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
