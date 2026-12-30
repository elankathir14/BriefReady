import type { AnalysisError, AnalysisResult } from "../types/analysis";

export type AnalysisServiceMode = "api" | "mock";

export class AnalysisServiceError extends Error {
  readonly details: AnalysisError;

  constructor(details: AnalysisError) {
    super(details.message);
    this.name = "AnalysisServiceError";
    this.details = details;
  }
}

export interface AnalysisService {
  readonly mode: AnalysisServiceMode;
  analyseRequest(
    requestText: string,
    signal?: AbortSignal
  ): Promise<AnalysisResult>;
}
