# Informed Consent & Ethical Disclosure
## Behavior-Based Personalization in Conversational AI Tutoring — Adult / Enterprise Study

**Research organization:** [Your organization]
**Principal investigator:** [Name & contact]
**Study duration:** [Dates]
**Grounding framework:** Rose Luckin's ethical controls for AI in education
**Population:** Adults and enterprise employees (direct consent; no parental gatekeeping required)

> Template — adapt bracketed fields, and have it reviewed by your organization's legal/privacy function and (if applicable) an ethics board before use.

---

## Part 1 — What we're studying (plain language)

You'll interact with an AI tutor that adapts to how you learn. It answers your questions, offers explanations and examples, and scaffolds problem-solving. Unlike a standard chatbot, it watches *how* you interact — what you ask about, what you repeat, how long you pause before asking for help — and uses those patterns to personalize.

What we are **not** doing: no cameras, no emotion tracking via biometrics, no demographic data. We look only at your interaction with the tutor itself.

## Part 2 — What data we collect and why

**We record:** the questions you ask and answers given; time spent per problem; whether and in what order you request hints, examples, or explanations; number of attempts before moving on; timestamps. Stored as xAPI statements (a standard learning-data format).

**We do not collect:** your name, email, or demographics (a random ID is used instead); video, audio, or biometrics; data from other systems or courses.

**Why:** to develop and test models that estimate whether you're confused, frustrated, engaged, or answer-seeking — from interaction patterns alone — so the tutor can adapt in real time.

## Part 3 — The honest stuff

1. **This is experimental.** We do not yet know whether behavior-only inference works reliably. The tutor may guess well, guess wrong, or miss what you need. You are helping us find out.
2. **No permanent profile.** Your learner model is session-scoped — it exists to help the tutor adapt in the moment, not to follow you across courses or organizations. After the study, detailed logs are de-identified.
3. **You can see and contest inferences.** Ask the tutor what it thinks you're struggling with and it will tell you. If it infers something wrong, you can override it.
4. **You control your learning intent.** The tutor may ask whether you want a quick answer or to understand deeply. You choose. We don't force a pathway.
5. **De-identification.** Logs link to a random ID, not your name. Findings are reported as aggregate patterns, never "Employee X was confused about Y."
6. **You can withdraw** at any time, delete your data, decline to have your session used for model training, or request your raw logs.

## Part 4 — Risks & limitations

- **Privacy:** even de-identified, a data breach could expose interaction records. We use standard encryption and access controls; no system is perfectly secure.
- **Inference error:** the tutor may misread your state and offer unhelpful suggestions — frustrating, not harmful; you can always redirect it.
- **Bias:** if training data skews toward certain learners, the tutor may serve you worse. We test across diverse learners to detect this.
- **Over-reliance:** this is a prototype for learning *with* AI, not depending on it.

## Part 5 — Alignment with Luckin's ethical controls

- **Learning-outcome alignment** — supports both immediate problem-solving and deep understanding; not optimized purely for speed/completion.
- **User agency** — you choose intent and can override inferences; you stay in control.
- **Data governance** — interaction data only; de-identification built in; data available or deletable on request.
- **Privacy** — session-scoped profiling; no persistent post-study model; encrypted storage.
- **Explainability** — the tutor can explain why it's personalizing a given way.
- **Transparency about the system itself** — we disclose experimental status and decline to claim accuracy we haven't demonstrated.
- **Equity & access** — testing across diverse learners; results analyzed by subgroup.
- **Ongoing evaluation, human oversight, accountability** — researcher observation during sessions; findings shared; data practices auditable by your organization.

## Part 6 — What happens next

You'll complete [3–5] modules ([30–45] min each) while the tutor adapts. A researcher may observe a session to code your affective state using a standard protocol (e.g. BROMP), to check whether the tutor's inferences match reality. Afterward we analyze patterns and train detectors on de-identified data, share findings with your organization, and may publish. Your data is not sold, not shared with third parties, and not used for hiring or performance decisions.

## Consent

By signing, you agree to participate voluntarily, allow collection and analysis of your interaction data as described, acknowledge the risks and limitations, and understand you may withdraw at any time without penalty.

Participant name: __________________  Signature: __________________  Date: __________

Researcher: __________________  Contact for questions: [email / phone]
