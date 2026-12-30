import { API_CONFIG } from "../config/appConfig";
import type {
  AnalysisApiResponse,
  AnalysisError,
  AnalysisResult,
} from "../types/analysis";
import { AnalysisServiceError, type AnalysisService } from "./analysisService";
import { API_V1_BASE_URL } from "./api";

interface BackendErrorEnvelope {
  error?: {
    code?: unknown;
    message?: unknown;
  };
}

function mapBackendError(status: number, payload: unknown): AnalysisError {
  const envelope =
    typeof payload === "object" && payload !== null
      ? (payload as BackendErrorEnvelope)
      : undefined;
  const code =
    typeof envelope?.error?.code === "string" ? envelope.error.code : undefined;
  const message =
    typeof envelope?.error?.message === "string"
      ? envelope.error.message
      : undefined;

  if (code === "DEMO_SAMPLE_ONLY") {
    return {
      code: "DEMO_SAMPLE_ONLY",
      title: "Live AI analysis is not enabled yet",
      message:
        message ??
        "The current backend prototype supports the demonstration request only. Click 'Load Example' to inspect the sample breakdown.",
    };
  }

  if (code === "VALIDATION_ERROR" || status === 422) {
    return {
      code: "VALIDATION_ERROR",
      title: "Client request could not be validated",
      message: message ?? "Check your request text and try again.",
    };
  }

  if (code === "REQUEST_TOO_LARGE" || status === 413) {
    return {
      code: "REQUEST_TOO_LARGE",
      title: "Request payload too large",
      message:
        message ?? "Please shorten your client request and submit it again.",
    };
  }

  if (
    code === "RATE_LIMITED" ||
    code === "PROVIDER_RATE_LIMITED" ||
    status === 429
  ) {
    return {
      code: "PROVIDER_ERROR",
      title: "Too many analysis requests",
      message:
        message ?? "Please wait a moment before submitting another request.",
    };
  }

  if (
    code === "PROVIDER_INVALID_RESPONSE" ||
    code === "PROVIDER_UNAVAILABLE" ||
    code === "PROVIDER_TIMEOUT" ||
    code === "SERVER_BUSY" ||
    status === 502 ||
    status === 503 ||
    status === 504
  ) {
    return {
      code: "PROVIDER_ERROR",
      title:
        code === "PROVIDER_TIMEOUT" || status === 504
          ? "Analysis provider timed out"
          : "Analysis service unavailable",
      message:
        message ??
        "The backend analysis provider could not complete this request. Please try again later.",
    };
  }

  return {
    code: "UNEXPECTED_ERROR",
    title: "Analysis request failed",
    message:
      message ??
      `The server returned an unexpected error (HTTP ${status}). No mock fallback was applied.`,
  };
}

function mapApiResponseToAnalysisResult(
  payload: unknown
): AnalysisResult {
  if (typeof payload !== "object" || payload === null) {
    throw new AnalysisServiceError({
      code: "PROVIDER_ERROR",
      title: "Invalid server response",
      message: "The backend returned a response that could not be parsed.",
    });
  }

  const data = payload as Partial<AnalysisApiResponse>;
  if (
    typeof data.id !== "string" ||
    !data.metadata ||
    typeof data.sourceRequest !== "string" ||
    typeof data.summary !== "string" ||
    !Array.isArray(data.confirmed) ||
    !Array.isArray(data.unclear) ||
    !Array.isArray(data.missing) ||
    !Array.isArray(data.clarificationQuestions) ||
    !Array.isArray(data.deliverables) ||
    !data.brief
  ) {
    throw new AnalysisServiceError({
      code: "PROVIDER_ERROR",
      title: "Invalid server response",
      message:
        "The backend analysis payload did not match the expected contract.",
    });
  }

  return {
    id: data.id,
    mode: data.metadata.mode,
    isSampleData: data.metadata.isSampleData,
    providerName: data.metadata.providerName,
    modelLabel: data.metadata.modelLabel,
    analysedAt: data.metadata.analysedAt,
    sourceRequest: data.sourceRequest,
    summary: data.summary,
    confirmed: data.confirmed,
    unclear: data.unclear,
    missing: data.missing,
    clarificationQuestions: data.clarificationQuestions,
    deliverables: data.deliverables,
    brief: data.brief,
    qualityMetrics: data.qualityMetrics ?? null,
  };
}

export interface HttpAnalysisServiceOptions {
  readonly baseUrl?: string;
  readonly timeoutMs?: number;
  readonly fetchImpl?: typeof fetch;
}

export class HttpAnalysisService implements AnalysisService {
  readonly mode = "api" as const;
  private readonly endpointUrl: string;
  private readonly timeoutMs: number;
  private readonly fetchImpl: typeof fetch;

  constructor(options: HttpAnalysisServiceOptions = {}) {
    const base = (options.baseUrl ?? API_V1_BASE_URL).replace(/\/+$/, "");
    this.endpointUrl = `${base}/analyses`;
    this.timeoutMs = options.timeoutMs ?? API_CONFIG.requestTimeoutMs;
    this.fetchImpl =
      options.fetchImpl ??
      ((input, init) => globalThis.fetch(input, init));
  }

  async analyseRequest(
    requestText: string,
    signal?: AbortSignal
  ): Promise<AnalysisResult> {
    const controller = new AbortController();
    let timedOut = false;

    const onExternalAbort = () => controller.abort();
    if (signal?.aborted) {
      throw new DOMException("Analysis cancelled.", "AbortError");
    }
    signal?.addEventListener("abort", onExternalAbort, { once: true });

    const timeoutId = globalThis.setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, this.timeoutMs);

    try {
      const response = await this.fetchImpl(this.endpointUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ request: requestText }),
        signal: controller.signal,
      });

      let parsedBody: unknown = null;
      const contentType = response.headers.get("content-type") ?? "";
      if (contentType.includes("application/json")) {
        try {
          parsedBody = await response.json();
        } catch {
          parsedBody = null;
        }
      }

      if (!response.ok) {
        throw new AnalysisServiceError(
          mapBackendError(response.status, parsedBody)
        );
      }

      return mapApiResponseToAnalysisResult(parsedBody);
    } catch (error: unknown) {
      if (error instanceof AnalysisServiceError) {
        throw error;
      }

      if (timedOut) {
        throw new AnalysisServiceError({
          code: "REQUEST_TIMEOUT",
          title: "Analysis request timed out",
          message:
            "The backend did not respond in time. Please verify the API server is running and try again.",
        });
      }

      if (error instanceof DOMException && error.name === "AbortError") {
        throw error;
      }

      const isLikelyNetworkError =
        error instanceof TypeError &&
        /failed to fetch|networkerror|load failed|fetch failed/i.test(
          error.message
        );

      if (isLikelyNetworkError) {
        throw new AnalysisServiceError({
          code: "NETWORK_ERROR",
          title: "Could not reach the backend API",
          message:
            "Ensure the FastAPI server is running on port 8000 and retry. BriefReady AI never silently falls back to mock data when the API fails.",
        });
      }

      throw new AnalysisServiceError({
        code: "UNEXPECTED_ERROR",
        title: "Analysis request could not be sent",
        message:
          error instanceof Error && error.message
            ? error.message
            : "An unexpected client-side error occurred while sending the request.",
      });
    } finally {
      globalThis.clearTimeout(timeoutId);
      signal?.removeEventListener("abort", onExternalAbort);
    }
  }
}

export const httpAnalysisService: AnalysisService = new HttpAnalysisService();
