import { Button } from "../../../components/ui/Button";
import { ArrowRightIcon } from "../../../components/ui/Icons";

interface LandingHeroProps {
  onCreateBrief: () => void;
}

export function LandingHero({ onCreateBrief }: LandingHeroProps) {
  return (
    <section
      id="top"
      aria-labelledby="hero-heading"
      className="mx-auto max-w-6xl px-5 pt-14 pb-12 sm:px-8 sm:pt-20 sm:pb-16"
    >
      <div className="max-w-3xl">
        <p className="text-xs font-medium tracking-wide text-accent uppercase">
          Evidence-first project scoping
        </p>

        <h1
          id="hero-heading"
          className="mt-4 text-4xl font-semibold tracking-[-0.03em] text-text-primary sm:text-5xl lg:text-[3.5rem] lg:leading-[1.08]"
        >
          Good projects start with a clear brief.
        </h1>

        <p className="mt-5 max-w-xl text-base leading-relaxed text-text-secondary sm:text-lg">
          Turn messy client messages into clear requirements, better questions,
          and a project plan you can trust.
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Button
            variant="primary"
            size="lg"
            rightIcon={<ArrowRightIcon className="h-4 w-4" />}
            onClick={onCreateBrief}
          >
            Create your brief
          </Button>
          <a
            href="#how-it-works"
            className="inline-flex items-center justify-center rounded-md border border-border-strong bg-surface px-5 py-2.5 text-sm font-medium text-text-primary transition-colors hover:bg-surface-secondary"
          >
            See how it works
          </a>
        </div>

        <p className="mt-5 text-xs text-text-muted">
          Currently running in preview mode with an example request. No account
          required and client messages are never stored automatically.
        </p>
      </div>
    </section>
  );
}
