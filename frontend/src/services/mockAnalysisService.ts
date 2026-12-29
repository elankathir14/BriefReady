import { UI_TIMINGS } from "../config/appConfig";
import {
  SAMPLE_ANALYSIS_RESULT,
  SAMPLE_CLIENT_REQUEST,
} from "../mocks/sampleAnalysis";
import type { AnalysisError, AnalysisResult } from "../types/analysis";
import type { AnalysisService } from "./analysisService";

export class MockAnalysisError extends Error {
  readonly details: AnalysisError;

  constructor(details: AnalysisError) {
    super(details.message);
    this.name = "MockAnalysisError";
    this.details = details;
  }
}

export function normalizeRequestForComparison(text: string): string {
  return text.trim().replace(/\s+/g, " ").replace(/\.$/, "").toLowerCase();
}

export function isSampleClientRequest(requestText: string): boolean {
  return (
    normalizeRequestForComparison(requestText) ===
    normalizeRequestForComparison(SAMPLE_CLIENT_REQUEST)
  );
}

function waitWithAbort(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException("Analysis cancelled.", "AbortError"));
      return;
    }

    const timerId = window.setTimeout(() => {
      cleanup();
      resolve();
    }, ms);

    const onAbort = () => {
      window.clearTimeout(timerId);
      cleanup();
      reject(new DOMException("Analysis cancelled.", "AbortError"));
    };

    const cleanup = () => {
      signal?.removeEventListener("abort", onAbort);
    };

    signal?.addEventListener("abort", onAbort, { once: true });
  });
}

export class MockAnalysisService implements AnalysisService {
  readonly mode = "mock" as const;

  async analyseRequest(
    requestText: string,
    signal?: AbortSignal
  ): Promise<AnalysisResult> {
    await waitWithAbort(UI_TIMINGS.mockAnalysisDelayMs, signal);

    if (!isSampleClientRequest(requestText)) {
      throw new MockAnalysisError({
        code: "DEMO_SAMPLE_ONLY",
        title: "Live AI analysis is not enabled yet",
        message:
          "Phase 2 runs in sample mock mode and will not fabricate analysis for custom client requests. Click 'Load Example' to inspect the verified demonstration dataset, or wait for Phase 3 Google Gemini integration.",
      });
    }

    return {
      ...SAMPLE_ANALYSIS_RESULT,
      sourceRequest: requestText.trim(),
      analysedAt: new Date().toISOString(),
    };
  }
}

export const defaultAnalysisService: AnalysisService = new MockAnalysisService();
