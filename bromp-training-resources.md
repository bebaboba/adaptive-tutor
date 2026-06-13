# BROMP & Affect-Detection Training Resources

**Purpose:** Pathways, tools, and references for building ground-truth affect labels to train behavior-based detectors (Ryan Baker's framework)
**Date:** June 13, 2026

> **Verify before relying on specifics.** Exact URLs, contact emails, course availability, and certification logistics change. Treat the items below as starting points and confirm current details directly with the source (primarily the Penn Center for Learning Analytics) before committing time or budget.

---

## What you're actually building toward

To train Baker-style detectors you need *ground truth*: synchronized pairs of (interaction log, observed affective/engagement state). BROMP is the protocol for generating that ground truth — a trained human observes learners and codes their state in real time, synced to the system log.

---

## Core training resources

- **BROMP Technical and Training Manual** (Ocumpaugh, Baker, Rodrigo). The canonical reference for the protocol. Distributed through the Penn Center for Learning Analytics.
- **BROMP certification.** Typically a hands-on training with an already-certified coder, followed by an inter-rater reliability check (Cohen's Kappa above ~0.6 is the standard threshold) before you're certified. Once certified, you can train and certify others.
- **HART (Human Affect Recording Tool).** A mobile app used to record BROMP observations in the field, time-stamped for syncing to logs. Historically distributed via the GIFT ecosystem.

## Background / self-study

- **Penn Center for Learning Analytics** — Baker's lab hub; open tools, datasets, manuals, and links. The main jumping-off point.
- **"Big Data and Education"** — Baker's open course (historically on Coursera/edX). Good conceptual grounding in educational data mining and affect detection. Confirm current availability.
- **Educational Data Mining Society** — annual EDM conference with workshops on affect detection and temporal modeling; the community hub for this work.

## Accessible foundational papers

- Baker & Ocumpaugh — overview chapter on interaction-based (sensor-free) affect detection in educational software.
- "Population Validity for Educational Data Mining Models" — directly relevant to the Gašević context-transfer concern; examines whether detectors generalize across populations.
- Botelho, Baker & Heffernan (2017) — applying deep learning (RNNs) to sensor-free affect detection on ASSISTments data; shows gains over earlier feature-engineered models.

## Datasets

- **ASSISTments** (Heffernan, WPI) — math-tutoring interaction data, some with affect labels. Useful for validating your *approach* before you have your own context-specific labels. Note: domain-specific; signal patterns will not transfer directly to a conversational tutor.

---

## Suggested training pathway

1. Self-study: read the Baker & Ocumpaugh overview and skim the BROMP manual to understand the construct definitions (boredom, confusion, frustration, engaged concentration, etc.).
2. Practice coding against a reference rubric (ideally with example recordings).
3. Inter-rater reliability check against a certified coder or reference set.
4. Certification, if pursuing the formal route.
5. Budget roughly 40–60 hours of practice before reliable coding.

## Build-vs-buy note

There is no formal "bootcamp." Realistic paths: (a) one-day hands-on BROMP training with a certified coder, (b) self-study plus practice, or (c) partner with a university learning-analytics lab (Penn, WPI, CMU, Columbia, Monash) to run the coding for a small study while you supply the prototype and learners. The partner route is often the fastest way to credible ground truth.
