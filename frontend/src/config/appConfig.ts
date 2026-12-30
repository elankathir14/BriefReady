export const APP_CONFIG = {
  name: "BriefReady AI",
  tagline:
    "Turn messy client messages into clear requirements, better questions, and a project plan you can trust.",
  shortDescription:
    "Structured client-request analysis and editable project briefs built around source evidence.",
  phaseLabel: "Preview mode",
} as const;

export const API_CONFIG = {
  baseUrl: (import.meta.env.VITE_API_BASE_URL || "http://localhost:8000").replace(
    /\/+$/,
    ""
  ),
  v1Prefix: "/api/v1",
  requestTimeoutMs: 45000,
} as const;

export const REQUEST_LIMITS = {
  minCharacters: 10,
  maxCharacters: 4000,
  warningThresholdRatio: 0.85,
} as const;

export const UI_TIMINGS = {
  mockAnalysisDelayMs: 650,
  toastDurationMs: 3500,
} as const;
