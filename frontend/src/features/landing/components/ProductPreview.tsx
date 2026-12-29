import { ClassificationBadge } from "../../../components/ui/Badge";
import { ArrowRightIcon, QuoteIcon } from "../../../components/ui/Icons";
import { SAMPLE_ANALYSIS_RESULT } from "../../../mocks/sampleAnalysis";
import { deriveAnalysisCounts } from "../../../utils/analysisMetrics";

interface ProductPreviewProps {
  onTryExample: () => void;
}

export function ProductPreview({ onTryExample }: ProductPreviewProps) {
  const sample = SAMPLE_ANALYSIS_RESULT;
  const counts = deriveAnalysisCounts(sample);

  return (
    <section
      aria-label="BriefReady AI workspace preview"
      className="mx-auto max-w-6xl px-5 pb-20 sm:px-8 sm:pb-24"
    >
      <div className="overflow-hidden rounded-lg border border-border bg-surface shadow-[0_8px_30px_rgba(23,23,23,0.05)]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-surface-secondary/70 px-4 py-2.5 sm:px-5">
          <div className="flex items-center gap-2 text-xs text-text-secondary">
            <span className="font-medium text-text-primary">
              BriefReady Workspace
            </span>
            <span aria-hidden="true" className="text-border-strong">
              /
            </span>
            <span>Example analysis</span>
          </div>
          <span className="rounded border border-unclear-border bg-unclear-bg px-2 py-0.5 text-[11px] font-medium text-unclear-text">
            Sample data · Not live AI
          </span>
        </div>

        <div className="grid lg:grid-cols-12">
          <div className="border-b border-border bg-surface-secondary/40 p-5 sm:p-6 lg:col-span-5 lg:border-r lg:border-b-0">
            <p className="text-[11px] font-semibold tracking-wider text-text-muted uppercase">
              Incoming client request
            </p>
            <p className="mt-3 rounded-md border border-border bg-surface px-4 py-3.5 text-sm leading-relaxed text-text-primary">
              &ldquo;{sample.sourceRequest}&rdquo;
            </p>

            <dl className="mt-6 grid grid-cols-3 divide-x divide-border border-t border-border pt-4">
              <div className="pr-3">
                <dt className="text-[11px] text-text-muted">Confirmed</dt>
                <dd className="mt-0.5 text-xl font-semibold tabular-nums text-confirmed-text">
                  {counts.confirmed}
                </dd>
              </div>
              <div className="px-3">
                <dt className="text-[11px] text-text-muted">Unclear</dt>
                <dd className="mt-0.5 text-xl font-semibold tabular-nums text-unclear-text">
                  {counts.unclear}
                </dd>
              </div>
              <div className="pl-3">
                <dt className="text-[11px] text-text-muted">Missing</dt>
                <dd className="mt-0.5 text-xl font-semibold tabular-nums text-missing-text">
                  {counts.missing}
                </dd>
              </div>
            </dl>

            <p className="mt-5 text-xs leading-relaxed text-text-secondary">
              {counts.questions} clarification questions are generated from
              these gaps before drafting scope.
            </p>
          </div>

          <div className="p-5 sm:p-6 lg:col-span-7">
            <p className="text-[11px] font-semibold tracking-wider text-text-muted uppercase">
              Structured requirement breakdown
            </p>

            <ul className="mt-3 divide-y divide-border border-t border-b border-border">
              {sample.confirmed.map((item) => (
                <li key={item.id} className="py-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-medium text-text-primary">
                      {item.title}
                    </span>
                    <ClassificationBadge classification="confirmed" />
                  </div>
                  <p className="mt-1.5 flex items-start gap-1.5 text-xs text-text-secondary">
                    <QuoteIcon className="mt-0.5 h-3 w-3 text-text-muted" />
                    <span>Source quote: &ldquo;{item.evidence[0].quote}&rdquo;</span>
                  </p>
                </li>
              ))}

              {sample.unclear.map((item) => (
                <li key={item.id} className="py-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-medium text-text-primary">
                      {item.title}
                    </span>
                    <ClassificationBadge classification="unclear" />
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-text-secondary">
                    {item.ambiguityReason}
                  </p>
                </li>
              ))}

              <li className="py-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-medium text-text-primary">
                    {sample.missing.map((item) => item.title).join(", ")}
                  </span>
                  <ClassificationBadge classification="missing" />
                </div>
                <p className="mt-1.5 text-xs text-text-muted">
                  Absent from the client message — no evidence shown.
                </p>
              </li>
            </ul>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-text-muted">
                Every confirmed item traces back to the original wording.
              </span>
              <button
                type="button"
                onClick={onTryExample}
                className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-accent hover:text-accent-hover"
              >
                <span>Open this example in Workspace</span>
                <ArrowRightIcon className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
