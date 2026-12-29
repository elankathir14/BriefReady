import { ClassificationBadge } from "../../../components/ui/Badge";
import { InfoIcon } from "../../../components/ui/Icons";
import type { RequirementClassification } from "../../../types/analysis";

interface EvidenceRule {
  readonly classification: RequirementClassification;
  readonly rule: string;
  readonly example: string;
}

const EVIDENCE_RULES: readonly EvidenceRule[] = [
  {
    classification: "confirmed",
    rule: "Confirmed requirements are supported by source evidence.",
    example: "“with a contact page.” establishes a dedicated contact page.",
  },
  {
    classification: "unclear",
    rule: "Ambiguous requirements remain unclear.",
    example:
      "“modern” and “quickly” stay flagged until concrete references and dates are provided.",
  },
  {
    classification: "missing",
    rule: "Missing details become clarification questions.",
    example:
      "Budget, page count, content ownership, and acceptance criteria carry zero fabricated evidence.",
  },
];

export function EvidenceDifferentiatorSection() {
  return (
    <section
      id="features"
      aria-labelledby="differentiator-heading"
      className="border-t border-border bg-surface/60"
    >
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-20 sm:px-8 sm:py-24 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-5">
          <p className="text-xs font-medium tracking-wide text-text-muted uppercase">
            Evidence discipline
          </p>
          <h2
            id="differentiator-heading"
            className="mt-3 text-2xl font-semibold tracking-[-0.02em] text-text-primary sm:text-3xl"
          >
            Know what was requested. Not what was assumed.
          </h2>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-text-secondary sm:text-[15px]">
            Most planning tools fill in blanks silently. BriefReady AI enforces
            the opposite rule: nothing is marked confirmed unless the client
            actually said it.
          </p>

          <div className="mt-6 rounded-md border border-border border-l-2 border-l-unclear bg-unclear-bg/60 px-4 py-3 text-xs leading-relaxed text-text-secondary">
            <p className="flex items-center gap-1.5 font-semibold text-text-primary">
              <InfoIcon className="h-3.5 w-3.5 text-unclear" />
              <span>Demonstration mode vs. planned AI analysis</span>
            </p>
            <p className="mt-1">
              This preview demonstrates the full review workflow using typed
              sample data for the example request. Live analysis powered by the
              Google Gemini API is planned for the next phase—arbitrary custom
              inputs are never given fake results.
            </p>
          </div>
        </div>

        <div className="lg:col-span-7">
          <ul className="divide-y divide-border border-t border-b border-border">
            {EVIDENCE_RULES.map((item) => (
              <li key={item.classification} className="py-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-text-primary sm:text-base">
                    {item.rule}
                  </h3>
                  <ClassificationBadge classification={item.classification} />
                </div>
                <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                  {item.example}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
