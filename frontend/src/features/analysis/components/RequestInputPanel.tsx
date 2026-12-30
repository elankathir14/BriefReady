import type { RefObject } from "react";
import { REQUEST_LIMITS } from "../../../config/appConfig";
import { Button } from "../../../components/ui/Button";
import {
  FileTextIcon,
  InfoIcon,
  TrashIcon,
  XCircleIcon,
} from "../../../components/ui/Icons";
import type { AnalysisMode } from "../../../types/analysis";
import type { AnalysisServiceMode } from "../../../services/analysisService";

import { isNearCharacterLimit } from "../../../utils/validation";

interface RequestInputPanelProps {
  requestText: string;
  validationError: string | null;
  isLoading: boolean;
  serviceMode: AnalysisServiceMode;
  lastResultMode?: AnalysisMode;
  lastProviderLabel?: string;
  textareaRef: RefObject<HTMLTextAreaElement | null>;
  onChangeText: (value: string) => void;
  onAnalyse: () => void;
  onClear: () => void;
  onLoadExample: () => void;
}

export function RequestInputPanel({
  requestText,
  validationError,
  isLoading,
  serviceMode,
  lastResultMode,
  lastProviderLabel,
  textareaRef,
  onChangeText,
  onAnalyse,
  onClear,
  onLoadExample,
}: RequestInputPanelProps) {
  const characterCount = requestText.length;
  const isOverLimit = characterCount > REQUEST_LIMITS.maxCharacters;
  const isNearLimit = !isOverLimit && isNearCharacterLimit(characterCount);

  const counterClassName = isOverLimit
    ? "text-missing-text"
    : isNearLimit
      ? "text-unclear-text"
      : "text-text-muted";

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onAnalyse();
  };

  return (
    <section aria-labelledby="workspace-heading" className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1
            id="workspace-heading"
            className="text-2xl font-semibold tracking-[-0.02em] text-text-primary sm:text-[1.75rem]"
          >
            New request review
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-text-secondary">
            Paste the client message verbatim so confirmed items can cite direct
            quotes and vague phrasing stays flagged.
          </p>
        </div>

        {serviceMode === "mock" || lastResultMode === "mock" ? (
          <span className="inline-flex w-fit items-center gap-1.5 rounded border border-unclear-border bg-unclear-bg px-2.5 py-1 text-[11px] font-medium text-unclear-text">
            <InfoIcon className="h-3.5 w-3.5 text-unclear" />
            <span>
              {serviceMode === "mock"
                ? "Offline mock mode · Sample data only"
                : `Mock provider active${lastProviderLabel ? ` · ${lastProviderLabel}` : ""}`}
            </span>
          </span>
        ) : lastResultMode === "live" ? (
          <span className="inline-flex w-fit items-center gap-1.5 rounded border border-confirmed-border bg-confirmed-bg px-2.5 py-1 text-[11px] font-medium text-confirmed-text">
            <InfoIcon className="h-3.5 w-3.5 text-confirmed" />
            <span>
              Live AI{lastProviderLabel ? ` · ${lastProviderLabel}` : ""}
            </span>
          </span>
        ) : (
          <span className="inline-flex w-fit items-center gap-1.5 rounded border border-border-strong bg-surface-secondary px-2.5 py-1 text-[11px] font-medium text-text-secondary">
            <InfoIcon className="h-3.5 w-3.5 text-text-muted" />
            <span>FastAPI v1 · Backend provider</span>
          </span>
        )}
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="overflow-hidden rounded-lg border border-border bg-surface"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-surface-secondary/50 px-4 py-2.5">
          <label
            htmlFor="client-request-input"
            className="text-xs font-semibold text-text-primary"
          >
            Client request message
          </label>
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<FileTextIcon className="h-3.5 w-3.5" />}
              onClick={onLoadExample}
              disabled={isLoading}
            >
              Load Example
            </Button>
            <Button
              variant="ghost"
              size="sm"
              leftIcon={<TrashIcon className="h-3.5 w-3.5" />}
              onClick={onClear}
              disabled={isLoading && requestText.length === 0}
            >
              Clear input
            </Button>
          </div>
        </div>

        <div className="p-4">
          <textarea
            ref={textareaRef}
            id="client-request-input"
            name="clientRequest"
            rows={5}
            value={requestText}
            onChange={(event) => onChangeText(event.target.value)}
            placeholder="Paste an unstructured client request here, or click Load Example to inspect the sample breakdown..."
            aria-invalid={Boolean(validationError)}
            aria-describedby="client-request-help client-request-counter client-request-error"
            className={`w-full resize-y rounded-md border bg-canvas/50 px-3.5 py-3 text-sm leading-relaxed text-text-primary placeholder:text-text-muted focus:bg-surface ${
              validationError
                ? "border-missing focus-visible:outline-missing"
                : "border-border focus:border-accent"
            }`}
          />

          <div className="mt-2.5 flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-1">
              <p id="client-request-help" className="text-xs text-text-muted">
                {REQUEST_LIMITS.minCharacters} to{" "}
                {REQUEST_LIMITS.maxCharacters.toLocaleString()} characters.
                Original wording is preserved for evidence quotes.
              </p>

              <div id="client-request-error" aria-live="polite">
                {validationError ? (
                  <p
                    role="alert"
                    className="flex items-center gap-1.5 text-xs font-medium text-missing-text"
                  >
                    <XCircleIcon className="h-3.5 w-3.5 text-missing" />
                    <span>{validationError}</span>
                  </p>
                ) : null}
              </div>
            </div>

            <p
              id="client-request-counter"
              className={`shrink-0 font-mono text-xs tabular-nums ${counterClassName}`}
            >
              {characterCount.toLocaleString()} /{" "}
              {REQUEST_LIMITS.maxCharacters.toLocaleString()}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-border bg-surface-secondary/40 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-text-muted">
            Messages stay in memory only and are analysed by the configured
            backend provider.
          </p>

          <Button
            type="submit"
            variant="primary"
            disabled={isLoading}
            aria-busy={isLoading}
            className="w-full sm:w-auto"
          >
            {isLoading ? "Analysing request..." : "Analyse Request"}
          </Button>
        </div>
      </form>
    </section>
  );
}
