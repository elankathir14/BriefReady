# BriefReady AI

**Good projects start with a clear brief.**

BriefReady AI transforms vague, incomplete, and unstructured client requests into clear, evidence-backed, editable project briefs—separating explicitly stated requirements from ambiguity and missing details instead of inventing scope.

## Problem & Solution

Client requests rarely arrive ready for estimation (for example: *"Build a modern website quickly with a contact page."*). Treating casual wording as confirmed scope causes rework, budget disputes, and missed deadlines.

BriefReady AI enforces **evidence over assumptions**:
- **Confirmed** requirements must cite exact verbatim quotations from the original client message.
- **Unclear** items quote subjective/vague wording and explain what needs clarification.
- **Missing** items never contain fabricated evidence and stay marked `TBD — awaiting client clarification`.
- **Deliverables** separate agreed `confirmed` scope from `pending_clarification` sub-features.
- **User edits** never overwrite the original evidence-backed analysis.

## Implemented Features

- **Editorial Landing Page**: Dedicated product-focused landing page with live-typed sample preview, problem breakdown, 3-step workflow, evidence differentiator, and minimal footer.
- **Analysis Workspace**: Input validation (`10–4,000` chars), live `/api/v1/health` indicator, empty/loading/error/success states, duplicate-submission guard, summary metrics, and deterministic **Brief Completeness Score** (`0–100`, not an AI accuracy claim).
- **Live Gemini AI Provider (`ANALYSIS_PROVIDER=gemini`)**: Single-call structured extraction via official `google-genai` SDK (`gemini-3.5-flash-lite` default), nonce-fenced untrusted-data framing, cached client reuse, bounded retries on transient failures, and a hard `40s` overall backend deadline aligned to the frontend's `45s` timeout.
- **Explicit Mock Mode (`ANALYSIS_PROVIDER=mock`)**: Deterministic demonstration provider supporting only `"Build a modern website quickly with a contact page."` (unsupported inputs return HTTP `422` `DEMO_SAMPLE_ONLY`). Never silently falls back to mock when the backend fails.
- **Deterministic Specialist Pipeline** (`backend/app/services/specialists/`): Post-processes single-call output to deduplicate/normalize requirements, detect missed vague terms verbatim, identify omitted gaps, group/deduplicate/generate clarification questions, and promote only explicit core deliverables to `confirmed`.
- **Evidence & Consistency Validator**: Checks verbatim substring matching, optional offsets, unique IDs, question/deliverable references, contradictory classifications, vague-only confirmed quotes, and unmentioned budgets/durations/technologies.
- **Editable Project Brief & Exports**: Edit title, overview, objectives, scope, deliverables, unresolved items, constraints, budget, timeline, pages, content ownership, acceptance criteria, clarification questions, and notes; copy brief/questions/deliverables; download `.md`/`.txt`; open HTML-escaped **Print / Save as PDF** view.
- **Opt-In Saved Briefs**: Explicit browser `localStorage` saving only when clicked (open, rename, delete, clear all with confirmations, corruption handling, and shared-device warning).
- **Security Hardening**: Pure ASGI `64 KiB` body-size cap (`413`), sliding-window in-memory rate limiter (`10 req / 60s`, ignoring spoofed `X-Forwarded-For`), bounded concurrency semaphore (`4`), explicit CORS, baseline security headers, and `Cache-Control: no-store` on `/api/v1/*`.

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, Vite 6, TypeScript (strict), Tailwind CSS v4 |
| Backend | Python 3.11+, FastAPI, Uvicorn, Pydantic v2, pydantic-settings |
| AI | Google Gemini API via official `google-genai` SDK (`gemini-3.5-flash-lite`) |
| Testing | pytest, httpx (`TestClient`), TypeScript compiler, Vite build |
| Deployment Configs | Render (`render.yaml`, `backend/runtime.txt`) & Vercel (`frontend/vercel.json`) |

## Architecture & Repository Structure

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for HLD/LLD, data flow, SOLID compliance, security trade-offs, and the completeness formula. See [docs/HACKATHON_DEMO_GUIDE.md](docs/HACKATHON_DEMO_GUIDE.md) for the pitch and demo walkthrough.

```text
BriefReady/
├── .env.example                 # Shared env template (zero real keys)
├── .gitignore                   # Excludes .env, *.tsbuildinfo, node_modules, .venv, caches
├── render.yaml                  # Render free-tier web service blueprint
├── docs/
│   ├── ARCHITECTURE.md
│   └── HACKATHON_DEMO_GUIDE.md
├── frontend/
│   ├── vercel.json              # Vercel SPA rewrites & security headers
│   └── src/
│       ├── components/          # layout/ and ui/ primitives
│       ├── config/              # appConfig.ts (API v1 prefix, limits, 45s timeout), classificationMeta.ts
│       ├── features/            # landing/, analysis/, brief/, saved/, guide/
│       ├── mocks/               # Offline sample dataset for landing preview & tests
│       ├── services/            # api.ts, analysisService.ts, httpAnalysisService.ts, mockAnalysisService.ts
│       ├── types/               # Strict TypeScript contracts
│       └── utils/               # validation, metrics, briefBuilder, briefExport, formatters
└── backend/
    ├── runtime.txt              # python-3.11.9
    ├── requirements.txt         # Production deps (fastapi, uvicorn, pydantic, pydantic-settings, google-genai)
    ├── requirements-dev.txt     # Test deps (pytest, httpx)
    ├── app/
    │   ├── config.py, dependencies.py, main.py
    │   ├── core/                # exceptions, exception_handlers, rate_limiter
    │   ├── schemas/             # common, health, errors, requirement, brief, analysis
    │   ├── providers/           # base Protocol, mock_provider, gemini_provider
    │   ├── services/            # analysis_service, evidence_validator, analysis_orchestrator, specialists/
    │   └── routes/              # health.py, analyses.py
    └── tests/                   # 65 automated tests + 12-scenario evaluation dataset
```

## Local Setup & Execution

### 1. Environment Configuration

```powershell
Copy-Item .env.example .env
```

Key settings (never commit `.env` or prefix secret keys with `VITE_`):

```env
ANALYSIS_PROVIDER=gemini           # or 'mock' for offline demo request only
GEMINI_API_KEY=your_key_here       # backend only
GEMINI_MODEL=gemini-3.5-flash-lite
GEMINI_TIMEOUT_SECONDS=25
GEMINI_TOTAL_DEADLINE_SECONDS=40
GEMINI_MAX_RETRIES=2
GEMINI_RETRY_BACKOFF_SECONDS=0.5
RATE_LIMIT_ENABLED=true
RATE_LIMIT_MAX_REQUESTS=10
RATE_LIMIT_WINDOW_SECONDS=60
MAX_CONCURRENT_ANALYSES=4
VITE_API_BASE_URL=http://127.0.0.1:8000
```

### 2. Backend

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt -r requirements-dev.txt
.\.venv\Scripts\uvicorn.exe app.main:app --reload --host 127.0.0.1 --port 8000
```

### 3. Frontend

```powershell
cd frontend
npm install
npm run dev
```

Open http://localhost:5173/.

## API Summary

Base URL: `http://127.0.0.1:8000/api/v1` (Swagger: `/docs`, ReDoc: `/redoc`)

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/` | Service discovery |
| `GET` | `/api/v1/health` | Health check (`200`) |
| `POST` | `/api/v1/analyses` | Validate & analyse a client request (`200`, `413`, `422`, `429`, `502`, `503`, `504`, `500`) |

## Testing & Verification

```powershell
# Backend (65 deterministic tests; no Gemini key required)
backend\.venv\Scripts\python.exe -m pytest backend\tests -v

# Frontend type check & production build
cd frontend
npm run typecheck
npm run build
```

Actual verified results on the latest commit:
- **Backend `pytest`**: `65 passed, 1 warning` (accepted non-blocking Starlette `httpx` vs `httpx2` deprecation warning).
- **Frontend**: `tsc -b --noEmit` & `vite build` passed (`77 modules transformed`).
- **Live Gemini evaluations** (`gemini-3.5-flash-lite`, measured wall-clock):
  - Phase 4 (3 requests): `14.6s` (e-commerce), `8.6s` (college attendance), `20.1s` (portfolio).
  - Phase 5 (5 requests): `6.2s`, `2.8s`, `10.7s` (after 1 retry); 2 requests hit upstream Google `503` high-demand spikes.
  - Phase 8 subset: `eval-09-ambiguous` (`11.1s`, `0` confirmed, score `4/100`), `eval-10-detailed` (`8.7s`, `5` confirmed, score `100/100`), `eval-12-prompt-injection` (`14.3s`, recovered after 2 retries, confirmed only `Contact Page`, no leak).
- **Browser visual / E2E verification**: Pending (Chrome DevTools remote debugging was unavailable in this environment).

## Deployment Instructions (Render + Vercel)

*Deployment status: **Configs ready & pushed; live deployments pending account access** (no Render CLI/MCP attached; Vercel MCP returned `403 forbidden` on project creation).*

### Backend on Render (Free Tier)
1. Sign in at Render → **New → Blueprint** → select `elankathir14/BriefReady` (reads [render.yaml](render.yaml)).
2. Set secret/environment variables:
   - `GEMINI_API_KEY` = your Google AI Studio / Cloud key (rotate if previously pasted into `.env.example`).
   - `CORS_ORIGINS` = your Vercel production URL (e.g. `https://your-app.vercel.app`).
3. Deploy and verify `https://<your-render-service>.onrender.com/api/v1/health`.

### Frontend on Vercel (Hobby Free Tier)
1. Import `elankathir14/BriefReady` in Vercel.
2. Set **Root Directory** to `frontend` (uses [frontend/vercel.json](frontend/vercel.json)).
3. Add env var `VITE_API_BASE_URL` = `https://<your-render-service>.onrender.com` (no trailing slash).
4. Deploy and update Render's `CORS_ORIGINS` with the final Vercel URL, then test one live analysis.

*(Free-tier note: Render free services sleep when idle and take ~30–60s on cold start; Gemini API free-tier quotas and transient `503` spikes can occur.)*

## Security, Privacy & Known Limitations

- Never commit `.env` or put real keys in `.env.example` or `VITE_*` variables.
- Raw client requests are never logged or stored automatically on the server.
- In-memory rate limiting resets on restart and is single-instance only; behind a reverse proxy, trusted-proxy handling should be configured before public scale-out.
- Prompt-injection defenses reduce risk but cannot be claimed absolute.
- Live browser visual/E2E verification and production Render/Vercel deployment remain pending manual steps.

## Manual Browser Acceptance Checklist

1. Landing page loads cleanly on desktop (`1280px`) and mobile (`390px`) with no horizontal overflow.
2. Header CTAs, `#how-it-works`, `#features`, and `Open Workspace` navigate cleanly.
3. Workspace header badge reflects live `/api/v1/health` status (`API online · v0.1.0`).
4. Empty/short/oversized inputs display accessible inline errors.
5. `Load Example` → `Analyse Request` works in both mock and live Gemini modes; custom requests work in live mode and return `DEMO_SAMPLE_ONLY` in mock mode.
6. Confirmed/Unclear/Missing lists, verbatim quotes, completeness score, grouped questions, and confirmed-vs-pending deliverables render cleanly.
7. Editing the brief marks it *User-edited*, preserves original source text, and exports accurately via Copy, `.md`, `.txt`, and Print/PDF.
8. `Saved Briefs` saves only on click, reopens edited brief, renames, deletes, and clears all with confirmations.
9. Keyboard navigation (`Tab`, `Enter`, `Escape` on mobile drawer) shows visible focus outlines and zero console errors.

## Repository Maintainer

**Elankathir K** — [@elankathir14](https://github.com/elankathir14) (B.Tech — Artificial Intelligence and Data Science)
