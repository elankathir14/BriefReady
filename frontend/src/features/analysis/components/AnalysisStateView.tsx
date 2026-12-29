import { Button } from "../../../components/ui/Button";
import { EmptyState } from "../../../components/ui/EmptyState";
import { FileTextIcon, InfoIcon } from "../../../components/ui/Icons";
import { NoticeBanner } from "../../../components/ui/NoticeBanner";
import type { AnalysisError } from "../../../types/analysis";

export function AnalysisEmptyState({
  onLoadExample,
}: {
  onLoadExample: () => void;
}) {
  return (
    <EmptyState
      icon={<FileTextIcon className="h-5 w-5" />}
      title="No analysis generated yet"
      description="Load the example client request to see how BriefReady AI classifies requirements as Confirmed, Unclear, or Missing, links source quotes, lists questions, and drafts an editable brief."
      action={
        <Button
          variant="primary"
          size="sm"
          leftIcon={<FileTextIcon className="h-3.5 w-3.5" />}
          onClick={onLoadExample}
        >
          Load Example
        </Button>
      }
    />
  );
}

export function AnalysisLoadingState() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="space-y-5 rounded-lg border border-border bg-surface p-6"
    >
      <div className="flex items-center gap-2.5 text-sm font-medium text-text-primary">
        <span
          className="h-4 w-4 animate-spin rounded-full border-2 border-accent border-t-transparent"
          aria-hidden="true"
        />
        <span>Preparing sample analysis breakdown...</span>
      </div>

      <div className="h-16 rounded-md bg-surface-secondary" />
      <div className="space-y-2.5">
        <div className="h-10 rounded-md bg-surface-secondary" />
        <div className="h-10 rounded-md bg-surface-secondary" />
        <div className="h-10 rounded-md bg-surface-secondary" />
      </div>
    </div>
  );
}

export function AnalysisErrorState({
  error,
  onLoadExample,
  onClear,
}: {
  error: AnalysisError;
  onLoadExample: () => void;
  onClear: () => void;
}) {
  const isSampleRestriction = error.code === "DEMO_SAMPLE_ONLY";

  return (
    <NoticeBanner
      tone={isSampleRestriction ? "warning" : "error"}
      role="alert"
      title={error.title}
      action={
        <div className="flex flex-wrap gap-2">
          {isSampleRestriction ? (
            <Button
              variant="primary"
              size="sm"
              leftIcon={<FileTextIcon className="h-3.5 w-3.5" />}
              onClick={onLoadExample}
            >
              Load Example
            </Button>
          ) : null}
          <Button variant="secondary" size="sm" onClick={onClear}>
            Clear input
          </Button>
        </div>
      }
    >
      <p>{error.message}</p>
      {isSampleRestriction ? (
        <p className="mt-2 flex items-center gap-1.5 text-text-muted">
          <InfoIcon className="h-3.5 w-3.5" />
          <span>
            Custom client messages are never given fabricated analysis results.
          </span>
        </p>
      ) : null}
    </NoticeBanner>
  );
}
