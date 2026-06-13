# Adaptive Tutor — Prototype

A working demonstration of a **privacy-preserving, behavior-based, intent-aware** adaptive
tutor. A learner works a short lesson with a Claude-powered tutor on the left; a live
**Inspector** on the right shows the whole pipeline as it happens:

> **behavior → xAPI statement → inferred state (with confidence + the features that drove it) → adaptation**

The inspector is the point. The tutor is the vehicle.

---

## What this demonstrates

Today's AI-native L&D tools personalize mostly through content recommendation and branching.
This prototype shows three things they generally don't, working end to end:

1. **Inferring cognitive/affective state from behavior alone** — no forms, demographics,
   cameras, or biometrics. Just how you interact: what you ask, what you retry, how long you
   pause before asking for help.
2. **Letting the learner see and contest those inferences** — you can ask the tutor what it
   thinks you're struggling with, and override it when it's wrong.
3. **Distinguishing "I need the answer now" from "I want to understand"** — an explicit intent
   the learner controls, not a pathway the system forces.

## Honest status — what's real vs. illustrative

- **Real:** the interaction design, the five-layer architecture, the xAPI statement modeling,
  and the transparent rule-based inference (you can read every threshold in `src/inference/`).
- **Illustrative:** the inference *accuracy*. This is a **heuristic, not a trained or validated
  detector**. Confidence is shown on every estimate and capped below 100% on purpose. A real
  system would need ground-truth labels (human affect coding synced to logs) and per-context
  validation before any accuracy claim — see the grounding notes and `ethical-disclosure.md`.

## The five layers

| Layer | Where | What it does |
|---|---|---|
| 1 · Content | `src/content/` | A typed micro-lesson (objectives, concept chunks, practice w/ graduated hints) |
| 2 · Tutor | `src/tutor/`, `api/tutor.js` | Claude-powered chat that teaches **and** probes naturally for signal |
| 3 · xAPI | `src/xapi/` | Every action → an atomic, timestamped statement in an in-memory log |
| 4 · Inference | `src/inference/` | Pure functions: features → engagement / frustration / confusion / intent, each with confidence + drivers |
| 5 · Adaptation | `src/adaptation/` | Inferred state → tutor mode that changes the next prompt |

## Autonomy & transparency (the ethical spine)

Grounded in Rose Luckin's controls for AI in education:
- **See it** — "What do you think I'm struggling with?" surfaces the inference in plain language.
- **Contest it** — say "I've got this" and the system backs off; the override is logged and steers adaptation.
- **Direct it** — an explicit *Quick answer* vs. *Learn it deeply* intent toggle.
- **Session-scoped** — nothing persists; a random ID, no PII; reset clears everything.

## Research grounding

- **Ryan Baker** — behavior-based affect/state detection from interaction logs.
- **Dragan Gašević** — caution on context transfer: a detector validated in one setting can
  misfire in another; validate per context, don't "train once, deploy everywhere."
- **Rose Luckin** — learner autonomy, transparency, and the ethics of educational AI.

## Run it

```bash
npm install
npm run dev          # keyless: tutor uses a canned, lesson-aware fallback; full pipeline still demonstrates
```

For **live** Claude tutoring, provide a key server-side (never shipped to the browser):

```bash
# .env.local (gitignored)
ANTHROPIC_API_KEY=sk-ant-...
vercel dev           # runs the serverless function in api/ with the key
```

Deployed on Vercel, the same `api/tutor.js` proxy keeps the key server-side. With no key
configured, the app still loads and the inspector still works — the tutor falls back to canned
replies.

## Stack

React + Vite + Tailwind. Anthropic API (`claude-sonnet-4-6`) via a thin serverless proxy.
No backend, no database, no auth — state is in-memory for the session by design.

---

*Portfolio prototype by Matthew Anderson. Built to make the architecture and interaction design
tangible — not to claim a validated detector.*
