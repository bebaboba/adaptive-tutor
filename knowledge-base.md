# AI Education Research — Living Knowledge Base

**Project Owner:** Matthew Anderson
**Last Updated:** June 12, 2026
**Purpose:** Track research, tools, frameworks, and insights at the intersection of AI, learning science, and instructional design.

> Reference context for the prototype. The build spec (`../PROTOTYPE-SPEC.md`) draws on the
> Research Pillars and the three Core Research Threads below.

-----

## Research Pillars

### 1. Learning Science Foundations
Core principles that should guide AI in education — or expose where tools fall short.
- Cognitive load theory (Sweller) — working memory has limited capacity; minimize extraneous load while managing intrinsic load
- Working memory limits — Miller's "7 ± 2," now understood as highly context-dependent
- Retrieval practice & spacing effects
- Metacognition & self-regulated learning (SRL)
- Transfer of learning
- Feedback loops & formative assessment

### 2. AI in L&D & Enterprise Enablement
- Josh Bersin's Dynamic Enablement framework
- Synthesia 2026 report on AI & training; Training Industry outlook on generative AI
- Internal platform scaling lessons (5 → 145+ teams, 180k users)

### 3. Developer Education & Technical Certification
- Certification program design; technical onboarding & progression
- Hands-on learning in AI contexts; assessment design for technical skills

### 4. Personalized & Adaptive Learning Systems
- AI tutoring systems (strengths & gaps); adaptive sequencing
- Personalization without surveillance creep; feedback quality & timing

### 5. Curriculum & Instructional Design Evolving with AI
- Prompt engineering as pedagogy; content generation vs. curation
- Design patterns for human + AI learning; assessment in an age of capable AI

### 6. Landscape Tracking
- **Key organizations:** Anthropic, OpenAI, Coursera, MasterClass, AI-ALOE (NSF / Georgia Tech)
- **Emerging tools:** Axonify, AI-Learn
- (Researchers detailed in `key-researchers.md`)

-----

## Core Research Threads

### Thread A: Persistent Adaptive Tutor / "Learner-Tutor Buddy"
A tutor that builds a learner profile **over time** rather than starting fresh each session.
- Cognitive-load measurement is the *easier* half — inferable from pacing, error rates, time-to-completion, clarification requests.
- The *harder* half is behavioral/contextual: when someone learns best, whether they need examples before abstractions, whether they need productive struggle vs. get frustrated.

### Thread B: Privacy-Preserving Adaptive Tutoring
The defining constraint: infer learning style and cognitive load from **implicit behavioral signals alone** — minimal explicit data collection.
- Harder than questionnaire-based personalization (less ground truth) but more defensible and robust.
- **Gap:** literature largely treats privacy and personalization as competing pressures. Behavior-only understanding sits in that gap.
- Techniques: Federated Learning (FedProx > FedAvg on heterogeneous student data), differential privacy, on-device locality, anonymization, explainable AI.

### Thread C: Intent-Aware Learning Design
Sometimes the goal isn't learning — it's getting the task done.
- Distinguish **"I need the answer now to ship today"** from **"I need to understand this deeply."**
- Don't block the answer; make the learning *visible and optional* — e.g. "You've asked this three times. Want to actually learn it?"
- Ties to SRL (learner chooses effort) and Thread B (intent inferred from behavior).
- **Gap:** most adaptive systems either force the pathway or dump answers with no scaffolding. The middle path is underexplored.

-----

## Web Research Findings (June 12, 2026)
- Global student AI usage ~66% (2024) → ~92% (2025); high-ed adoption ~86% by early 2026.
- AI-ALOE (NSF, Georgia Tech) building a transformative model for online adult learning.
- RCTs show AI tutoring can outperform traditional in-class active learning; mechanism aligns with CLT.
- Cited impact (treat as advocacy, verify): ~30% higher completion; ~22% retention improvement.
- Privacy-preserving FL recommender on ASSISTments ~76% F1 (~92% of centralized XGBoost baseline).
- Caveat: effectiveness varies by prior knowledge / cognitive load / stage; long-term generalizability unproven.
