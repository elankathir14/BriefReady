# BriefReady AI

> **Turn vague client requests into clear, actionable project plans.**

BriefReady AI analyzes unstructured client requests and converts them into structured, editable project briefs while strictly separating verified facts from assumptions.

## Current Status

**Phase 0 — Initial project setup complete.**
The frontend and backend skeletons are wired up with a versioned `/api/v1/health` check endpoint. **AI analysis with Google Gemini is not implemented yet.**

## Planned Core Principles

1. Never present assumptions as confirmed requirements.
2. Classify extracted information as **Confirmed**, **Unclear**, or **Missing**.
3. Require supporting evidence from the original client message for every **Confirmed** requirement.
4. Detect vague terms and missing project details.
5. Generate useful clarification questions.
6. Generate an editable project brief.

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React, Vite, TypeScript, Tailwind CSS (v4) |
| Backend | Python 3.11+, FastAPI, Uvicorn |
| Validation & Config | Pydantic, pydantic-settings |
| AI (next phase) | Google Gemini API *(not yet installed or implemented)* |

## Project Structure

```text
BriefReady/
├── .env.example              # Shared environment variable template (no real keys)
├── .gitignore                # Git ignore rules for Node, Python, envs, IDEs, and OS
├── README.md                 # Project overview, setup, and run instructions
├── frontend/                 # React + Vite + TypeScript + Tailwind CSS app
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   ├── tsconfig.app.json
│   ├── tsconfig.node.json
│   ├── vite.config.ts        # Loads root .env (only VITE_* vars reach the browser)
│   └── src/
│       ├── main.tsx
│       ├── index.css         # Tailwind CSS import
│       ├── vite-env.d.ts     # Vite env type definitions
│       ├── App.tsx           # Initial shell with live backend health status
│       ├── components/       # Future UI components
│       ├── services/
│       │   └── api.ts        # Typed API helper for /api/v1/health
│       └── types/            # Future TypeScript domain types
└── backend/                  # Python + FastAPI + Pydantic API
    ├── requirements.txt      # Minimal backend dependencies
    └── app/
        ├── __init__.py
        ├── main.py           # FastAPI app, CORS middleware, router registration
        ├── config.py         # Pydantic settings loader (reads root .env, defines API v1 prefix)
        ├── routes/
        │   ├── __init__.py
        │   └── health.py     # GET /api/v1/health endpoint (mounted under /api/v1)
        ├── schemas/
        │   ├── __init__.py
        │   └── health.py     # HealthResponse Pydantic schema
        └── services/
            └── __init__.py   # Reserved for future AI/analysis services
```

## Local Setup

### Prerequisites

- **Node.js** (LTS recommended; tested with v26.14.0) and **npm**
- **Python 3.11+**

### 1. Environment Variables

Copy `.env.example` to `.env` in the project root (optional for the health check since defaults are provided, required once Gemini integration is added):

**PowerShell:**
```powershell
Copy-Item .env.example .env
```

**macOS / Linux:**
```bash
cp .env.example .env
```

- Keep `GEMINI_API_KEY` blank for now — never commit `.env` or add real API keys to `.env.example`.
- Only variables prefixed with `VITE_` are exposed to the frontend browser bundle.

### 2. Backend Setup (FastAPI)

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

*(On macOS / Linux, activate with `source .venv/bin/activate`.)*

### 3. Frontend Setup (React + Vite + TypeScript)

```powershell
cd frontend
npm install
```

## Running Locally

Open **two terminals** from the project root.

### Terminal 1 — Start the Backend

```powershell
cd backend
.\.venv\Scripts\Activate.ps1
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

- API root: http://127.0.0.1:8000/
- Health check: http://127.0.0.1:8000/api/v1/health
- Interactive API docs (Swagger UI): http://127.0.0.1:8000/docs

### Terminal 2 — Start the Frontend

```powershell
cd frontend
npm run dev
```

- Web app: http://localhost:5173/

When both servers are running, the header status badge on the web app will show **API online · v0.1.0**.

## Useful Frontend Scripts

Run from `frontend/`:

- `npm run dev` — Start the Vite development server
- `npm run typecheck` — Run TypeScript type checking (`tsc -b --noEmit`)
- `npm run build` — Type check and build the production bundle into `frontend/dist/`
- `npm run preview` — Preview the production build locally

## Notes

- Because this folder sits under OneDrive, syncing large generated directories (`frontend/node_modules` and `backend/.venv`) can slow down sync or file operations. Consider pausing OneDrive sync for those folders or storing the repo outside OneDrive if installs feel slow.
- On Windows PowerShell, if `Activate.ps1` is blocked by execution policy, you can invoke the venv executables directly (for example, `.\.venv\Scripts\python.exe -m pip install -r requirements.txt` and `.\.venv\Scripts\uvicorn.exe app.main:app --reload`).
