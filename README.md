# BriefReady AI

### Good projects start with a clear brief.

An AI-powered requirement analysis platform that transforms vague client requests into structured, evidence-backed and actionable project briefs.

[![Live Demo](https://img.shields.io/badge/Live_Demo-Visit_Website-16a34a?style=for-the-badge&logo=vercel)](https://brief-ready-ten-swart.vercel.app/)
[![API Documentation](https://img.shields.io/badge/API-Documentation-009688?style=for-the-badge&logo=fastapi)](https://briefready-ai-api-vfmb.onrender.com/docs)
[![GitHub](https://img.shields.io/badge/GitHub-Repository-181717?style=for-the-badge&logo=github)](https://github.com/elankathir14/BriefReady)

![React](https://img.shields.io/badge/React-20232A?style=flat-square&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Python](https://img.shields.io/badge/Python-3776AB?style=flat-square&logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=flat-square&logo=fastapi&logoColor=white)
![Gemini](https://img.shields.io/badge/Google-Gemini_AI-4285F4?style=flat-square&logo=google)
![Tests](https://img.shields.io/badge/Tests-65_Passed-success?style=flat-square)

---

## Live Application

| Resource | Link |
|---|---|
| Live Website | [Launch BriefReady AI](https://brief-ready-ten-swart.vercel.app/) |
| Backend API | [FastAPI Server](https://briefready-ai-api-vfmb.onrender.com/) |
| API Documentation | [Swagger UI](https://briefready-ai-api-vfmb.onrender.com/docs) |
| API Health | [Health Endpoint](https://briefready-ai-api-vfmb.onrender.com/api/v1/health) |
| Source Code | [GitHub Repository](https://github.com/elankathir14/BriefReady) |

> The backend uses Render hosting. Initial requests may experience cold-start delays. AI availability depends on Google Gemini service availability and API quota.

---

## Overview

BriefReady AI bridges the communication gap between clients and development teams by converting unstructured project requests into clear, organised and actionable requirements.

Unlike conventional AI summarisation tools, BriefReady AI explicitly distinguishes confirmed requirements from ambiguous expectations and missing information.

Every confirmed requirement must be supported by evidence from the original client message, helping users avoid unsupported assumptions and premature project commitments.

The platform is designed for freelancers, software developers, digital agencies, students and project managers who need a reliable starting point for project planning.

## Problem Statement

Software projects frequently begin with incomplete client messages containing vague expectations, undefined scope and missing technical or business requirements.

These communication gaps can lead to:

- Scope creep and unexpected development work.
- Incorrect assumptions about client expectations.
- Unclear budgets and delivery timelines.
- Repeated clarification meetings.
- Incomplete project documentation.
- Misalignment between clients and development teams.

Traditional project management tools help organise tasks after requirements are defined, but they do not necessarily help users understand what has actually been requested.

BriefReady AI addresses this earlier stage of the software development lifecycle.

## Proposed Solution

BriefReady AI combines structured generative AI analysis with deterministic specialist processing and evidence validation to transform client messages into practical project briefs.

The application follows three fundamental classification rules:

| Classification | Description |
|---|---|
| Confirmed | Requirements explicitly supported by the client message. |
| Unclear | Requirements mentioned by the client but lacking sufficient detail. |
| Missing | Relevant project information that has not been provided. |

Rather than filling information gaps with assumptions, the platform generates targeted clarification questions that users can discuss with their clients.

---

## Key Features

### AI-Powered Requirement Analysis

- Real-time analysis using Google Gemini.
- Structured extraction of project requirements.
- Classification of confirmed, unclear and missing information.
- Context-aware identification of project gaps.
- Detection of vague and subjective expectations.

### Evidence-Backed Intelligence

- Verbatim quotations from the original client request.
- Validation of supporting evidence.
- Detection of contradictory classifications.
- Requirement and deliverable reference validation.
- Safeguards against unsupported budgets, deadlines and technical assumptions.

### Intelligent Clarification Questions

- Context-aware client questions.
- Priority-based question organisation.
- Duplicate question removal.
- Logical grouping of unresolved requirements.
- Copy-ready clarification questions for client communication.

### Editable Project Brief

Generate and customise a structured project brief containing:

- Project title and overview.
- Project objectives.
- Confirmed requirements.
- Project scope.
- Deliverables.
- Budget and timeline.
- Technical constraints.
- Acceptance criteria.
- Unresolved requirements.
- Additional notes.

### Deliverables Management

- Confirmed-scope checklist.
- Separate pending clarification items.
- Deliverable completion tracking.
- Clear distinction between agreed scope and unresolved expectations.

### Brief Readiness Indicator

A deterministic completeness indicator helps users understand how much project information is available and which areas still require clarification.

The readiness score measures brief completeness, not AI accuracy or project success probability.

### Export and Sharing

- Copy complete project briefs.
- Copy clarification questions.
- Copy deliverables.
- Download Markdown documents.
- Download plain-text documents.
- Print or save professional project briefs as PDF.

### Saved Briefs

- Explicit opt-in browser storage.
- Save and reopen project briefs.
- Rename and delete saved briefs.
- Local storage error handling.
- No mandatory account creation.

Saved briefs remain on the current browser and device. Cloud synchronisation is not currently implemented.

---

## How It Works

1. Paste an unstructured client request into the analysis workspace.
2. Gemini generates a structured requirement analysis.
3. Specialist processing modules refine the extracted information.
4. The evidence validation engine checks supporting quotations and consistency.
5. The platform generates prioritised clarification questions.
6. Review and customise the editable project brief.
7. Track confirmed deliverables and export or save the final document.

## Example Use Case

### Client Request

> Build an e-commerce website for my clothing shop. Customers should browse products, place orders and track their order status. I need a modern design, and my budget is ₹15,000. Complete it within 30 days.

### Illustrative Analysis

**Confirmed Requirements**

- E-commerce website.
- Product browsing.
- Order placement.
- Order status tracking.
- Budget of ₹15,000.
- Delivery timeline of 30 days.

**Unclear Requirements**

- Meaning of a modern design.
- Detailed product catalogue expectations.
- Order tracking implementation.

**Missing Information**

- Payment methods.
- Shipping and delivery requirements.
- Administrative functionality.
- Hosting responsibilities.
- Acceptance criteria.

**Suggested Clarification Questions**

- Which payment methods should customers be able to use?
- Who will provide product photographs and descriptions?
- How should order status updates be managed?
- Are there any preferred websites or design references?
- What functionality should be available to the shop administrator?

Actual AI-generated results may vary depending on the request and model response.

---

## System Architecture

BriefReady AI follows a modular, layered architecture that separates presentation, API handling, business logic and AI provider integration.

```mermaid
flowchart TD
    U[Client Request] --> F[React Frontend]
    F --> A[FastAPI REST API]
    A --> S[Security and Request Validation]
    S --> O[Analysis Orchestrator]
    O --> P[Analysis Provider]
    P --> G[Google Gemini]
    P --> M[Explicit Mock Provider]
    G --> V[Initial Validation]
    M --> V
    V --> SP[Specialist Processing Pipeline]
    SP --> E[Evidence and Consistency Validation]
    E --> B[Structured Project Brief]
    B --> F
    F --> X[Edit, Save and Export]
```

### Specialist Processing Pipeline

| Module | Responsibility |
|---|---|
| Requirement Extractor | Normalises and deduplicates requirements. |
| Ambiguity Detector | Identifies vague or insufficiently defined expectations. |
| Missing Information Detector | Identifies relevant project information gaps. |
| Clarification Generator | Refines and prioritises clarification questions. |
| Deliverable Classifier | Separates confirmed scope from pending clarification items. |
| Evidence Validator | Validates quotations, classifications and references. |

The normal analysis workflow uses one primary structured Gemini API call followed by deterministic specialist processing.

This hybrid architecture reduces unnecessary AI requests while maintaining modularity and predictable validation behaviour.

---

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite |
| Styling | Tailwind CSS |
| Backend | Python, FastAPI |
| Data Validation | Pydantic |
| Artificial Intelligence | Google Gemini, Google Gen AI SDK |
| Architecture | Modular Monolith, Layered Architecture |
| Local Persistence | Browser Local Storage |
| API | REST, JSON, OpenAPI |
| Backend Testing | pytest, FastAPI TestClient |
| Version Control | Git, GitHub |
| Frontend Hosting | Vercel |
| Backend Hosting | Render |

## Engineering Principles

The project applies established software engineering practices:

- SOLID principles.
- Separation of concerns.
- Dependency injection.
- Strategy and Adapter design patterns.
- Modular service architecture.
- Strongly typed API contracts.
- Defensive programming.
- Centralised configuration.
- Reusable frontend components.
- Secure error handling.

The architecture intentionally avoids unnecessary microservices and infrastructure dependencies for the current MVP.

---

## Repository Structure

```text
BriefReady/
├── backend/
│   ├── app/
│   │   ├── core/
│   │   ├── providers/
│   │   ├── routes/
│   │   ├── schemas/
│   │   ├── services/
│   │   │   └── specialists/
│   │   ├── config.py
│   │   ├── dependencies.py
│   │   └── main.py
│   ├── tests/
│   ├── requirements.txt
│   └── requirements-dev.txt
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── config/
│   │   ├── features/
│   │   ├── mocks/
│   │   ├── services/
│   │   ├── types/
│   │   ├── utils/
│   │   └── App.tsx
│   ├── package.json
│   └── vite.config.ts
├── docs/
│   ├── ARCHITECTURE.md
│   └── HACKATHON_DEMO_GUIDE.md
├── .env.example
├── .gitignore
├── render.yaml
└── README.md
```

---

## Getting Started

### Prerequisites

- Python 3.11
- Node.js and npm
- Git
- Google Gemini API key for live analysis

### 1. Clone the Repository

```bash
git clone https://github.com/elankathir14/BriefReady.git
cd BriefReady
```

### 2. Configure Environment Variables

Create a local `.env` file from `.env.example`.

Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Linux or macOS:

```bash
cp .env.example .env
```

Configure the following values:

```env
ANALYSIS_PROVIDER=gemini
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-3.5-flash-lite
GEMINI_TIMEOUT_SECONDS=25
GEMINI_TOTAL_DEADLINE_SECONDS=40
CORS_ORIGINS=["http://localhost:5173"]
VITE_API_BASE_URL=http://127.0.0.1:8000
```

Obtain a Gemini API key from [Google AI Studio](https://aistudio.google.com/apikey).

Never commit the `.env` file or expose Gemini credentials through frontend environment variables.

### 3. Backend Setup

```bash
cd backend
python -m venv .venv
```

Activate the virtual environment.

Windows PowerShell:

```powershell
.\.venv\Scripts\Activate.ps1
```

Linux or macOS:

```bash
source .venv/bin/activate
```

Install dependencies and start the backend:

```bash
pip install -r requirements.txt
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Backend URL:

```text
http://127.0.0.1:8000
```

### 4. Frontend Setup

Open a separate terminal from the project root:

```bash
cd frontend
npm install
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

### 5. Offline Demonstration Mode

For deterministic sample demonstrations without a Gemini API key:

```env
ANALYSIS_PROVIDER=mock
```

Mock mode supports the predefined sample request and does not simulate arbitrary live AI results.

---

## REST API

The backend exposes versioned REST endpoints.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | API entry point |
| GET | `/api/v1/health` | Service health information |
| POST | `/api/v1/analyses` | Analyse a client request |
| GET | `/docs` | Interactive Swagger documentation |
| GET | `/openapi.json` | OpenAPI specification |

### API Documentation

Explore the complete request and response schemas through the interactive documentation:

[BriefReady AI — Swagger API Documentation](https://briefready-ai-api-vfmb.onrender.com/docs)

### Analysis Response

The structured analysis response contains:

- Confirmed requirements.
- Unclear requirements.
- Missing information.
- Supporting evidence.
- Clarification questions.
- Deliverables.
- Generated project brief.
- Completeness metrics.
- Provider and model metadata.

The API uses structured error responses for invalid requests, rate limits, provider failures and timeouts.

---

## Security and Privacy

BriefReady AI implements several safeguards to protect application integrity and API resources.

| Security Control | Implementation |
|---|---|
| Credential Protection | Backend-only Gemini API key |
| Input Validation | Pydantic request schemas |
| Request Size Limit | 64 KiB |
| Input Length | 10–4,000 characters |
| Rate Limiting | 10 requests per 60-second window |
| Concurrency Protection | Maximum four concurrent analysis operations per instance |
| CORS | Explicitly configured allowed origins |
| Prompt Injection Mitigation | Untrusted-input framing and output validation |
| Evidence Validation | Verbatim quotation and consistency checks |
| Security Headers | Browser security and cache-control headers |
| Data Persistence | Explicit opt-in local browser storage |

Client requests are processed by the configured AI provider. Users should avoid submitting confidential information, credentials or sensitive personal data.

The application does not silently fall back to mock results when live AI analysis fails.

Prompt-injection safeguards and evidence validation reduce risks but do not guarantee perfect AI accuracy or absolute security.

---

## Testing and Quality Assurance

The project includes automated backend tests, frontend compilation checks and AI evaluation scenarios.

### Latest Reported Verification

| Verification | Result |
|---|---|
| Backend Automated Tests | 65 passed |
| Frontend Type Checking | Passed |
| Frontend Production Build | Passed |
| Evaluation Dataset | 12 scenarios |
| Live Gemini Integration | Tested successfully |
| Secret Hygiene Checks | Passed |

Successful live Gemini analyses during development took approximately 2.8–20.1 seconds. Actual response times vary depending on model availability, request complexity and hosting conditions.

### Run Backend Tests

```bash
cd backend
pip install -r requirements-dev.txt
python -m pytest tests -v
```

### Run Frontend Checks

```bash
cd frontend
npm run typecheck
npm run build
```

The standard backend test suite uses deterministic mock responses to avoid unnecessary Gemini API consumption.

---

## Deployment Architecture

```mermaid
flowchart LR
    U[User Browser] --> V[Vercel Frontend]
    V --> R[Render FastAPI Backend]
    R --> G[Google Gemini API]
    G --> R
    R --> V
    V --> L[Opt-in Browser Storage]
```

### Frontend — Vercel

- Framework: Vite
- Root directory: `frontend`
- Build command: `npm run build`
- Output directory: `dist`

Environment variable:

```env
VITE_API_BASE_URL=https://briefready-ai-api-vfmb.onrender.com
```

### Backend — Render

The repository includes a Render Blueprint configuration for backend deployment.

Production environment configuration includes:

```env
ANALYSIS_PROVIDER=gemini
GEMINI_API_KEY=your_secure_api_key
GEMINI_MODEL=gemini-3.5-flash-lite
CORS_ORIGINS=["https://brief-ready-ten-swart.vercel.app"]
```

Frontend and backend communicate through versioned HTTPS REST endpoints.

---

## What Makes BriefReady AI Different?

| Conventional AI Summarisation | BriefReady AI |
|---|---|
| Generates general summaries | Produces structured project requirements |
| May infer missing details | Explicitly identifies missing information |
| May combine facts and assumptions | Separates confirmed and unclear requirements |
| Limited source traceability | Evidence-backed requirement classification |
| Primarily text-based output | Editable brief and deliverables workspace |
| Generic follow-up suggestions | Prioritised client clarification questions |

BriefReady AI is designed to support human decision-making rather than replace client communication.

Its primary goal is not simply to generate more text, but to help teams understand what is known, what remains uncertain and what must be clarified before development begins.

## Applications

BriefReady AI can support:

- Freelance project discovery.
- Software requirement gathering.
- Client onboarding.
- Digital agency project planning.
- Student software projects.
- Hackathon idea refinement.
- Business requirement documentation.
- Early-stage product development.

## Current Limitations

- AI-generated results require human review.
- External Gemini availability and quota can affect analysis.
- Render hosting may introduce cold-start delays.
- Saved briefs are stored locally without cloud synchronisation.
- In-memory rate limiting is designed for a single-instance MVP.
- Rule-based semantic validation cannot detect every unsupported inference.
- Full production browser acceptance testing should be completed before broader adoption.

## Future Enhancements

- User authentication and cloud-synchronised briefs.
- Collaborative requirement review.
- Multilingual client request analysis.
- Industry-specific project templates.
- Project brief version history.
- Requirement change detection.
- Client approval workflows.
- Integration with GitHub, Jira and Trello.
- Advanced document import and export.
- Expanded AI evaluation and semantic validation.

## Technical Documentation

Additional documentation is available in the repository:

- [System Architecture](docs/ARCHITECTURE.md)
- [Hackathon Demonstration Guide](docs/HACKATHON_DEMO_GUIDE.md)

## Contributing

Suggestions, bug reports and feature improvements are welcome.

To contribute:

1. Fork the repository.
2. Create a feature branch.
3. Implement and test your changes.
4. Submit a pull request with a clear description.

Please avoid committing API credentials, generated caches or confidential project information.

## Project Maintainer

**Elankathir K**

B.Tech — Artificial Intelligence and Data Science

V.S.B. Engineering College, Karur

[![GitHub](https://img.shields.io/badge/GitHub-elankathir14-181717?style=for-the-badge&logo=github)](https://github.com/elankathir14)

---

## Acknowledgements

- Google Gemini and Google AI Studio
- FastAPI
- React
- TypeScript
- Tailwind CSS
- Vercel
- Render
- The open-source developer community

---

**BriefReady AI — From vague requests to clear requirements.**

[Launch Application](https://brief-ready-ten-swart.vercel.app/) · [API Documentation](https://briefready-ai-api-vfmb.onrender.com/docs) · [GitHub Repository](https://github.com/elankathir14/BriefReady)
