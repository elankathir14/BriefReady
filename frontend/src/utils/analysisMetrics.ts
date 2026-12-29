import { PRIORITY_META } from "../config/classificationMeta";
import type {
  AnalysisResult,
  ClarificationQuestion,
  Deliverable,
} from "../types/analysis";

export interface AnalysisCounts {
  readonly confirmed: number;
  readonly unclear: number;
  readonly missing: number;
  readonly questions: number;
}

export function deriveAnalysisCounts(analysis: AnalysisResult): AnalysisCounts {
  return {
    confirmed: analysis.confirmed.length,
    unclear: analysis.unclear.length,
    missing: analysis.missing.length,
    questions: analysis.clarificationQuestions.length,
  };
}

export function sortQuestionsByPriority(
  questions: readonly ClarificationQuestion[]
): ClarificationQuestion[] {
  return [...questions].sort(
    (a, b) => PRIORITY_META[a.priority].rank - PRIORITY_META[b.priority].rank
  );
}

export function countCompletedDeliverables(
  deliverables: readonly Deliverable[]
): { readonly completed: number; readonly total: number } {
  let completed = 0;
  for (const item of deliverables) {
    if (item.completed) completed += 1;
  }
  return { completed, total: deliverables.length };
}
