// Layer 3 — xAPI emission.
// Atomic, timestamped statements shaped as { actor, verb, object, result?, context }.
// Deliberately plain and readable — reviewers will read this. Statements are the
// only thing the inference layer (Layer 4) is allowed to see.

function randId(prefix) {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}`;
}

// One anonymous learner per session — a random id, no PII (no name/email/biometrics).
export const learnerActor = {
  objectType: 'Agent',
  account: { homePage: 'adaptive-tutor', name: randId('learner') },
};

export const tutorActor = {
  objectType: 'Agent',
  account: { homePage: 'adaptive-tutor', name: 'tutor' },
};

let seq = 0;
function stmt(actor, verb, object, extra = {}) {
  return {
    id: ++seq,
    at: Date.now(),
    actor,
    verb, // human-readable verb string, kept simple on purpose
    object, // { kind, name, id? }
    result: extra.result,
    context: extra.context,
  };
}

// ── Learner statements (the signal sources) ──────────────────────────────────
export const learner = {
  askedQuestion: (text) =>
    stmt(learnerActor, 'asked', { kind: 'question', name: 'a clarifying question' }, { context: { text } }),

  requestedHint: (problemId, level, { priorAttempts, elapsedMs }) =>
    stmt(learnerActor, 'requested', { kind: 'hint', name: `hint ${level}`, id: problemId },
      { result: { hintLevel: level, priorAttempts, elapsedMs } }),

  attemptedProblem: (problemId, { correct, timeToFirstAttemptMs, attemptNumber, text }) =>
    stmt(learnerActor, 'attempted', { kind: 'problem', name: problemId, id: problemId },
      { result: { correct, timeToFirstAttemptMs, attemptNumber }, context: { text } }),

  askedForAnswer: (problemId, { urgency } = {}) =>
    stmt(learnerActor, 'asked for', { kind: 'answer', name: 'the answer', id: problemId },
      { context: { urgency } }),

  // Comprehension against a learning objective (for per-objective LRS rollups).
  demonstratedObjective: (objectiveId, objectiveName, { correct }) =>
    stmt(learnerActor, 'demonstrated', { kind: 'objective', name: objectiveName, id: objectiveId }, { result: { correct } }),

  // Autonomy actions — the learner correcting or directing the system.
  overrode: (dimension, to) =>
    stmt(learnerActor, 'overrode', { kind: 'inference', name: dimension }, { result: { to } }),
  choseIntent: (intent) =>
    stmt(learnerActor, 'chose', { kind: 'intent', name: `intent: ${intent}` }, { result: { intent } }),
};

// ── Tutor statements ─────────────────────────────────────────────────────────
export const tutor = {
  responded: ({ mode, kind = 'response' }) =>
    stmt(tutorActor, 'provided', { kind, name: kind.replace(/-/g, ' ') }, { context: { mode } }),
};

// ── System statements (the adaptation decision — Layer 5) ────────────────────
export const systemActor = {
  objectType: 'Agent',
  account: { homePage: 'adaptive-tutor', name: 'system' },
};

export const system = {
  adapted: ({ mode, reason }) =>
    stmt(systemActor, 'adapted', { kind: 'adaptation', name: `mode → ${mode}` }, { context: { mode, reason } }),
};

// Short human-readable summary for the inspector feed.
export function summarize(s) {
  const name = s.actor?.account?.name;
  const who = name === 'tutor' ? 'tutor' : name === 'system' ? 'system' : 'learner';
  const obj = s.object?.name ?? s.object?.kind ?? '';
  let detail = '';
  const r = s.result || {};
  if (s.object?.kind === 'problem') detail = r.correct ? '— correct' : '— incorrect';
  else if (s.object?.kind === 'objective') detail = r.correct ? '— met' : '— not yet';
  else if (s.object?.kind === 'hint' && r.elapsedMs != null) detail = `(after ${Math.round(r.elapsedMs / 1000)}s, ${r.priorAttempts} attempt${r.priorAttempts === 1 ? '' : 's'})`;
  else if (s.verb === 'overrode') detail = `→ ${r.to}`;
  else if (s.context?.mode && s.verb !== 'chose') detail = `(${s.context.mode} mode)`;
  return `${who} ${s.verb} ${obj} ${detail}`.trim();
}
