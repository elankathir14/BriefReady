import { ClassificationBadge } from "../../../components/ui/Badge";

export function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      aria-labelledby="landing-how-heading"
      className="border-t border-border"
    >
      <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24">
        <div className="max-w-xl">
          <p className="text-xs font-medium tracking-wide text-text-muted uppercase">
            Workflow
          </p>
          <h2
            id="landing-how-heading"
            className="mt-3 text-2xl font-semibold tracking-[-0.02em] text-text-primary sm:text-3xl"
          >
            How it works
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-text-secondary sm:text-[15px]">
            A calm three-step review process designed to keep discovery grounded
            in what the client actually wrote.
          </p>
        </div>

        <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
          <li className="border-t border-border-strong pt-5">
            <span className="font-mono text-xs font-semibold tabular-nums text-accent">
              01
            </span>
            <h3 className="mt-3 text-base font-semibold text-text-primary">
              Paste the client request.
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-text-secondary">
              Bring in the original email, chat thread, or call note verbatim so
              requirements stay tied to exact wording.
            </p>
            <div className="mt-5 rounded-md border border-border bg-surface px-3 py-2.5 font-mono text-xs text-text-secondary">
              &ldquo;Build a modern website quickly with a contact page.&rdquo;
            </div>
          </li>

          <li className="border-t border-border-strong pt-5">
            <span className="font-mono text-xs font-semibold tabular-nums text-accent">
              02
            </span>
            <h3 className="mt-3 text-base font-semibold text-text-primary">
              Identify what is clear and what needs clarification.
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-text-secondary">
              Every detail is separated into confirmed scope, ambiguous terms,
              or missing essentials that become targeted follow-up questions.
            </p>
            <div className="mt-5 flex flex-wrap gap-1.5">
              <ClassificationBadge classification="confirmed" />
              <ClassificationBadge classification="unclear" />
              <ClassificationBadge classification="missing" />
            </div>
          </li>

          <li className="border-t border-border-strong pt-5">
            <span className="font-mono text-xs font-semibold tabular-nums text-accent">
              03
            </span>
            <h3 className="mt-3 text-base font-semibold text-text-primary">
              Review and prepare your project brief.
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-text-secondary">
              Track draft deliverables, fill in TBD fields as answers arrive,
              and copy a structured brief ready for team alignment.
            </p>
            <div className="mt-5 space-y-1.5 rounded-md border border-border bg-surface px-3 py-2.5 text-xs text-text-secondary">
              <p className="font-medium text-text-primary">
                Draft Project Brief
              </p>
              <p className="text-text-muted">
                Budget: TBD — awaiting client clarification
              </p>
            </div>
          </li>
        </ol>
      </div>
    </section>
  );
}
