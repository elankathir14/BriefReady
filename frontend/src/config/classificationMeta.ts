import type {
  ClarificationPriority,
  RequirementClassification,
} from "../types/analysis";

export interface ClassificationMeta {
  readonly label: string;
  readonly description: string;
  readonly emptyMessage: string;
  readonly badgeClassName: string;
  readonly ruleClassName: string;
  readonly textClassName: string;
  readonly iconClassName: string;
  readonly calloutClassName: string;
}

export const CLASSIFICATION_ORDER: readonly RequirementClassification[] = [
  "confirmed",
  "unclear",
  "missing",
] as const;

export const CLASSIFICATION_META: Record<
  RequirementClassification,
  ClassificationMeta
> = {
  confirmed: {
    label: "Confirmed",
    description:
      "Explicitly stated in the client message with verbatim supporting evidence.",
    emptyMessage: "No confirmed requirements were identified.",
    badgeClassName:
      "border-confirmed-border bg-confirmed-bg text-confirmed-text",
    ruleClassName: "border-t-confirmed",
    textClassName: "text-confirmed-text",
    iconClassName: "text-confirmed",
    calloutClassName: "border-l-confirmed bg-confirmed-bg/60",
  },
  unclear: {
    label: "Unclear",
    description:
      "Mentioned using vague or subjective phrasing that needs client clarification.",
    emptyMessage: "No unclear requirements were flagged.",
    badgeClassName: "border-unclear-border bg-unclear-bg text-unclear-text",
    ruleClassName: "border-t-unclear",
    textClassName: "text-unclear-text",
    iconClassName: "text-unclear",
    calloutClassName: "border-l-unclear bg-unclear-bg/60",
  },
  missing: {
    label: "Missing",
    description:
      "Essential project details absent from the request. No evidence is shown because nothing was stated.",
    emptyMessage: "No missing details were detected.",
    badgeClassName: "border-missing-border bg-missing-bg text-missing-text",
    ruleClassName: "border-t-missing",
    textClassName: "text-missing-text",
    iconClassName: "text-missing",
    calloutClassName: "border-l-missing bg-missing-bg/60",
  },
};

export interface PriorityMeta {
  readonly label: string;
  readonly rank: number;
  readonly badgeClassName: string;
  readonly textClassName: string;
}

export const PRIORITY_META: Record<ClarificationPriority, PriorityMeta> = {
  high: {
    label: "High",
    rank: 0,
    badgeClassName: "border-missing-border bg-missing-bg text-missing-text",
    textClassName: "text-missing-text",
  },
  medium: {
    label: "Medium",
    rank: 1,
    badgeClassName: "border-unclear-border bg-unclear-bg text-unclear-text",
    textClassName: "text-unclear-text",
  },
  low: {
    label: "Low",
    rank: 2,
    badgeClassName: "border-border-strong bg-surface-secondary text-text-secondary",
    textClassName: "text-text-secondary",
  },
};
