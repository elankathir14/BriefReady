import type { ProjectBrief } from "./brief";

export type RequirementClassification = "confirmed" | "unclear" | "missing";

export type ClarificationPriority = "high" | "medium" | "low";

export type AnalysisMode = "mock" | "live";

export interface Evidence {
  readonly id: string;
  readonly quote: string;
  readonly note: string;
  readonly startOffset?: number | null;
  readonly endOffset?: number | null;
}

interface BaseRequirement {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly category: string;
}

export interface ConfirmedRequirement extends BaseRequirement {
  readonly classification: "confirmed";
  readonly evidence: readonly [Evidence, ...Evidence[]];
}

export interface UnclearRequirement extends BaseRequirement {
  readonly classification: "unclear";
  readonly evidence: readonly Evidence[];
  readonly ambiguityReason: string;
}

export interface MissingRequirement extends BaseRequirement {
  readonly classification: "missing";
  readonly evidence?: never;
  readonly impact: string;
}

export type Requirement =
  | ConfirmedRequirement
  | UnclearRequirement
  | MissingRequirement;

export interface ClarificationQuestion {
  readonly id: string;
  readonly question: string;
  readonly rationale: string;
  readonly priority: ClarificationPriority;
  readonly relatedRequirementIds: readonly string[];
  readonly relatedClassification: RequirementClassification;
  readonly group?: string | null;
}

export type DeliverableBasis = "confirmed" | "pending_clarification";

export interface Deliverable {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly basis: DeliverableBasis;
  readonly completed: boolean;
  readonly relatedRequirementIds?: readonly string[];
}

export interface AnalysisQualityMetrics {
  readonly confirmedCount: number;
  readonly unclearCount: number;
  readonly missingCount: number;
  readonly highPriorityQuestionsCount: number;
  readonly confirmedDeliverablesCount: number;
  readonly pendingDeliverablesCount: number;
  readonly readinessScore: number;
  readonly readinessNote: string;
}

export interface AnalysisMetadata {
  readonly mode: AnalysisMode;
  readonly isSampleData: boolean;
  readonly providerName: string;
  readonly modelLabel: string;
  readonly analysedAt: string;
}

export interface AnalysisApiResponse {
  readonly id: string;
  readonly metadata: AnalysisMetadata;
  readonly sourceRequest: string;
  readonly summary: string;
  readonly confirmed: readonly ConfirmedRequirement[];
  readonly unclear: readonly UnclearRequirement[];
  readonly missing: readonly MissingRequirement[];
  readonly clarificationQuestions: readonly ClarificationQuestion[];
  readonly deliverables: readonly Deliverable[];
  readonly brief: ProjectBrief;
  readonly qualityMetrics?: AnalysisQualityMetrics | null;
}

export interface AnalysisResult {
  readonly id: string;
  readonly mode: AnalysisMode;
  readonly isSampleData: boolean;
  readonly providerName?: string;
  readonly modelLabel: string;
  readonly analysedAt: string;
  readonly sourceRequest: string;
  readonly summary: string;
  readonly confirmed: readonly ConfirmedRequirement[];
  readonly unclear: readonly UnclearRequirement[];
  readonly missing: readonly MissingRequirement[];
  readonly clarificationQuestions: readonly ClarificationQuestion[];
  readonly deliverables: readonly Deliverable[];
  readonly brief?: ProjectBrief;
  readonly qualityMetrics?: AnalysisQualityMetrics | null;
}

export type AnalysisErrorCode =
  | "DEMO_SAMPLE_ONLY"
  | "VALIDATION_ERROR"
  | "REQUEST_TOO_LARGE"
  | "NETWORK_ERROR"
  | "REQUEST_TIMEOUT"
  | "PROVIDER_ERROR"
  | "UNEXPECTED_ERROR";

export interface AnalysisError {
  readonly code: AnalysisErrorCode;
  readonly title: string;
  readonly message: string;
}
