# AI-Native Corporate Learning Vendors — Landscape & Gaps

**Purpose:** Map the current vendor ecosystem against the research thesis (Threads A/B/C) and locate the open gap
**Date:** June 13, 2026
**Grounding:** Josh Bersin (Dynamic Enablement), Ryan Baker (behavior-based inference), Dragan Gašević (context transfer), Rose Luckin (autonomy/transparency)

> Vendor facts below are drawn from public sources (vendor sites, Bersin's research, trade reviews) as of mid-2026 and are paraphrased. Pricing and feature claims shift quickly and are partly vendor self-reported — verify before citing.

---

## Context

Bersin's February 2026 research frames corporate L&D as shifting from static, SCORM-based training to "AI-native" *dynamic enablement* — learning delivered in the flow of work. He reports fewer than 5% of organizations have deployed genuinely AI-native technology, with strong claimed outcome multipliers (treat those as advocacy, not settled evidence). Three player types are emerging.

## 1. Sana (now Workday Sana) — the full-stack "AI operating system"

Founded 2016 by Joel Hellemark; acquired by Workday (announced March 2026). Collapses LMS + LXP + authoring + virtual classroom into one AI-native platform, now positioned as an enterprise AI OS running on governed Workday context (HCM, Finance, Drive, SharePoint, Jira, Gmail).

- **Signature features:** a personal AI tutor per learner; universal semantic search across enterprise knowledge; AI-generated courses (outline-from-PDF, instant translation); analytics dashboards.
- **Pricing:** enterprise; roughly $13/user/month at a ~300-seat minimum on the low end, climbing to ~$50K–$100K+/year.
- **Strengths:** unified architecture, consumer-grade UX, deep AI roots, Workday distribution.
- **Weaknesses:** light on cohort/instructor-led learning; enterprise-only pricing; weaker non-English support.
- **Notable:** Sana's own materials name OpenAI and Anthropic as model-layer competitors.

## 2. Arist — microlearning in the flow of work

Grounded in text-based / spaced-learning research; targets frontline and deskless workers. Delivers bite-sized lessons via SMS, WhatsApp, Slack, Teams, and email — no portal, no login.

- **Signature features:** short spaced lessons; "Arist Teammate" agent for needs analysis, content generation, and measurement; wage-and-hour-compliant delivery on personal devices.
- **Strengths:** genuinely pedagogy-grounded (spacing/retrieval); frictionless adoption; reaches workers traditional LMSs miss; lower cost.
- **Weaknesses:** experience fragmented across channels; weaker for deep technical learning; spaced but not truly state-adaptive.

## 3. Uplimit — cohort + AI agents for high-stakes skills

Founded 2019 (formerly CoRise); Series A led by Salesforce Ventures. Focuses on technical and high-stakes training, blending live instruction with AI coaching/practice/assessment.

- **Signature features:** three AI agent suites (skill-building, program management, teaching assistant); mastery scoring per learner per skill; rapid program iteration; large cohorts (e.g. a 7,500-applicant OpenAI course).
- **Strengths:** real pedagogy (cohort + mastery), context-scoped just-in-time instruction, scales an instructor across thousands.
- **Weaknesses:** depends on instructor quality; costlier hybrid model; less suited to deskless/compliance use.

---

## The shared gap (the research position)

All three advertise "adaptive" and "personalized" learning, but their personalization is largely content recommendation and branching logic. None demonstrably address:

1. **Behavior-only cognitive-state / affect inference (Thread B).** They log *what* learners did, not reliably *why* (load, affect, intent) — and none publish ground-truth validation (BROMP-style) of their inferences.
2. **Context transfer (Gašević).** None validate that their personalization holds across different courses, populations, and instructional designs.
3. **Learner autonomy & transparency (Luckin).** None articulate whether learners can see and contest the inferences made about them, or opt out of profiling while still using the tool.
4. **Intent-aware scaffolding (Thread C).** None distinguish answer-seeking-under-deadline from learn-deeply intent, or offer the learner an explicit, optional choice between the two.

## Positioning

The vendors have solved speed, scale, and cost. The open problem — and the research lane — is: *reliably inferring a learner's cognitive state from behavior alone, without collecting personal data, in a way that respects autonomy, and proving it generalizes across contexts.* That is Threads A+B+C integrated: research-grade, not just product-grade.

## Opportunity window

With under 5% of organizations on AI-native learning, the market is moving fast while its research foundations remain thin. A working prototype plus a validated user study could influence how the next generation of these platforms gets built — if the work moves quickly and is published.
