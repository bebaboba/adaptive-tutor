# Adaptive Tutor Prototype

Portfolio prototype by Matthew Anderson (L&D Producer, Apple). Goal: an interactive
demo that makes a **privacy-preserving, behavior-based, intent-aware** adaptive tutor
tangible — built for review by Anthropic / OpenAI hiring teams.

This file is the project constitution. Read `PROTOTYPE-SPEC.md` before writing code.
Research that grounds the design lives in `/context` (reference only — not build instructions).

## What we are building (scoped)
A single-page web app where a learner works a short lesson with a Claude-powered tutor,
and a live inspector shows the pipeline: **behavior → xAPI statements → inferred state →
adaptation**. The inspector is the centerpiece; the tutor is the vehicle.

## What we are NOT building
- Not a trained inference model. The inference layer is **heuristic and explicitly labeled
  as illustrative**. We never claim validated accuracy. (See `/context/system-architecture.md`
  "Honest status" and `/context/ethical-disclosure.md`.)
- Not a real SCORM/xAPI ingest pipeline. Sample content is bundled JSON.
- Not a backend/database. State is in-memory for the session.
- No real user data, no persistent learner profile, no auth.

## Non-negotiable design principles (from the research)
- **Behavior-only signal** (Thread B): infer from interaction patterns, never from forms,
  demographics, cameras, or biometrics.
- **Learner autonomy & transparency** (Luckin): the learner can ask what the tutor thinks,
  contest/override any inference, and choose their intent. Surface this in the UI.
- **Intent-aware scaffolding** (Thread C): offer an explicit "quick answer" vs "learn deeply"
  choice; never silently force a pathway.
- **Honesty over polish**: show confidence/uncertainty on every inference. Caveats are visible
  in the UI, not buried.

## Tech
- React + Vite + Tailwind. No router needed (single view + inspector).
- Tutor uses the Anthropic API (model `claude-sonnet-4-6`).
- API key: never hardcode or commit. Local dev via env var; for deployment use a thin
  serverless proxy so the key is never shipped to the client. (See spec, "API key handling".)

## Working agreement
- Build in the phases defined in `PROTOTYPE-SPEC.md`. Confirm a phase works before the next.
- Keep components small and the xAPI/inference logic in plain, readable modules — reviewers
  will read this code.
- When a design choice trades off, prefer the one that demonstrates the research thesis.

## Reference context
@PROTOTYPE-SPEC.md
@context/system-architecture.md
@context/vendor-landscape.md
