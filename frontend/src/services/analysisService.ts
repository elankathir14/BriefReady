import type { AnalysisResult } from "../types/analysis";

export interface AnalysisService {
  readonly mode: "mock" | "live";
  analyseRequest(
    requestText: string,
    signal?: AbortSignal
  ): Promise<AnalysisResult>;
}
