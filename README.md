# BriefReady AI

**Good projects start with a clear brief.**

BriefReady AI turns vague client messages into clear requirements, better questions, and an editable project plan you can trust—separating explicitly stated facts from assumptions and missing information.

![React](https://img.shields.io/badge/React-Frontend-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Python](https://img.shields.io/badge/Python-3776AB?logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?logo=fastapi&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?logo=tailwindcss&logoColor=white)
![Status](https://img.shields.io/badge/Status-Phase_4_Complete-blue)

---

## Current Status

**Phase 4 — Google Gemini AI Integration complete.**

- The frontend communicates with the versioned FastAPI backend (`GET /api/v1/health` and `POST /api/v1/analyses`) with **no silent fallback to mock data**.
- Provider selection is environment-driven via `ANALYSIS_PROVIDER`:
  - `mock` (default): deterministic demonstration provider supporting only `"Build a modern website quickly with a contact page."` (other inputs return HTTP `422` `DEMO_SAMPLE_ONLY`).
  - `gemini`: single-call structured analysis for arbitrary client requests via the official `google-genai` SDK (`GEMINI_API_KEY` and `GEMINI_MODEL=gemini-3.5-flash-lite` required on the backend).
- The multi-stage specialist AI pipeline is planned for Phase 5.

---

## Core Philosophy

> Know what was requested. Not what was assumed.

1. **Evidence over assumptions:** Every `confirmed` requirement requires at least one non-empty verbatim quotation from the original client request.
2. **Clarity over guesswork:** Ambiguous phrasing stays `unclear` with supporting quotes and ambiguity notes until clarified.
3. **Zero fabricated evidence:** `missing` project details are prohibited from carrying evidence at both schema and validation layers.
4. **Human control over automation:** Draft deliverables distinguish `confirmed` scope from `pending_clarification` items, and the structured brief stays editable.

---

## Key Features

| Feature | Description | Status |
| --- | --- | --- |
| Editorial Landing Page | Dedicated landing page with product preview, workflow, and evidence differentiator | Implemented |
| Workspace & Brief Editor | Input validation, summary metrics, evidence view, prioritised questions, deliverables checklist, editable brief, plain-text copy | Implemented |
| Versioned Health API | `GET /api/v1/health` with explicit CORS checks | Implemented |
| Versioned Analysis API | `POST /api/v1/analyses` with Pydantic v2 validation, provider abstraction, orchestrator, and structured errors | Implemented (mock provider) |
| Frontend HTTP Integration | `HttpAnalysisService` calling FastAPI with timeout, network, and error mapping (no silent mock fallback) | Implemented |
| Automated Backend Tests | `pytest` + `TestClient` suite covering health, analyses, validation, contracts, mock provider, and CORS | Implemented |
| Google Gemini API Integration | Single-call structured analysis for arbitrary client requests (`ANALYSIS_PROVIDER=gemini`) | Implemented |
| Specialist AI Analysis Pipeline | Multi-stage specialist extraction/validation services | Planned (Phase 5) |
| Saved Briefs | Opt-in persistent storage | Planned |

---

## Architecture

### Current Phase 3 Flow

```mermaid
flowchart LR
    A[React Frontend] -->|POST /api/v1/analyses| B[FastAPI Route]
    B --> C[AnalysisOrchestrator]
    C --> D[AnalysisProvider Protocol]
    D --> E[MockAnalysisProvider or GeminiAnalysisProvider]
    C --> F[Schema & Evidence Validator]
    F --> A
```

Phase 5 specialist stages (requirement extraction, ambiguity detection, missing-detail detection, clarification generation, evidence verification, and brief synthesis) will plug behind the `AnalysisProvider` / `AnalysisOrchestrator` boundary without changing route handlers or frontend components.

### Project Structure

```text
BriefReady/
├── .env.example                    # Shared environment template (no real keys)
├── .gitignore
├── README.md
├── frontend/                       # React + Vite + TypeScript + Tailwind CSS v4
│   ├── package.json
│   ├── vite.config.ts              # Reads root .env (only VITE_* exposed to browser)
│   └── src/
│       ├── components/             # layout/ and ui/ shared primitives
│       ├── config/                 # appConfig.ts (API_CONFIG.v1Prefix), classificationMeta.ts
│       ├── features/               # landing/, analysis/, brief/, saved/, guide/
│       ├── mocks/                  # Offline sample dataset for landing preview & tests
│       ├── services/               # api.ts, analysisService.ts, httpAnalysisService.ts, mockAnalysisService.ts
│       ├── types/                  # Strict TS contracts aligned to FastAPI schemas
│       ├── utils/                  # Validation, metrics, brief builder, formatters
│       └── App.tsx
└── backend/                        # Python 3.11+ + FastAPI + Pydantic v2
    ├── requirements.txt            # Production dependencies
    ├── requirements-dev.txt        # Test dependencies (pytest, httpx)
    ├── app/
    │   ├── config.py               # Settings (CORS, API prefix, limits, provider selection)
    │   ├── dependencies.py         # FastAPI Depends composition root
    │   ├── main.py                 # App factory, CORS, body-size limit middleware, exception handlers
    │   ├── core/
    │   │   ├── exceptions.py       # AppError hierarchy (DEMO_SAMPLE_ONLY, PROVIDER_*, etc.)
    │   │   └── exception_handlers.py # Global ErrorResponse JSON handlers
    │   ├── schemas/
    │   │   ├── common.py           # CamelModel base (camelCase JSON, snake_case Python)
    │   │   ├── health.py           # HealthResponse
    │   │   ├── errors.py           # ErrorDetail, ErrorResponse
    │   │   ├── requirement.py      # Requirement discriminated union, Evidence, Questions, Deliverables
    │   │   ├── brief.py            # ProjectBrief
    │   │   └── analysis.py         # AnalysisMode, AnalysisMetadata, AnalysisRequest, AnalysisResponse
    │   ├── providers/
    │   │   ├── base.py             # AnalysisProvider Protocol
    │   │   ├── gemini_provider.py  # Single-call google-genai adapter (timeouts, retries, untrusted-data framing)
    │   │   └── mock_provider.py    # Deterministic demo provider with verbatim span extraction
    │   ├── services/
    │   │   ├── analysis_service.py # Evidence/consistency validator & draft brief builder
    │   │   └── analysis_orchestrator.py # Provider invocation + validation orchestration
    │   └── routes/
    │       ├── health.py           # GET /api/v1/health
    │       └── analyses.py         # POST /api/v1/analyses
    └── tests/
        ├── conftest.py             # Shared TestClient & dependency override helpers
        ├── test_health.py
        ├── test_analyses.py
        ├── test_validation.py
        ├── test_mock_provider.py
        └── test_gemini_provider.py
```

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React, TypeScript, Vite, Tailwind CSS v4 |
| Backend | Python 3.11+, FastAPI, Uvicorn |
| Validation & Config | Pydantic v2, pydantic-settings |
| Testing | pytest, httpx (`TestClient`) |
| AI Provider | Google Gemini API via official `google-genai` SDK (`GEMINI_MODEL=gemini-3.5-flash-lite`) |

---

## API Documentation

Base URL: `http://127.0.0.1:8000/api/v1`

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/` | Service metadata and endpoint discovery |
| `GET` | `/api/v1/health` | Backend health check (`200 OK`) |
| `POST` | `/api/v1/analyses` | Validate and analyse a client request (`200 OK` or structured error) |

Interactive docs:
- Swagger UI: http://127.0.0.1:8000/docs
- ReDoc: http://127.0.0.1:8000/redoc

### `POST /api/v1/analyses`

**Request** (`min: 10` trimmed chars, `max: 4,000` raw chars, max body `64 KiB`):

```json
{
  "request": "Build a modern website quickly with a contact page."
}
```

**Success response (`200 OK`, abbreviated):**

```json
{
  "id": "sample-modern-website-001",
  "metadata": {
    "mode": "mock",
    "isSampleData": true,
    "providerName": "mock",
    "modelLabel": "Sample mock dataset (no AI model called)",
    "analysedAt": "2026-12-30T14:00:00Z"
  },
  "sourceRequest": "Build a modern website quickly with a contact page.",
  "summary": "The request establishes two confirmed scope items...",
  "confirmed": [
    {
      "id": "req-confirmed-website",
      "classification": "confirmed",
      "category": "Scope",
      "title": "Website development",
      "description": "The project requires designing and building a website.",
      "evidence": [
        {
          "id": "ev-website-1",
          "quote": "Build a modern website",
          "note": "Directly states the core deliverable is a website."
        }
      ]
    }
  ],
  "unclear": [],
  "missing": [],
  "clarificationQuestions": [],
  "deliverables": [],
  "brief": {
    "title": "Website development & Contact page (Draft)",
    "summary": "Draft brief generated from the explicitly confirmed requirements...",
    "confirmedScope": ["Website development", "Contact page"],
    "itemsNeedingClarification": [],
    "budget": "TBD — awaiting client clarification",
    "timeline": "TBD — awaiting client clarification",
    "pageCount": "TBD — awaiting client clarification",
    "contentResponsibilities": "TBD — awaiting client clarification",
    "acceptanceCriteria": "TBD — awaiting client clarification",
    "additionalNotes": ""
  }
}
```

**Structured error response (for example, unsupported input in mock mode — `422`):**

```json
{
  "error": {
    "code": "DEMO_SAMPLE_ONLY",
    "message": "The current backend prototype supports the demonstration request only. Live Google Gemini analysis is planned for Phase 4."
  }
}
```

### Mock Provider Limitations

- Only `"Build a modern website quickly with a contact page."` (allowing casing, repeated spaces, and optional trailing period) returns structured demonstration output.
- Any other valid request returns HTTP `422` with `DEMO_SAMPLE_ONLY`.
- Verbatim quotes are sliced directly from the submitted `request` so evidence checks pass across supported variations.

---

## Local Setup & Execution

### Prerequisites

- Node.js (tested with v26.14.0) and npm
- Python 3.11+

### 1. Environment Variables

Copy `.env.example` to `.env` in the project root (optional for mock mode since defaults are provided):

```powershell
Copy-Item .env.example .env
```

*(macOS / Linux: `cp .env.example .env`)*

To enable live Gemini analysis locally, configure these values in your root `.env` (never commit `.env` or prefix secret keys with `VITE_`):

```env
ANALYSIS_PROVIDER=gemini
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-3.5-flash-lite
GEMINI_TIMEOUT_SECONDS=25
GEMINI_TOTAL_DEADLINE_SECONDS=40
GEMINI_MAX_RETRIES=2
GEMINI_RETRY_BACKOFF_SECONDS=0.5
GEMINI_MAX_OUTPUT_TOKENS=4096
```

Keep `ANALYSIS_PROVIDER=mock` if you want deterministic demonstration mode without a Gemini API key.

### 2. Backend Setup & Run (PowerShell)

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
pip install -r requirements-dev.txt   # optional: for running pytest
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

*(If PowerShell blocks `Activate.ps1`, call `.\.venv\Scripts\uvicorn.exe app.main:app --reload --host 127.0.0.1 --port 8000` directly.)*

### 3. Frontend Setup & Run

```powershell
cd frontend
npm install
npm run dev
```

Open http://localhost:5173/, navigate to **Workspace**, click **Load Example**, and click **Analyse Request**.

### 4. Running Tests & Builds

**Backend tests (no Gemini key required):**

```powershell
cd backend
.\.venv\Scripts\python.exe -m pytest -v
```

**Frontend type check & production build:**

```powershell
cd frontend
npm run typecheck
npm run build
```

---

## Security & Privacy

Current Phase 3 safeguards:
- Server-side Pydantic v2 request validation (min/max length, non-blank, `extra="forbid"`, raw text preservation).
- Pure ASGI request body-size limit (`64 KiB`, returning HTTP `413` `REQUEST_TOO_LARGE`).
- Explicit CORS origins (`localhost:5173`, `127.0.0.1:5173`) and restricted methods/headers (`GET`, `POST`, `OPTIONS`).
- Structured error envelopes that never expose stack traces, validation input echoes, credentials, or internal configuration.
- Zero logging of raw client messages and zero automatic persistence in browser or server storage.
- Plain-text React rendering (no `dangerouslySetInnerHTML`).

Remaining security requirements for later phases (input validation alone does not cover these):
- Rate limiting and abuse protection on `POST /api/v1/analyses` before public hosting.
- Authentication / authorization if saved briefs or multi-user workspaces are introduced.
- Prompt-injection defenses, bounded timeouts, retries, and response sanitization for Phase 4 Gemini calls.
- Security headers (CSP, HSTS, `X-Content-Type-Options`) and TLS termination at deployment edge.

---

## Development Roadmap

- [x] Phase 1: Project foundation, `.env.example`, `/api/v1/health`
- [x] Phase 2: Modular frontend foundation, editorial landing page & workspace redesign
- [x] Phase 3: Backend architecture, `POST /api/v1/analyses`, provider/orchestrator, HTTP integration, `pytest` suite
- [x] Phase 4: Google Gemini API single-call integration (`GeminiAnalysisProvider`, retries/timeouts, mocked tests)
- [x] Phase 5: Deterministic specialist analysis pipeline (`services/specialists/`: requirement normalization, ambiguity detection, missing-info gaps, clarification grouping, deliverable classification)
- [x] Phase 6: Strengthened evidence validation (offsets, IDs, contradictions, unsupported claims) & deterministic readiness metrics
- [x] Phase 7: Complete editable brief workspace (readiness indicator, grouped questions, confirmed vs. pending deliverables, Markdown/text/print-PDF export, explicit opt-in Saved Briefs)
- [x] Phase 8: Security hardening (in-memory rate limiting, concurrency cap, security headers, duplicate-submit guard), 65 backend tests & 12-scenario evaluation dataset
- [x] Phase 9: Production deployment configs prepared (`render.yaml`, `backend/runtime.txt`, `frontend/vercel.json`); Vercel frontend & Render backend steps documented
- [ ] Phase 10: Final architecture docs, hackathon demo guide & repository cleanup
- [ ] Live browser & responsive visual verification
- [ ] Opt-in Saved Briefs persistence & authentication (future phase)
- [ ] Production deployment

---

## Future Enhancements

- PDF and DOCX brief export
- Multilingual requirement analysis
- Industry-specific project templates
- Persistent project history
- Collaborative brief editing
- Requirement version comparison
- Client approval workflows
- Project management platform integrations
- Requirement traceability

---

## Use Cases

BriefReady AI is intended for:

- Freelancers preparing client project proposals
- Developers analysing software requirements
- Students planning academic projects
- Hackathon teams defining project scope
- Small software development teams
- Project coordinators managing client expectations
- Agencies preparing structured project documentation

---

## Repository Maintainer

**Elankathir K**

B.Tech — Artificial Intelligence and Data Science

Interested in Artificial Intelligence, Software Engineering, Full-Stack Development, and intelligent automation systems.

GitHub: [@elankathir14](https://github.com/elankathir14)

---

## Feedback

Suggestions, technical feedback, and improvement ideas are welcome through GitHub Issues.

---

<p align="center">
  <strong>BriefReady AI</strong>
  <br/>
  Less guesswork. Better conversations. Clearer projects.
</p>
