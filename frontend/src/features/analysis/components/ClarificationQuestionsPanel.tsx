import {
  ClassificationBadge,
  PriorityBadge,
} from "../../../components/ui/Badge";
import { HelpCircleIcon } from "../../../components/ui/Icons";
import type { ClarificationQuestion } from "../../../types/analysis";
import { sortQuestionsByPriority } from "../../../utils/analysisMetrics";

interface ClarificationQuestionsPanelProps {
  questions: readonly ClarificationQuestion[];
}

export function ClarificationQuestionsPanel({
  questions,
}: ClarificationQuestionsPanelProps) {
  const sortedQuestions = sortQuestionsByPriority(questions);

  return (
    <section
      className="border-t border-border-strong pt-4"
      aria-labelledby="clarification-questions-heading"
    >
      <div className="flex items-baseline justify-between gap-2 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <HelpCircleIcon className="h-4 w-4 text-accent" />
            <h3
              id="clarification-questions-heading"
              className="text-base font-semibold text-text-primary"
            >
              Clarification questions
            </h3>
            <span className="font-mono text-xs tabular-nums text-text-muted">
              ({sortedQuestions.length})
            </span>
          </div>
          <p className="mt-1 text-xs text-text-muted">
            Prioritised to resolve high-impact gaps before scoping begins.
          </p>
        </div>
      </div>

      {sortedQuestions.length === 0 ? (
        <p className="border-t border-border py-4 text-sm text-text-muted">
          No clarification questions generated.
        </p>
      ) : (
        <ol className="divide-y divide-border border-y border-border bg-surface">
          {sortedQuestions.map((item, index) => (
            <li key={item.id} className="px-4 py-3.5 sm:px-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold tabular-nums text-text-muted">
                  Q{index + 1}
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  <PriorityBadge priority={item.priority} />
                  <ClassificationBadge
                    classification={item.relatedClassification}
                    labelOverride={`Target: ${
                      item.relatedClassification.charAt(0).toUpperCase() +
                      item.relatedClassification.slice(1)
                    }`}
                  />
                </div>
              </div>
              <p className="mt-2 text-sm font-medium leading-relaxed text-text-primary">
                {item.question}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-text-muted">
                Why ask: {item.rationale}
              </p>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
