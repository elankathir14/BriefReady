export interface ProjectBrief {
  title: string;
  summary: string;
  objectives: string[];
  confirmedScope: string[];
  deliverables: string[];
  itemsNeedingClarification: string[];
  clarificationQuestions: string[];
  constraints: string;
  budget: string;
  timeline: string;
  pageCount: string;
  contentResponsibilities: string;
  acceptanceCriteria: string;
  additionalNotes: string;
}

export type BriefListKey =
  | "objectives"
  | "confirmedScope"
  | "deliverables"
  | "itemsNeedingClarification"
  | "clarificationQuestions";

export type BriefTextField = Exclude<keyof ProjectBrief, BriefListKey>;
