import { ClassificationBadge } from "../../../components/ui/Badge";
import { Button } from "../../../components/ui/Button";
import { NoticeBanner } from "../../../components/ui/NoticeBanner";
import {
  CLASSIFICATION_META,
  CLASSIFICATION_ORDER,
} from "../../../config/classificationMeta";

interface HowItWorksViewProps {
  onStartWorkspace: () => void;
}

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Paste the client request.",
    description:
      "Use the exact message—an email, chat thread, or discovery note—so every confirmed item can cite verbatim phrasing.",
  },
  {
    step: "02",
    title: "Identify what is clear and what needs clarification.",
    description:
      "Separate confirmed facts from ambiguous wording and missing details. Missing essentials never carry fabricated evidence.",
  },
  {
    step: "03",
    title: "Review and prepare your project brief.",
    description:
      "Work through prioritised clarification questions, track draft deliverables, and refine an editable brief ready to share.",
  },
] as const;

export function HowItWorksView({ onStartWorkspace }: HowItWorksViewProps) {
  return (
    <section aria-labelledby="how-it-works-heading" className="space-y-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium tracking-wide text-text-muted uppercase">
            Guide
          </p>
          <h1
            id="how-it-works-heading"
            className="mt-1 text-2xl font-semibold tracking-[-0.02em] text-text-primary sm:text-[1.75rem]"
          >
            How BriefReady AI works
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-text-secondary">
            Built around one principle: never turn an assumption into a
            confirmed requirement.
          </p>
        </div>

        <Button variant="primary" size="sm" onClick={onStartWorkspace}>
          Open Workspace
        </Button>
      </div>

      <NoticeBanner tone="warning" title="Preview mode (sample data only)">
        <p>
          Live Google Gemini integration is not connected yet. In Phase 2, only
          the example request returns structured sample data; custom client
          inputs display an honest preview-mode notice instead of fake output.
        </p>
      </NoticeBanner>

      <ol className="divide-y divide-border border-t border-b border-border">
        {WORKFLOW_STEPS.map((item) => (
          <li
            key={item.step}
            className="grid gap-2 py-5 sm:grid-cols-12 sm:items-baseline sm:gap-4"
          >
            <span className="font-mono text-xs font-semibold tabular-nums text-accent sm:col-span-1">
              {item.step}
            </span>
            <h2 className="text-sm font-semibold text-text-primary sm:col-span-4">
              {item.title}
            </h2>
            <p className="text-sm leading-relaxed text-text-secondary sm:col-span-7">
              {item.description}
            </p>
          </li>
        ))}
      </ol>

      <div className="space-y-4">
        <div>
          <h2 className="text-base font-semibold text-text-primary">
            Classification rules
          </h2>
          <p className="mt-1 text-xs text-text-muted">
            Every category pairs an explicit icon shape with a text label so
            status never relies on colour alone.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {CLASSIFICATION_ORDER.map((classification) => {
            const meta = CLASSIFICATION_META[classification];
            return (
              <div
                key={classification}
                className={`border-t-2 pt-4 ${meta.ruleClassName}`}
              >
                <ClassificationBadge classification={classification} />
                <p className="mt-3 text-sm leading-relaxed text-text-secondary">
                  {meta.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
