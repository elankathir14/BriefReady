import type { ReactNode } from "react";
import { NoticeBanner } from "../../../components/ui/NoticeBanner";
import type { AnalysisResult, Deliverable } from "../../../types/analysis";
import { deriveAnalysisCounts } from "../../../utils/analysisMetrics";
import { formatTimestamp } from "../../../utils/formatters";
import { AnalysisSummaryCards } from "./AnalysisSummaryCards";
import { ClarificationQuestionsPanel } from "./ClarificationQuestionsPanel";
import { DeliverablesChecklist } from "./DeliverablesChecklist";
import { RequirementListSection } from "./RequirementListSection";

interface AnalysisResultsViewProps {
  analysis: AnalysisResult;
  deliverables: readonly Deliverable[];
  onToggleDeliverable: (deliverableId: string) => void;
  onResetDeliverableChecks: () => void;
  onNotify: (tone: "success" | "error", text: string) => void;
  briefSection: ReactNode;
}

export function AnalysisResultsView({
  analysis,
  deliverables,
  onToggleDeliverable,
  onResetDeliverableChecks,
  onNotify,
  briefSection,
}: AnalysisResultsViewProps) {
  const counts = deriveAnalysisCounts(analysis);
  const metrics = analysis.qualityMetrics;

  return (
    <div className="space-y-8" aria-label="Analysis results">
      {analysis.isSampleData || analysis.mode === "mock" ? (
        <NoticeBanner
          tone="warning"
          title="Sample / mock analysis — not live AI output"
        >
          <p>
            Showing pre-authored demonstration data for the example request (
            {analysis.providerName ? `${analysis.providerName} provider · ` : ""}
            {analysis.modelLabel}). Configure{" "}
            <code className="rounded bg-surface px-1 py-0.5 font-mono text-[11px]">
              ANALYSIS_PROVIDER=gemini
            </code>{" "}
            with a backend API key for live analysis. Generated at{" "}
            {formatTimestamp(analysis.analysedAt)}.
          </p>
        </NoticeBanner>
      ) : (
        <NoticeBanner tone="info" title="Live AI analysis">
          <p>
            Generated via{" "}
            <span className="font-medium text-text-primary">
              {analysis.providerName ?? "AI"}
            </span>{" "}
            provider using model{" "}
            <code className="rounded bg-surface px-1 py-0.5 font-mono text-[11px]">
              {analysis.modelLabel}
            </code>{" "}
            at {formatTimestamp(analysis.analysedAt)}. Review all requirements
            and evidence before sharing.
          </p>
        </NoticeBanner>
      )}

      <section aria-labelledby="overview-heading" className="space-y-3">
        <h2
          id="overview-heading"
          className="text-base font-semibold text-text-primary"
        >
          Analysis summary
        </h2>
        <p className="max-w-[70ch] text-sm leading-relaxed text-text-secondary">
          {analysis.summary}
        </p>
        <blockquote className="border-l-2 border-border-strong bg-surface-secondary/60 px-4 py-2.5 text-sm leading-relaxed text-text-primary">
          <span className="mb-1 block text-[11px] font-medium tracking-wide text-text-muted uppercase">
            Source message (plain text — original analysis is never altered by
            brief edits)
          </span>
          {analysis.sourceRequest}
        </blockquote>
      </section>

      <AnalysisSummaryCards counts={counts} />

      {metrics ? (
        <section
          aria-label="Brief completeness indicator"
          className="rounded-lg border border-border bg-surface px-5 py-4"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="text-xs font-semibold text-text-primary">
              Brief completeness score
              <span className="ml-2 font-normal text-text-muted">
                (deterministic — not AI accuracy)
              </span>
            </p>
            <span className="font-mono text-sm font-semibold tabular-nums text-text-primary">
              {metrics.readinessScore} / 100
            </span>
          </div>
          <div
            className="mt-2 h-2 w-full overflow-hidden rounded-full bg-surface-secondary"
            role="progressbar"
            aria-valuenow={metrics.readinessScore}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Brief completeness"
          >
            <div
              className="h-full bg-accent transition-all"
              style={{ width: `${metrics.readinessScore}%` }}
            />
          </div>
          <div className="mt-2.5 flex flex-wrap gap-x-5 gap-y-1 text-[11px] text-text-secondary">
            <span>High-priority questions: {metrics.highPriorityQuestionsCount}</span>
            <span>Confirmed deliverables: {metrics.confirmedDeliverablesCount}</span>
            <span>Pending deliverables: {metrics.pendingDeliverablesCount}</span>
          </div>
          <p className="mt-1.5 text-[11px] leading-relaxed text-text-muted">
            {metrics.readinessNote}
          </p>
        </section>
      ) : null}

      <div className="space-y-8">
        <RequirementListSection
          classification="confirmed"
          items={analysis.confirmed}
        />
        <RequirementListSection
          classification="unclear"
          items={analysis.unclear}
        />
        <RequirementListSection
          classification="missing"
          items={analysis.missing}
        />
      </div>

      <ClarificationQuestionsPanel
        questions={analysis.clarificationQuestions}
        onNotify={onNotify}
      />

      <DeliverablesChecklist
        deliverables={deliverables}
        onToggle={onToggleDeliverable}
        onResetChecks={onResetDeliverableChecks}
        onNotify={onNotify}
      />

      {briefSection}
    </div>
  );
}
