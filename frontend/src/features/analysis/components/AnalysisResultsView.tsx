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
  briefSection: ReactNode;
}

export function AnalysisResultsView({
  analysis,
  deliverables,
  onToggleDeliverable,
  briefSection,
}: AnalysisResultsViewProps) {
  const counts = deriveAnalysisCounts(analysis);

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
        <NoticeBanner
          tone="info"
          title="Live AI analysis"
        >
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
            Source message (plain text)
          </span>
          {analysis.sourceRequest}
        </blockquote>
      </section>

      <AnalysisSummaryCards counts={counts} />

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

      <ClarificationQuestionsPanel questions={analysis.clarificationQuestions} />

      <DeliverablesChecklist
        deliverables={deliverables}
        onToggle={onToggleDeliverable}
      />

      {briefSection}
    </div>
  );
}
