export interface ProjectBrief {
  title: string;
  summary: string;
  confirmedScope: string[];
  itemsNeedingClarification: string[];
  budget: string;
  timeline: string;
  pageCount: string;
  contentResponsibilities: string;
  acceptanceCriteria: string;
  additionalNotes: string;
}

export type BriefTextField = Exclude<
  keyof ProjectBrief,
  "confirmedScope" | "itemsNeedingClarification"
>;
