# BriefReady AI — Architecture & Technical Design

## 1. Software Requirements & Core Invariants

BriefReady AI converts unstructured client requests into structured, editable project briefs while enforcing strict evidence discipline:

1. Never present assumptions as confirmed requirements.
2. Classify every requirement strictly as `confirmed`, `unclear`, or `missing`.
3. Every `confirmed` requirement must include at least one non-empty verbatim quotation from the original client request.
4. Every `unclear` requirement must quote the ambiguous phrasing and explain why clarification is needed.
5. `missing` items must never carry evidence (enforced at both TypeScript compile time and Pydantic validation time).
6. Deliverables distinguish `confirmed` core scope from `pending_clarification` sub-features.
7. Brief edits never alter the original evidence-backed analysis.
8. Live AI failures never silently fall back to mock data.

## 2. High-Level Design

Modular monolithic architecture with a versioned REST API (`/api/v1`):

```mermaid
flowchart LR
    U[User Browser] --> FE[React + Vite + TS Frontend]
    FE -->|POST /api/v1/analyses| MW[CORS + SecurityHeaders + BodySizeLimit]
    MW --> R[routes/analyses.py]
    R -->|RateLimit + ConcurrencyGuard| O[AnalysisOrchestrator]
    O --> P[AnalysisProvider Protocol]
    P --> M[MockAnalysisProvider]
    P --> G[GeminiAnalysisProvider]
    O --> V1[Pre-Enrichment Evidence Validator]
    O --> S[Deterministic Specialists]
    S --> V2[Post-Enrichment Evidence Validator + Quality Metrics]
    V2 --> FE
```

## 3. Low-Level Backend Modules

| Module | Responsibility |
| --- | --- |
| `app/config.py` | Central `Settings` via `pydantic-settings` (API prefix, request limits, Gemini settings, rate limit, concurrency cap, CORS) |
| `app/dependencies.py` | FastAPI `Depends` composition root; caches `genai.Client` instances via `lru_cache` |
| `app/main.py` | App factory, explicit CORS, `SecurityHeadersMiddleware` (`no-store` on `/api/v1`), `RequestBodySizeLimitMiddleware` (`64 KiB` → `413`), exception handlers |
| `app/core/exceptions.py` | Typed `AppError` hierarchy (`DEMO_SAMPLE_ONLY`, `PROVIDER_INVALID_RESPONSE`, `PROVIDER_TIMEOUT`, `PROVIDER_RATE_LIMITED`, `PROVIDER_UNAVAILABLE`, `RATE_LIMITED`, `SERVER_BUSY`) |
| `app/core/exception_handlers.py` | Global handlers mapping errors to safe `ErrorResponse` JSON (no stack traces, no echoed client inputs) |
| `app/core/rate_limiter.py` | Single-instance sliding-window `InMemoryRateLimiter` + `BoundedSemaphore` `ConcurrencyGuard` |
| `app/schemas/` | `CamelModel` base, `HealthResponse`, `ErrorResponse`, `Requirement` discriminated union, `ProjectBrief`, `AnalysisRequest`, `AnalysisResponse`, `AnalysisQualityMetrics` |
| `app/providers/base.py` | `AnalysisProvider` `Protocol` (`name`, `analyse`) |
| `app/providers/mock_provider.py` | Deterministic demo provider with verbatim span slicing (`DEMO_SAMPLE_ONLY` on arbitrary inputs) |
| `app/providers/gemini_provider.py` | Single-call `google-genai` adapter (`response_schema`, `temperature=0.0`, nonce-fenced untrusted input, bounded retries/deadline) |
| `app/services/specialists/` | Deterministic post-processors: `requirement_extractor`, `ambiguity_detector`, `missing_info_detector`, `clarification_generator`, `deliverable_classifier` |
| `app/services/evidence_validator.py` | Verbatim quote + offset checks, duplicate ID detection, contradiction rejection, unsupported budget/deadline/tech checks, vague-only quote check, deterministic `compute_quality_metrics` |
| `app/services/analysis_orchestrator.py` | Coordinates provider → pre-validation → deterministic specialists → post-validation → completeness metrics |

## 4. API Contracts

- **`GET /`** — Service metadata and versioned endpoint paths.
- **`GET /api/v1/health`** — `{ status, service, version, environment }`.
- **`POST /api/v1/analyses`** — Accepts `{ "request": string }` (`10` trimmed chars min, `4,000` raw chars max, `extra="forbid"`, raw text preserved). Returns camelCase `AnalysisResponse` (`id`, `metadata`, `sourceRequest`, `summary`, `confirmed`, `unclear`, `missing`, `clarificationQuestions`, `deliverables`, `brief`, `qualityMetrics`).
- **Errors** — Always `{ "error": { "code": string, "message": string, "details"?: [...] } }`.

## 5. Deterministic Brief Completeness Score

`qualityMetrics.readinessScore` (`0–100`) measures **brief completeness**, never AI accuracy or probability of project success:

- `+25` if at least one `confirmed` requirement exists
- `+20` if no `missing` or `unclear` item references budget/cost/pricing/commercial
- `+20` if no `missing` or `unclear` item references timeline/deadline/schedule
- `+15` if no `missing` or `unclear` item references acceptance criteria
- `+20` scaled inversely by unresolved clarity items: `round(20 / (1 + unclear_count))`

## 6. SOLID Principles & Design Patterns

- **SRP**: Routes, validation, rate limiting, providers, specialists, evidence validation, and UI hooks each own one focused concern.
- **OCP / Strategy & Adapter**: `AnalysisProvider` (`backend`) and `AnalysisService` (`frontend`) allow swapping mock, Gemini, or future providers without touching routes or UI components.
- **LSP**: Any conforming provider or test double (`MalformedProvider`, `CrashingProvider`, `MockAnalysisProvider`, `GeminiAnalysisProvider`) works transparently inside `AnalysisOrchestrator`.
- **ISP**: Minimal two-member `AnalysisProvider` and `AnalysisService` interfaces.
- **DIP / DI**: FastAPI `Depends` injects provider, rate limiter, concurrency guard, and orchestrator; `App.tsx` injects `httpAnalysisService` into `useRequestAnalysis`.

## 7. Security Architecture & Known Trade-offs

- **Implemented**: Pydantic v2 validation + `extra="forbid"`, `64 KiB` pure ASGI body-size cap (`413`), sliding-window per-peer rate limiter (`10 req / 60s` using direct socket host — ignoring spoofable `X-Forwarded-For`), bounded concurrency semaphore (`4`), nonce-fenced prompt framing for untrusted client text, response-schema constraints, post-generation evidence & claim validator, security headers (`nosniff`, `DENY`, `Referrer-Policy`, `Permissions-Policy`, `Cache-Control: no-store`), zero raw request logging, HTML-escaped print-PDF export, explicit opt-in `localStorage` saves.
- **Documented limitations**:
  - In-memory rate limiter resets on restart and is single-instance only.
  - Behind a reverse proxy, direct socket peer may be the proxy IP (requires trusted proxy configuration before multi-user scaling).
  - Prompt-injection defenses reduce risk but are not mathematically absolute.
  - Exact substring + rule-based tech/budget/duration checks cannot catch every possible subtle semantic paraphrase.

## 8. Performance Trade-offs

- Uses **one** primary structured Gemini API call (`gemini-3.5-flash-lite`) followed by fast sub-millisecond deterministic specialists — avoiding 4x latency and cost multiplication.
- Reuses `genai.Client` connection pools across requests (`lru_cache`).
- Disables hidden SDK retries (`attempts=1`) and enforces a hard `40s` backend overall deadline (`25s` per-attempt timeout, max `2` retries with exponential backoff), aligned below the frontend's `45s` timeout.
- Frontend uses `inFlightRef` to prevent accidental double-submission.

## 9. Testing Strategy

- **Backend (`pytest`, 65 tests)**: Health, CORS, body-size limit, Pydantic validation/discriminated unions, mock provider variations, Gemini mocked SDK tests (retries, `429`, `504`, `401`, deadline, client cache), 5 specialist unit tests, 7 evidence-validator regression tests, rate limiting + spoofed header immunity, concurrency guard, security headers, prompt-injection fencing, and 12 evaluation scenarios.
- **Frontend**: Strict `tsc -b --noEmit`, `vite build`, and targeted `esbuild` + Node unit checks covering `HttpAnalysisService`, validation, metrics, brief building, and export formatting.
- **Live AI evaluation**: Executed separately from deterministic CI tests to avoid unnecessary quota consumption.
