const HIDDEN_GAPS = [
  {
    area: "Scope",
    vaguePhrase: "“a website with a contact page”",
    realQuestion: "How many total pages are included, and what is the sitemap?",
  },
  {
    area: "Timeline",
    vaguePhrase: "“quickly”",
    realQuestion: "What concrete launch date or milestone window applies?",
  },
  {
    area: "Budget",
    vaguePhrase: "Not mentioned",
    realQuestion: "What budget range shapes build approach and hosting costs?",
  },
  {
    area: "Acceptance",
    vaguePhrase: "Not mentioned",
    realQuestion: "Who supplies copy, and what confirms the site is ready to launch?",
  },
] as const;

export function ProblemSection() {
  return (
    <section
      aria-labelledby="problem-heading"
      className="border-t border-border bg-surface/60"
    >
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-20 sm:px-8 sm:py-24 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-5">
          <p className="text-xs font-medium tracking-wide text-text-muted uppercase">
            The problem
          </p>
          <h2
            id="problem-heading"
            className="mt-3 text-2xl font-semibold tracking-[-0.02em] text-text-primary sm:text-3xl"
          >
            Vague requests create expensive misunderstandings.
          </h2>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-text-secondary sm:text-[15px]">
            Client emails rarely arrive ready for scoping. When deadlines are
            phrased casually, budgets go unmentioned, and ownership is assumed
            rather than confirmed, teams discover the mismatch halfway through
            delivery—when rework costs the most.
          </p>
        </div>

        <div className="lg:col-span-7">
          <div className="border-t border-border">
            {HIDDEN_GAPS.map((row) => (
              <div
                key={row.area}
                className="grid gap-2 border-b border-border py-4 sm:grid-cols-12 sm:items-baseline sm:gap-4"
              >
                <span className="text-xs font-semibold text-text-primary sm:col-span-3">
                  {row.area}
                </span>
                <span className="font-mono text-xs text-text-muted sm:col-span-4">
                  {row.vaguePhrase}
                </span>
                <span className="text-sm leading-snug text-text-secondary sm:col-span-5">
                  {row.realQuestion}
                </span>
              </div>
            ))}
          </div>
          <p className="mt-4 text-xs text-text-muted">
            BriefReady AI makes these gaps visible before estimation or
            development begins.
          </p>
        </div>
      </div>
    </section>
  );
}
