import { Button } from "../../../components/ui/Button";
import { ArrowRightIcon } from "../../../components/ui/Icons";

interface FinalCtaSectionProps {
  onCreateBrief: () => void;
}

export function FinalCtaSection({ onCreateBrief }: FinalCtaSectionProps) {
  return (
    <section
      aria-labelledby="final-cta-heading"
      className="border-t border-border"
    >
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-5 py-16 sm:flex-row sm:items-center sm:px-8 sm:py-20">
        <div>
          <h2
            id="final-cta-heading"
            className="text-2xl font-semibold tracking-[-0.02em] text-text-primary sm:text-3xl"
          >
            Start your next project with clarity.
          </h2>
          <p className="mt-2 text-sm text-text-secondary">
            Open the workspace and inspect the sample brief breakdown.
          </p>
        </div>

        <Button
          variant="primary"
          size="lg"
          rightIcon={<ArrowRightIcon className="h-4 w-4" />}
          onClick={onCreateBrief}
        >
          Create a project brief
        </Button>
      </div>
    </section>
  );
}
