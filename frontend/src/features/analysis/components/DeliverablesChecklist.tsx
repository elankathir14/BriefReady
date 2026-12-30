import { useState } from "react";
import { Badge } from "../../../components/ui/Badge";
import { Button } from "../../../components/ui/Button";
import {
  AlertTriangleIcon,
  CheckCircleIcon,
  CopyIcon,
  RotateCcwIcon,
} from "../../../components/ui/Icons";
import type { Deliverable } from "../../../types/analysis";
import { formatConfirmedDeliverablesAsText } from "../../../utils/briefBuilder";

interface DeliverablesChecklistProps {
  deliverables: readonly Deliverable[];
  onToggle: (deliverableId: string) => void;
  onResetChecks: () => void;
  onNotify: (tone: "success" | "error", text: string) => void;
}

export function DeliverablesChecklist({
  deliverables,
  onToggle,
  onResetChecks,
  onNotify,
}: DeliverablesChecklistProps) {
  const [confirmingReset, setConfirmingReset] = useState(false);

  const confirmed = deliverables.filter((d) => d.basis === "confirmed");
  const pending = deliverables.filter((d) => d.basis !== "confirmed");
  const completedCount = confirmed.filter((d) => d.completed).length;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(
        formatConfirmedDeliverablesAsText(deliverables)
      );
      onNotify("success", "Confirmed deliverables copied to clipboard.");
    } catch {
      onNotify("error", "Clipboard access was blocked.");
    }
  };

  return (
    <section
      className="space-y-5 border-t border-border-strong pt-4"
      aria-labelledby="deliverables-heading"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h3
            id="deliverables-heading"
            className="text-base font-semibold text-text-primary"
          >
            Deliverables checklist
          </h3>
          <p className="mt-1 text-xs text-text-muted">
            Agreed scope is trackable below. Unresolved items remain separated
            until confirmed by the client.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-xs tabular-nums text-text-muted">
            {completedCount} / {confirmed.length} confirmed done
          </span>

          {completedCount > 0 ? (
            confirmingReset ? (
              <div className="flex items-center gap-1.5">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    onResetChecks();
                    setConfirmingReset(false);
                    onNotify("success", "Deliverable checkmarks cleared.");
                  }}
                >
                  Confirm reset
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setConfirmingReset(false)}
                >
                  Cancel
                </Button>
              </div>
            ) : (
              <Button
                variant="ghost"
                size="sm"
                leftIcon={<RotateCcwIcon className="h-3.5 w-3.5" />}
                onClick={() => setConfirmingReset(true)}
              >
                Reset checks
              </Button>
            )
          ) : null}

          <Button
            variant="secondary"
            size="sm"
            leftIcon={<CopyIcon className="h-3.5 w-3.5" />}
            onClick={() => void handleCopy()}
          >
            Copy deliverables
          </Button>
        </div>
      </div>

      <div className="space-y-2">
        <p className="text-xs font-semibold text-text-primary">
          Confirmed scope (agreed deliverables)
        </p>
        {confirmed.length === 0 ? (
          <p className="border-t border-border py-3 text-xs text-text-muted">
            No confirmed deliverables identified yet.
          </p>
        ) : (
          <ul className="divide-y divide-border border-y border-border bg-surface">
            {confirmed.map((item) => {
              const inputId = `deliverable-${item.id}`;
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
                          className="border-confirmed-border bg-confirmed-bg text-confirmed-text"
                          icon={
                            <CheckCircleIcon className="h-3.5 w-3.5 text-confirmed" />
                          }
                        >
                          Confirmed scope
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
        )}
      </div>

      {pending.length > 0 ? (
        <div className="space-y-2">
          <p className="text-xs font-semibold text-text-secondary">
            Pending clarification (not yet agreed scope)
          </p>
          <ul className="divide-y divide-border border-y border-border bg-surface-secondary/50">
            {pending.map((item) => (
              <li key={item.id} className="px-4 py-3 sm:px-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-medium text-text-secondary">
                    {item.title}
                  </span>
                  <Badge
                    className="border-unclear-border bg-unclear-bg text-unclear-text"
                    icon={
                      <AlertTriangleIcon className="h-3.5 w-3.5 text-unclear" />
                    }
                  >
                    Pending clarification
                  </Badge>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-text-muted">
                  {item.description}
                </p>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
