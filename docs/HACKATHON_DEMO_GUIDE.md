# BriefReady AI — Hackathon Demo Guide

## 30-Second Elevator Pitch

> Software projects rarely fail because developers can't code—they fail because a two-line client message hides ten unstated assumptions. **BriefReady AI** turns vague, messy client requests into clear, evidence-backed project briefs. Instead of inventing budgets or timelines like a generic chatbot, it separates **Confirmed** requirements (backed by verbatim client quotes), **Unclear** wording, and **Missing** essentials, then generates prioritised clarification questions, a confirmed-vs-pending deliverables checklist, and an editable brief you can copy, download as Markdown/text, or save as PDF.

---

## 2–3 Minute Product Demonstration

1. **Open the Landing Page** (`http://localhost:5173/`):
   - Point out the headline (*"Good projects start with a clear brief."*) and the live product preview comparing a raw request against `Confirmed`, `Unclear`, and `Missing` items.
2. **Enter the Workspace**:
   - Click **Create your brief** (note the live `/api/v1/health` badge in the top-right header).
3. **Demonstrate Ambiguous Request Handling** (Live Gemini mode):
   - Paste: `"Create a modern portfolio website quickly."`
   - Click **Analyse Request**.
   - Show that `"portfolio website"` is **Confirmed** with verbatim quote, `"modern"` and `"quickly"` stay **Unclear** with explanations, and budget/deadline/acceptance/content stay **Missing** with *zero fabricated evidence*.
   - Point out the **Brief completeness score** (explaining it is a deterministic completeness metric, not an AI accuracy claim).
4. **Demonstrate Prioritised Clarification Questions & Deliverables**:
   - Show grouped questions (`Budget & Timeline`, `Design & UX`, etc.) and click **Copy questions**.
   - Show **Confirmed scope (agreed deliverables)** checked separately from **Pending clarification**.
5. **Edit, Save & Export the Brief**:
   - Edit the project title/notes (point out *"User-edited (source analysis unchanged)"*).
   - Click **Save to browser** → open **Saved Briefs** → show Rename/Open/Delete + local-device privacy warning.
   - Click **Export .md** or **Print / PDF** to show the clean shareable brief.

---

## 5-Minute Technical Presentation Outline

1. **Problem (0:45)**: Vague client requests create hidden scope, budget, and deadline disputes discovered mid-build.
2. **Product Differentiator (0:45)**: Evidence-over-assumptions discipline—every confirmed item requires a verbatim quote; missing fields never fabricate evidence; brief edits never overwrite source analysis.
3. **Live Walkthrough (2:00)**: Run the 2–3 minute demo flow above on an unscripted prompt or one of the 12 evaluation scenarios (e.g., detailed `$8,000` / `6 weeks` dental site vs. vague prompt).
4. **Architecture (1:00)**:
   - React + TypeScript + Tailwind CSS v4 frontend → `HttpAnalysisService` (no silent mock fallback).
   - FastAPI `/api/v1` backend → rate limiter + concurrency guard + body-size cap → `AnalysisOrchestrator` → `AnalysisProvider` (`GeminiAnalysisProvider` single call or `MockAnalysisProvider`).
   - Deterministic specialist post-processors + strict evidence/consistency validator (catches non-verbatim quotes, offsets, duplicate IDs, contradictory classifications, unsupported budgets/deadlines/tech stacks).
5. **Testing, Security & Roadmap (0:30)**: 65 automated `pytest` tests, 12-scenario eval suite (including prompt-injection resistance verified live), zero secrets in frontend/Git, and next steps (multi-instance rate limiting, opt-in cloud sync, DOCX export).

---

## Expected Judge Questions & Answers

- **Q: Why not use four separate Gemini calls (one per agent)?**
  *A:* Latency, cost, and failure modes multiply 4x. We run one structured `gemini-3.5-flash-lite` call with strict JSON schema, then apply fast deterministic specialist services (deduplication, vague-term detection, missing-gap detection, question grouping, deliverable classification) plus strict evidence validation.
- **Q: How do you stop the AI from hallucinating requirements or evidence?**
  *A:* Three layers: (1) schema forbids `evidence` on `missing` items; (2) system instructions require verbatim substrings and treat client text as nonce-fenced untrusted data; (3) our deterministic `evidence_validator.py` rejects non-verbatim quotes, mismatched offsets, vague-only confirmed quotes, contradictory classifications, duplicate IDs, dangling references, and unmentioned budgets/durations/technologies with HTTP `502`.
- **Q: What does the readiness score mean?**
  *A:* It is a documented deterministic completeness formula (`+25` confirmed scope, `+20` budget, `+20` timeline, `+15` acceptance criteria, `+20 / (1 + unclear_count)`). It does **not** claim AI accuracy or predict project success.
- **Q: How do you protect confidential client messages?**
  *A:* No automatic server or browser persistence, no logging of raw client text, `Cache-Control: no-store` on API responses, backend-only API keys, HTML-escaped print export, and explicit opt-in local saves with a shared-device warning.

---

## Backup Demo Strategy (If Gemini Hits Transient `503` / Outage)

1. Set `ANALYSIS_PROVIDER=mock` in `.env` and restart Uvicorn.
2. In the Workspace, click **Load Example** (`"Build a modern website quickly with a contact page."`) → **Analyse Request**.
3. **Explicitly tell judges** you are showing the deterministic mock-mode backup dataset (the UI itself also displays the amber *"Sample / mock analysis — not live AI output"* banner!).
4. Show the saved **Saved Briefs** copy of an earlier live run if you pre-saved one locally before pitching.
