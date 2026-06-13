# Prototype Build Spec

**For:** Claude Code · **Owner:** Matthew Anderson · **Date:** June 13, 2026

This spec turns the research in `/context` into a buildable, demoable prototype. It is the
authoritative build plan. Read `CLAUDE.md` first for scope and principles.

---

## 1. The thesis the demo must make legible

Today's AI-native L&D vendors (Sana, Arist, Uplimit) personalize via content recommendation
and branching. None demonstrably (a) infer cognitive/affective state from behavior alone,
(b) let learners see and contest those inferences, or (c) distinguish "I need the answer now"
from "I want to understand." This prototype shows all three working end to end — as an
*interaction-design and architecture* demonstration, not a validated detector.

A reviewer should walk away thinking: *this person understands the five-layer architecture,
the privacy constraint, and the autonomy ethics — and can build it.*

---

## 2. The screen

Two panes, side by side (stack on mobile):

**Left — Learner view.** A short lesson + a chat tutor. This is what a learner sees.

**Right — Inspector ("show your work").** A live, scrolling feed of the pipeline:
the raw behavioral event → the xAPI statement it produced → the current inferred state with
a confidence level and the features that drove it → the adaptation the tutor chose. A persistent
banner states: *"Inferences are heuristic and illustrative, not a validated model."*

The inspector is what makes this a portfolio piece rather than a chatbot. Invest in it.

---

## 3. The five layers (mapped to modules)

### Layer 1 — Content (`src/content/`)
Bundle one short lesson as JSON: 2–3 learning objectives, 2–3 explanatory chunks, 3–4 practice
problems with answers and 2 graduated hints each. Pick a self-contained topic (e.g. "Big-O
notation" or "spaced repetition" — something a tutor can teach in 10 minutes). No SCORM parser;
just a typed content model the rest of the app references by ID.

### Layer 2 — Conversational tutor (`src/tutor/`)
Chat UI backed by the Anthropic API. The system prompt gives the tutor a dual job:
1. Teach — answer, explain, scaffold against the Layer-1 content.
2. Probe naturally — ask things that generate signal (e.g. "want to try it first, or see an
   example?") **without ever feeling like a questionnaire.**
The tutor's current adaptive mode (from Layer 5) is injected into its prompt each turn.

### Layer 3 — xAPI emission (`src/xapi/`)
Every learner action and tutor action emits an atomic, timestamped xAPI-shaped statement:
`{ actor, verb, object, result?, context }`. Examples to support:
- learner `asked` a `clarifying question`
- learner `requested` a `hint` (result: prior-attempt count, elapsed time)
- learner `attempted` a `problem` (result: correct/incorrect, time-to-first-attempt)
- learner `abandoned` / `retried` a `problem`
- learner `asked for` an `answer` vs an `explanation` (context: any urgency signal)
Keep statements atomic ("requested hint after 45s inactivity"), never coarse ("completed lesson").
Store them in an in-memory event log the inspector renders.

### Layer 4 — Inference (`src/inference/`)
Pure functions over the event log → state estimates. **Heuristic, transparent, labeled.**
Derive features first (time-to-first-attempt, hint-escalation chains, repeat-question count,
wrong-answer structure: systematic-guessing vs coherent-adjustment, error-recovery latency),
then map to estimates with explicit thresholds:
- **engagement** (asking clarifying questions, sense-making vs passive)
- **frustration** (escalating hints + retries + short latencies)
- **confusion** (repeats, incoherent wrong-answer sequence)
- **intent** (answer-seeking-under-deadline vs learn-deeply)
Every estimate returns `{ state, confidence, drivingFeatures[] }` so the inspector can explain it.
*Optional stretch:* use a Claude call to assist labeling ambiguous moments, mirroring the
"AI-assisted human coding" idea in the architecture doc — but keep the rule-based path as the
default so the logic is inspectable.

### Layer 5 — Adaptive control (`src/adaptation/`)
Map inferred state → a tutor mode that changes the next prompt:
- confused + frustrated → offer a worked example, slow down
- answer-seeking under deadline → give the answer, then surface the *optional* learning path
- high engagement → introduce a productive difficulty (desirable difficulty / Bjork)
The chosen mode is shown in the inspector with the inference that triggered it.

---

## 4. Autonomy & transparency features (must-have, not optional)
These embody Luckin + Thread C and are the ethical spine of the demo:
- **"What do you think I'm struggling with?"** — a control that surfaces the current inference
  in plain language, in the learner pane.
- **Contest / override** — the learner can say "no, I've got this" and the inference updates;
  the inspector logs the override.
- **Intent toggle** — explicit "Quick answer" vs "Learn it deeply" choice the learner controls.
- **Session-scoped** — a visible note that nothing persists past the session; no profile follows them.

---

## 5. API key handling (do this right — reviewers will check)
- Never commit a key; never ship it to the browser bundle.
- **Local dev:** read from an env var (`.env.local`, gitignored).
- **Deployed demo:** a thin serverless function (Vercel/Netlify) proxies the Anthropic call so
  the key stays server-side. Document this in the README.
- Add a graceful "no key configured" state so the app still loads for code review without a key
  (tutor falls back to a canned transcript; inspector still demonstrates the pipeline).

---

## 6. Build phases (confirm each before moving on)
1. **Scaffold + content model.** Vite/React/Tailwind app, Layer-1 JSON, two-pane layout shell.
2. **Tutor + xAPI.** Working chat against the API; every turn emits statements into a visible log.
3. **Inference + inspector.** Feature extraction + heuristic estimates rendered with confidence
   and driving features. This is the centerpiece — make it readable and honest.
4. **Adaptation loop.** Inferences change tutor mode; show the cause→effect in the inspector.
5. **Autonomy features.** The four controls in §4.
6. **Polish + README.** Honest-status framing, screenshots/GIF, "what this is and isn't,"
   the research grounding, and how it maps to the vendor gap. The README is part of the portfolio.

---

## 7. Definition of done
A reviewer can, in five minutes: work a problem, watch behavior become xAPI become an inference
become an adaptation, ask the tutor what it thinks, override it, switch intent — and read, on
screen, an honest statement of what's real (architecture, interaction design) versus illustrative
(the inference accuracy). The code is clean enough to read top to bottom.
