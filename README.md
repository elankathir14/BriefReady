# BriefReady AI

<<<<<<< HEAD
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
=======
**Good projects start with a clear brief.**

BriefReady AI is an intelligent requirement analysis and project planning platform designed to transform unstructured client requests into clear, actionable, and evidence-backed project briefs.

Built for developers, freelancers, students, and project teams who want to reduce ambiguity before development begins.

![React](https://img.shields.io/badge/React-Frontend-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Python](https://img.shields.io/badge/Python-3776AB?logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?logo=fastapi&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?logo=tailwindcss&logoColor=white)
![Status](https://img.shields.io/badge/Status-In_Development-orange)

---

## Overview

Software projects often begin with incomplete, ambiguous, or poorly structured requirements. Developers are expected to interpret client messages without sufficient information about scope, deadlines, budgets, and expectations.

This creates unnecessary assumptions, communication gaps, scope creep, and development rework.

BriefReady AI addresses this problem by providing a structured requirement analysis workflow that separates explicitly stated requirements from ambiguous instructions and missing information.

Rather than treating assumptions as facts, the platform is designed to make uncertainty visible and help users ask the right questions before starting development.

## Core Philosophy

> Know what was requested. Not what was assumed.

BriefReady AI follows three fundamental principles:

- **Evidence over assumptions:** Confirmed requirements must be supported by the original client request.
- **Clarity over guesswork:** Ambiguous instructions remain unclear until clarified.
- **Human control over automation:** Users review and refine the generated brief before using it.

---

## Key Features

| Feature | Description | Status |
| --- | --- | --- |
| Requirement Classification | Separates confirmed, unclear, and missing requirements | Prototype |
| Evidence Mapping | Connects requirements to supporting source text | Prototype |
| Ambiguity Detection | Identifies instructions requiring clarification | Prototype |
| Missing Information Detection | Highlights unspecified project details | Prototype |
| Clarification Questions | Presents prioritised questions for clients | Prototype |
| Deliverables Checklist | Organises confirmed scope and pending clarifications | Prototype |
| Editable Project Brief | Allows users to review and refine project documentation | Implemented |
| Brief Export | Copies the structured brief as plain text | Implemented |
| Responsive Interface | Supports desktop and mobile-oriented layouts | Implemented |
| Backend Health Monitoring | Displays API availability | Implemented |
| Gemini AI Integration | Enables analysis of arbitrary client requests | Planned |
| Saved Briefs | Supports persistent project brief management | Planned |

The current prototype uses controlled sample data. Real AI-powered analysis is under development.

---

## How It Works

1. Paste an unstructured client request.
2. Analyse the request using the requirement analysis workflow.
3. Identify confirmed, unclear, and missing requirements.
4. Review supporting evidence and clarification questions.
5. Prepare a structured deliverables checklist.
6. Edit and copy the final project brief.

### Example

**Client request**

> Build a modern website quickly with a contact page.

**Confirmed requirements**

| Requirement | Supporting Evidence |
| --- | --- |
| Website development | "Build a modern website" |
| Contact page | "with a contact page" |

**Unclear requirements**

- What does the client mean by a modern design?
- What is the expected completion timeline?

**Missing information**

- Project budget
- Total number of pages
- Content responsibilities
- Acceptance criteria

**Suggested clarification questions**

- What is the expected project budget?
- What is the exact delivery deadline?
- Are there any preferred design references?
- Who will provide website content and images?
- What criteria will determine project completion?

This example demonstrates how BriefReady AI is designed to convert vague instructions into an actionable project brief without introducing unsupported assumptions.

---

## System Architecture

BriefReady AI follows a modular monolithic architecture with clearly separated presentation, application, domain, and infrastructure responsibilities.

### Target Architecture

```mermaid
flowchart TD
    A[User] --> B[React Frontend]
    B --> C[FastAPI REST API v1]
    C --> D[Analysis Orchestrator]

    D --> E[Requirement Extraction]
    E --> F[Ambiguity Detection]
    F --> G[Missing Information Detection]
    G --> H[Clarification Question Generation]

    E -.-> I[Gemini AI Provider]
    F -.-> I
    G -.-> I
    H -.-> I

    H --> J[Evidence and Consistency Validation]
    J --> K[Structured Brief Generator]
    K --> B
    B --> L[Human Review and Editing]
```

The diagram represents the intended complete system architecture. The frontend foundation and backend health API are currently implemented; the AI analysis pipeline is planned.

### Architectural Principles

- Separation of concerns
- Modular monolithic architecture
- Dependency inversion
- Interface-driven development
- Reusable UI components
- Type-safe data contracts
- Versioned REST APIs
- Centralised configuration
- Evidence-backed analysis
- Human-in-the-loop validation

---

## Technology Stack

### Frontend

| Technology | Purpose |
| --- | --- |
| React | Component-based user interface |
| TypeScript | Static typing and data contracts |
| Vite | Development server and production bundling |
| Tailwind CSS v4 | Styling and responsive design |
| React Hooks | State management and application logic |

### Backend

| Technology | Purpose |
| --- | --- |
| Python | Backend application development |
| FastAPI | REST API framework |
| Pydantic | Data validation and schema definition |
| Pydantic Settings | Environment-based configuration |
| Uvicorn | ASGI application server |

### Planned Integrations

| Technology | Purpose |
| --- | --- |
| Google Gemini API | Intelligent requirement analysis |
| PostgreSQL | Future persistent storage |
| Vercel | Frontend deployment |
| Render | Backend deployment |

---
>>>>>>> 98d0e1ec601312fa848223d4c385f519e712faeb

## Project Structure

```text
BriefReady/
<<<<<<< HEAD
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
=======
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── layout/
│   │   │   └── ui/
│   │   ├── config/
│   │   ├── features/
│   │   │   ├── landing/
│   │   │   ├── analysis/
│   │   │   ├── brief/
│   │   │   ├── saved/
│   │   │   └── guide/
│   │   ├── mocks/
│   │   ├── services/
│   │   ├── types/
│   │   ├── utils/
│   │   ├── App.tsx
│   │   ├── index.css
│   │   └── main.tsx
│   ├── package.json
│   └── vite.config.ts
│
├── backend/
│   ├── app/
│   │   ├── routes/
│   │   ├── schemas/
│   │   ├── services/
│   │   ├── config.py
│   │   └── main.py
│   └── requirements.txt
│
├── .env.example
├── .gitignore
└── README.md
```

---

## Getting Started

### Prerequisites

Ensure the following tools are installed:

- Git
- Node.js
- npm
- Python 3.11 or compatible version

### 1. Clone the Repository

```bash
git clone https://github.com/elankathir14/BriefReady.git
cd BriefReady
```

### 2. Configure Environment Variables

Create a local environment file using the provided template.

Windows PowerShell:

>>>>>>> 98d0e1ec601312fa848223d4c385f519e712faeb
```powershell
Copy-Item .env.example .env
```

<<<<<<< HEAD
**macOS / Linux:**
=======
macOS or Linux:

>>>>>>> 98d0e1ec601312fa848223d4c385f519e712faeb
```bash
cp .env.example .env
```

<<<<<<< HEAD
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
=======
A Gemini API key is not required to run the current mock prototype.

Never commit the `.env` file or confidential credentials to version control.

### 3. Backend Setup

Navigate to the backend directory.

```bash
cd backend
python -m venv .venv
```

Activate the virtual environment.

Windows PowerShell:

```powershell
.\.venv\Scripts\Activate.ps1
```

macOS or Linux:

```bash
source .venv/bin/activate
```

Install dependencies.

```bash
pip install -r requirements.txt
```

Start the FastAPI server.

```bash
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

The backend will be available at:

```text
http://127.0.0.1:8000
```

### 4. Frontend Setup

Open a separate terminal from the project root.

```bash
cd frontend
npm install
npm run dev
```

Open the application in your browser:

```text
http://localhost:5173
```

### 5. Explore the Prototype

- Open the workspace from the landing page.
- Select **Load Example**.
- Click **Analyse Request**.
- Review the requirement classifications and supporting evidence.
- Explore the clarification questions and deliverables.
- Edit and copy the project brief.

---

## API Documentation

The backend follows URI-based REST API versioning.

**Base URL**

```text
http://127.0.0.1:8000/api/v1
```

### Available Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/` | Application information |
| GET | `/api/v1/health` | Backend health status |

### Planned Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/api/v1/analyses` | Analyse a client request |

### Health Check Response

```json
{
  "status": "ok",
  "service": "BriefReady AI API",
  "version": "0.1.0",
  "environment": "development"
}
```

### Interactive API Documentation

- Swagger UI: http://127.0.0.1:8000/docs
- ReDoc: http://127.0.0.1:8000/redoc

---

## Software Engineering Standards

The project is developed using established software engineering principles rather than a tightly coupled, single-file implementation.

### SOLID Principles

- Single Responsibility Principle
- Open/Closed Principle
- Liskov Substitution Principle
- Interface Segregation Principle
- Dependency Inversion Principle

### Design Patterns

The frontend currently applies interface-driven service abstraction, Adapter/Strategy patterns, component composition, and dependency injection.

Additional patterns will be introduced only where justified by architectural requirements.

### Code Quality

The development process prioritises:

- Maintainable and readable source code
- Strict TypeScript configuration
- Reusable components and utilities
- Centralised configuration
- Explicit data validation
- Minimal external dependencies
- Consistent error handling
- Avoidance of unnecessary abstractions
- Incremental development and verification

---

## Security and Privacy

BriefReady AI is designed with security and privacy considerations from the beginning.

Current safeguards include:

- Environment-based configuration
- Explicit CORS origin configuration
- Input length validation
- Plain-text rendering of client requests
- No automatic browser storage of confidential client messages
- Separation of frontend and backend responsibilities
- Exclusion of confidential environment files from version control

Planned safeguards include backend request validation, rate limiting, secure AI provider integration, bounded retries, and structured error handling.

---

## Testing and Verification

The current development milestone includes reported successful checks for:

- TypeScript compilation
- Frontend production build
- Backend health endpoint
- CORS configuration
- Input validation boundaries
- Requirement classification contracts
- Sample evidence consistency
- Missing information evidence restrictions
- Mock-mode input handling
- Clarification question ordering
- Brief formatting
- Design token contrast checks

### Production Build

```bash
cd frontend
npm run build
```

### Preview Production Build

```bash
npm run preview
```

Comprehensive automated integration tests, live browser verification, accessibility testing, and end-to-end AI evaluation are part of the upcoming development milestones.

---

## Development Roadmap

- [x] Requirements and software development planning
- [x] Project foundation and environment configuration
- [x] Modular frontend implementation
- [x] Professional landing page redesign
- [x] REST API versioning and health endpoint
- [x] Controlled sample analysis workflow
- [x] Editable brief prototype
- [ ] Complete browser and responsive layout verification
- [ ] FastAPI requirement analysis endpoint
- [ ] Google Gemini API integration
- [ ] Specialist AI analysis services
- [ ] Evidence and consistency validation engine
- [ ] Live brief generation and checklist integration
- [ ] Automated integration and end-to-end testing
- [ ] Production deployment
- [ ] Demonstration video and final documentation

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

## Current Project Status

BriefReady AI is actively under development.

The current milestone provides a functional frontend prototype, professional landing page, controlled sample analysis, editable project brief, and versioned backend health API.

The intelligent analysis pipeline is being developed incrementally. Sample outputs should not be interpreted as live AI-generated analysis.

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
>>>>>>> 98d0e1ec601312fa848223d4c385f519e712faeb
