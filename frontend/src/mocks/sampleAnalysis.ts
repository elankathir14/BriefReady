import type { AnalysisResult } from "../types/analysis";

export const SAMPLE_CLIENT_REQUEST =
  "Build a modern website quickly with a contact page.";

export const SAMPLE_ANALYSIS_RESULT: AnalysisResult = {
  id: "sample-modern-website-001",
  mode: "mock",
  isSampleData: true,
  modelLabel: "Sample mock dataset (no AI model called)",
  analysedAt: "2026-12-29T14:00:00.000Z",
  sourceRequest: SAMPLE_CLIENT_REQUEST,
  summary:
    "The request establishes two confirmed scope items (website development and a contact page) while leaving design direction and schedule vague, and omitting four essential delivery details.",
  confirmed: [
    {
      id: "req-confirmed-website",
      classification: "confirmed",
      category: "Scope",
      title: "Website development",
      description:
        "The project requires designing and building a website.",
      evidence: [
        {
          id: "ev-website-1",
          quote: "Build a modern website",
          note: "Directly states the core deliverable is a website.",
        },
      ],
    },
    {
      id: "req-confirmed-contact-page",
      classification: "confirmed",
      category: "Pages",
      title: "Contact page",
      description:
        "The website must include a dedicated contact page.",
      evidence: [
        {
          id: "ev-contact-1",
          quote: "with a contact page.",
          note: "Explicitly requests a contact page as part of the website.",
        },
      ],
    },
  ],
  unclear: [
    {
      id: "req-unclear-design-style",
      classification: "unclear",
      category: "Design",
      title: "Modern design style",
      description:
        "The desired visual direction is described only as 'modern'.",
      ambiguityReason:
        "'Modern' is subjective—it does not specify layout style, typography, colour palette, brand guidelines, or reference sites.",
      evidence: [
        {
          id: "ev-modern-1",
          quote: "modern website",
          note: "Uses an undefined aesthetic adjective without visual criteria.",
        },
      ],
    },
    {
      id: "req-unclear-timeline",
      classification: "unclear",
      category: "Schedule",
      title: "Completion timeline described as quickly",
      description:
        "The client expects rapid delivery without stating a target date or milestone window.",
      ambiguityReason:
        "'Quickly' could mean several days, two weeks, or a month depending on stakeholder expectations and approval speed.",
      evidence: [
        {
          id: "ev-quickly-1",
          quote: "quickly",
          note: "Indicates urgency but provides no measurable deadline.",
        },
      ],
    },
  ],
  missing: [
    {
      id: "req-missing-budget",
      classification: "missing",
      category: "Commercial",
      title: "Budget",
      description:
        "No target budget, range, or cost ceiling was provided for design, development, or hosting.",
      impact:
        "Prevents sizing the solution (custom build vs. template/CMS) and scoping ongoing maintenance.",
    },
    {
      id: "req-missing-page-count",
      classification: "missing",
      category: "Scope",
      title: "Total number of pages",
      description:
        "Only a contact page is named; the full sitemap and total page count are not specified.",
      impact:
        "Creates major effort uncertainty across layout design, responsive testing, and content assembly.",
    },
    {
      id: "req-missing-content-ownership",
      classification: "missing",
      category: "Content",
      title: "Content responsibilities",
      description:
        "It is not stated who will supply written copy, logo/brand assets, photographs, and legal text.",
      impact:
        "Content delays are a common schedule blocker and may require copywriting or stock-asset budgeting.",
    },
    {
      id: "req-missing-acceptance-criteria",
      classification: "missing",
      category: "Quality",
      title: "Acceptance criteria",
      description:
        "No definition of 'done' is provided—such as mobile breakpoints, contact form routing, accessibility, SEO, or browser support.",
      impact:
        "Increases risk of rework and misalignment during review and launch sign-off.",
    },
  ],
  clarificationQuestions: [
    {
      id: "q-budget",
      priority: "high",
      relatedClassification: "missing",
      relatedRequirementIds: ["req-missing-budget"],
      question:
        "What is your target budget range for building the website, and does it need to cover hosting or ongoing updates?",
      rationale:
        "Determines technical approach, visual customisation depth, and whether third-party tools fit within scope.",
    },
    {
      id: "q-timeline",
      priority: "high",
      relatedClassification: "unclear",
      relatedRequirementIds: ["req-unclear-timeline"],
      question:
        "What exact target launch date does 'quickly' mean, and is it tied to an external event or deadline?",
      rationale:
        "Replaces a subjective urgency term with an actionable schedule and highlights whether scope phasing is needed.",
    },
    {
      id: "q-page-count",
      priority: "high",
      relatedClassification: "missing",
      relatedRequirementIds: ["req-missing-page-count"],
      question:
        "Besides the Contact page, which pages should be included in the initial release (for example, Home, About, Services, Pricing, or Privacy Policy)?",
      rationale:
        "Defines the sitemap so design and development effort can be estimated accurately.",
    },
    {
      id: "q-content-responsibilities",
      priority: "medium",
      relatedClassification: "missing",
      relatedRequirementIds: ["req-missing-content-ownership"],
      question:
        "Will your team provide final copy, brand assets, and imagery, or should content creation be included in scope?",
      rationale:
        "Clarifies ownership, dependencies, and turnaround times before development begins.",
    },
    {
      id: "q-acceptance-criteria",
      priority: "medium",
      relatedClassification: "missing",
      relatedRequirementIds: ["req-missing-acceptance-criteria"],
      question:
        "What must be verified before launch sign-off (e.g., mobile responsiveness, email delivery, spam protection, accessibility target, or analytics)?",
      rationale:
        "Establishes objective acceptance criteria so both teams agree when the project is complete.",
    },
    {
      id: "q-contact-details",
      priority: "medium",
      relatedClassification: "confirmed",
      relatedRequirementIds: ["req-confirmed-contact-page"],
      question:
        "Which fields and submission behavior should the contact page support (e.g., name, email, message, destination inbox, confirmation message)?",
      rationale:
        "Turns a confirmed page requirement into a concrete functional specification.",
    },
    {
      id: "q-design-references",
      priority: "low",
      relatedClassification: "unclear",
      relatedRequirementIds: ["req-unclear-design-style"],
      question:
        "Could you share 2–3 example websites whose look and feel match what you mean by 'modern'?",
      rationale:
        "Provides concrete visual alignment before layout and styling decisions are made.",
    },
  ],
  deliverables: [
    {
      id: "del-website-foundation",
      title: "Core website build & responsive layout",
      description:
        "Develop the confirmed website shell with desktop, tablet, and mobile support.",
      basis: "confirmed",
      completed: false,
    },
    {
      id: "del-contact-page",
      title: "Contact page implementation",
      description:
        "Build the confirmed contact page layout (exact form fields and routing pending clarification).",
      basis: "confirmed",
      completed: false,
    },
    {
      id: "del-sitemap-pages",
      title: "Full sitemap & additional pages",
      description:
        "Blocked until total number of pages and navigation hierarchy are confirmed.",
      basis: "pending_clarification",
      completed: false,
    },
    {
      id: "del-visual-direction",
      title: "Visual design system & style sign-off",
      description:
        "Blocked until concrete references or brand guidelines clarify 'modern'.",
      basis: "pending_clarification",
      completed: false,
    },
    {
      id: "del-content-integration",
      title: "Final copy & media population",
      description:
        "Blocked until content ownership and asset delivery schedule are agreed.",
      basis: "pending_clarification",
      completed: false,
    },
    {
      id: "del-launch-qa",
      title: "Acceptance testing & launch readiness",
      description:
        "Blocked until measurable acceptance criteria and target launch date are agreed.",
      basis: "pending_clarification",
      completed: false,
    },
  ],
};
