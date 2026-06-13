# AI-Driven Adaptive Tutor — System Architecture

**Project:** AI Education Research / Adaptive Tutor Prototype
**Date:** June 13, 2026
**Scope:** General-purpose, content-agnostic tutor that sits as an adaptive layer on top of existing SCORM/xAPI content
**Grounding:** Ryan Baker (behavior-based inference), Dragan Gašević (context-transfer caution), Rose Luckin (autonomy/transparency)

---

## Design premise

The tutor does not replace your content. It mediates delivery of existing SCORM/xAPI packages — resequencing, scaffolding, and adjusting pacing in real time based on what it infers from the learner's behavior. The content stays as-is; the AI becomes the adaptive layer above it.

This is deliberately a *bridge* architecture. It lets an enterprise extract adaptive value from existing content investments without ripping out the LMS, while the broader market transitions toward fully AI-native ("dynamic enablement") platforms.

---

## The five layers

### Layer 1 — Content ingest
A SCORM/xAPI package comes in and is parsed into navigable, quizzable objects: learning objectives, content chunks, assessments. The tutor does not need to "understand" the domain pedagogically — it needs the content to be addressable so it can reference, sequence, and quiz against it.

### Layer 2 — Conversation interface
The learner interacts with an AI tutor (e.g. Claude or GPT). The tutor's job is twofold:
1. Answer questions, explain concepts, and scaffold problem-solving.
2. Strategically ask things that generate behavioral signals — naturally embedded in tutoring, never as an obtrusive questionnaire.

This dual role is the key design challenge: the tutor must *probe* for signal while *teaching*, so the signal generation feels like good tutoring rather than data collection.

### Layer 3 — Signal extraction and xAPI emission
Every tutor action and learner response is logged as an xAPI statement (actor / verb / object, plus result and context). The tutor itself logs these, since it knows its own reasoning and can label accurately. Statements should be atomic and timestamped — "requested hint after 45 seconds of inactivity," not "completed lesson." These flow into a Learning Record Store (LRS) / data store.

### Layer 4 — Inference models
Batch or real-time models consume the xAPI statements and the derived features (timing gaps, pattern sequences, escalation chains) and output estimates of: cognitive load, learning-style signals, intent (answer-seeking vs. learning-seeking), and engagement/affect state. These models need ground-truth labels to train on (see "The ground-truth problem" below).

### Layer 5 — Adaptive control
The inferences feed back into the tutor's own prompting logic. Examples: confused + frustrated → offer a worked example; answer-seeking under deadline → give the answer but flag the optional learning path; high engagement → introduce productive difficulty.

---

## Mapping behavioral signals to xAPI statements

The signals discussed, expressed as xAPI structures:

- **Engagement** — verb "asked", object "clarifying question"; context = timestamp, lesson ID. Signals active sense-making vs. passive consumption.
- **Learning-style preference** — verb "requested", object "worked example" or "abstract explanation"; the timing relative to "viewed problem" indicates whether the learner wants examples before or after attempting.
- **Frustration / metacognition** — verbs "abandoned", "requested hint", "retried"; result carries prior-attempt count and elapsed time.
- **Intent (Thread C)** — verb "asked for", object "answer" vs. "explanation"; context carries any urgency signal.

Derived features (computed from sequences of statements) are what the inference models actually consume: time-to-first-attempt, hint escalation chains, structure of wrong-answer sequences (systematic guessing vs. coherent adjustment), error-recovery latency.

---

## The ground-truth problem

Baker-style detectors require labeled data: synchronized pairs of (interaction log, observed learner state). You will not have this at the start. Options:

1. Run a small user study (10–15 learners) with human affect coding (BROMP or a simplified protocol) synced to the xAPI logs. A few hundred labeled sequences can bootstrap an initial detector.
2. Use AI to *assist* human coding — flag candidate moments where affect may be shifting, and have a human confirm/correct — to cut labeling effort substantially. (Pure AI labeling without human ground truth is not defensible: it bootstraps a detector on itself.)
3. Validate the *approach* on a public dataset (e.g. ASSISTments affect-labeled data) before collecting your own context-specific labels.

---

## Critical caveat — context transfer (Gašević)

Detectors validated in one context (one course, one learner population, one tutor design) may misfire when transferred to another. The same behavioral signal can mean different things under different instructional conditions. Implication: do not assume "train once, deploy everywhere." Build and validate for a specific context first, then test transfer explicitly before scaling, and expect to retrain or adjust per domain.

---

## Honest status

This is a research-grade system. The data plumbing (xAPI → LRS) is well-solved. The hard, unproven parts are: (a) getting ground-truth labels, (b) designing the tutor's probing strategy so it generates clean signal naturally, and (c) validating that inferences actually predict learning outcomes — and that they generalize across contexts.
