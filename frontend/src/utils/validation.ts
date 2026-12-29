import { REQUEST_LIMITS } from "../config/appConfig";

export interface ValidationResult {
  readonly isValid: boolean;
  readonly errorMessage: string | null;
}

export function validateClientRequest(rawInput: string): ValidationResult {
  const trimmed = rawInput.trim();

  if (trimmed.length === 0) {
    return {
      isValid: false,
      errorMessage: "Enter a client request before running an analysis.",
    };
  }

  if (trimmed.length < REQUEST_LIMITS.minCharacters) {
    return {
      isValid: false,
      errorMessage: `Please enter at least ${REQUEST_LIMITS.minCharacters} characters so there is enough context to review.`,
    };
  }

  if (rawInput.length > REQUEST_LIMITS.maxCharacters) {
    return {
      isValid: false,
      errorMessage: `Client request exceeds the ${REQUEST_LIMITS.maxCharacters.toLocaleString()}-character limit. Please shorten it and try again.`,
    };
  }

  return { isValid: true, errorMessage: null };
}

export function isNearCharacterLimit(length: number): boolean {
  return (
    length >= REQUEST_LIMITS.maxCharacters * REQUEST_LIMITS.warningThresholdRatio
  );
}
