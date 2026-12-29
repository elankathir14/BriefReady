import { QuoteIcon } from "../../../components/ui/Icons";
import type { Evidence } from "../../../types/analysis";

interface RequirementEvidenceBlockProps {
  evidence: readonly Evidence[];
}

export function RequirementEvidenceBlock({
  evidence,
}: RequirementEvidenceBlockProps) {
  if (evidence.length === 0) return null;

  return (
    <div className="mt-3 space-y-2">
      <p className="text-[11px] font-medium tracking-wide text-text-muted uppercase">
        Source evidence
      </p>
      {evidence.map((item) => (
        <figure
          key={item.id}
          className="border-l-2 border-border-strong pl-3 py-0.5"
        >
          <blockquote className="flex items-start gap-1.5 text-xs leading-relaxed text-text-primary">
            <QuoteIcon className="mt-0.5 h-3 w-3 text-text-muted" />
            <span>&ldquo;{item.quote}&rdquo;</span>
          </blockquote>
          <figcaption className="mt-0.5 pl-4.5 text-[11px] text-text-muted">
            {item.note}
          </figcaption>
        </figure>
      ))}
    </div>
  );
}
