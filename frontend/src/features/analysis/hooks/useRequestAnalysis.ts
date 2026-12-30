import { useCallback, useEffect, useRef, useState } from "react";
import { SAMPLE_CLIENT_REQUEST } from "../../../mocks/sampleAnalysis";
import {
  AnalysisServiceError,
  type AnalysisService,
} from "../../../services/analysisService";
import type {
  AnalysisError,
  AnalysisResult,
  Deliverable,
} from "../../../types/analysis";
import { validateClientRequest } from "../../../utils/validation";

export type AnalysisStatus = "idle" | "loading" | "success" | "error";

export function useRequestAnalysis(service: AnalysisService) {
  const [requestText, setRequestTextState] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);
  const [status, setStatus] = useState<AnalysisStatus>("idle");
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<AnalysisError | null>(null);
  const [deliverables, setDeliverables] = useState<Deliverable[]>([]);
  const abortControllerRef = useRef<AbortController | null>(null);
  const inFlightRef = useRef(false);

  const cancelInFlight = useCallback(() => {
    inFlightRef.current = false;
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
  }, []);

  useEffect(() => cancelInFlight, [cancelInFlight]);

  const setRequestText = useCallback((value: string) => {
    setRequestTextState(value);
    setValidationError((current) => {
      if (!current) return null;
      return validateClientRequest(value).errorMessage;
    });
  }, []);

  const loadExample = useCallback(() => {
    cancelInFlight();
    setRequestTextState(SAMPLE_CLIENT_REQUEST);
    setValidationError(null);
    setError(null);
    setStatus((current) => (current === "error" || current === "loading" ? "idle" : current));
  }, [cancelInFlight]);

  const clearAll = useCallback(() => {
    cancelInFlight();
    setRequestTextState("");
    setValidationError(null);
    setError(null);
    setResult(null);
    setDeliverables([]);
    setStatus("idle");
  }, [cancelInFlight]);

  const analyse = useCallback(
    async (textOverride?: string) => {
      if (inFlightRef.current) {
        return false;
      }
      const targetText = textOverride ?? requestText;
      const validation = validateClientRequest(targetText);
      if (!validation.isValid) {
        setValidationError(validation.errorMessage);
        return false;
      }

      cancelInFlight();
      const controller = new AbortController();
      abortControllerRef.current = controller;
      inFlightRef.current = true;

      setValidationError(null);
      setError(null);
      setStatus("loading");

      try {
        const analysis = await service.analyseRequest(
          targetText,
          controller.signal
        );
        if (controller.signal.aborted) return false;
        setResult(analysis);
        setDeliverables(analysis.deliverables.map((item) => ({ ...item })));
        setStatus("success");
        return true;
      } catch (err: unknown) {
        if (controller.signal.aborted) return false;
        if (err instanceof DOMException && err.name === "AbortError") {
          return false;
        }

        if (err instanceof AnalysisServiceError) {
          setError(err.details);
        } else {
          setError({
            code: "UNEXPECTED_ERROR",
            title: "Analysis could not be completed",
            message:
              err instanceof Error
                ? err.message
                : "An unexpected error occurred while running the analysis.",
          });
        }
        setResult(null);
        setDeliverables([]);
        setStatus("error");
        return false;
      } finally {
        if (abortControllerRef.current === controller) {
          abortControllerRef.current = null;
          inFlightRef.current = false;
        }
      }
    },
    [cancelInFlight, requestText, service]
  );

  const toggleDeliverable = useCallback((deliverableId: string) => {
    setDeliverables((current) =>
      current.map((item) =>
        item.id === deliverableId && item.basis === "confirmed"
          ? { ...item, completed: !item.completed }
          : item
      )
    );
  }, []);

  const resetDeliverableChecks = useCallback(() => {
    setDeliverables((current) =>
      current.map((item) => ({ ...item, completed: false }))
    );
  }, []);

  const hydrateAnalysis = useCallback(
    (savedResult: AnalysisResult, savedDeliverables: readonly Deliverable[]) => {
      cancelInFlight();
      setRequestTextState(savedResult.sourceRequest);
      setValidationError(null);
      setError(null);
      setResult(savedResult);
      setDeliverables(savedDeliverables.map((item) => ({ ...item })));
      setStatus("success");
    },
    [cancelInFlight]
  );

  return {
    requestText,
    validationError,
    status,
    result,
    error,
    deliverables,
    serviceMode: service.mode,
    setRequestText,
    loadExample,
    clearAll,
    analyse,
    toggleDeliverable,
    resetDeliverableChecks,
    hydrateAnalysis,
  };
}
