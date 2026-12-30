import { API_CONFIG } from "../config/appConfig";
import type { HealthResponse } from "../types/api";

export type { HealthResponse };

export const API_V1_PREFIX = API_CONFIG.v1Prefix;
export const API_V1_BASE_URL = `${API_CONFIG.baseUrl}${API_V1_PREFIX}`;

export async function fetchHealth(signal?: AbortSignal): Promise<HealthResponse> {
  const response = await fetch(`${API_V1_BASE_URL}/health`, { signal });
  if (!response.ok) {
    throw new Error(`Health check failed with status ${response.status}`);
  }
  return response.json() as Promise<HealthResponse>;
}
