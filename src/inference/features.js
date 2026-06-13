// Layer 4 (part 1) — feature extraction.
// Pure functions over the xAPI event log. These derived features — not the raw
// statements — are what the heuristic estimators consume. Kept readable so a
// reviewer can trace exactly what drives an inference.

const isTutor = (e) => e.actor?.account?.name === 'tutor';

export function extractFeatures(events) {
  const learnerEvents = events.filter((e) => !isTutor(e));

  const clarifying = learnerEvents.filter((e) => e.object?.kind === 'question');
  const hints = learnerEvents
    .filter((e) => e.object?.kind === 'hint')
    .map((e) => ({ problemId: e.object.id, ...e.result, at: e.at }));
  const attempts = learnerEvents
    .filter((e) => e.object?.kind === 'problem')
    .map((e) => ({ problemId: e.object.id, ...e.result, at: e.at }));
  const answerSeeks = learnerEvents.filter((e) => e.object?.kind === 'answer');

  const byProblem = {};
  for (const a of attempts) (byProblem[a.problemId] ??= { attempts: [], hints: 0 }).attempts.push(a);
  for (const h of hints) (byProblem[h.problemId] ??= { attempts: [], hints: 0 }).hints++;

  const incorrect = attempts.filter((a) => a.correct === false);
  const correct = attempts.filter((a) => a.correct === true);

  // Most-recent run of consecutive incorrect attempts (error-recovery signal).
  let incorrectStreak = 0;
  for (let i = attempts.length - 1; i >= 0; i--) {
    if (attempts[i].correct === false) incorrectStreak++;
    else break;
  }

  const problemsWithMultipleIncorrect = Object.values(byProblem).filter(
    (p) => p.attempts.filter((a) => a.correct === false).length >= 2
  ).length;
  const retries = Object.values(byProblem).filter((p) => p.attempts.length >= 2).length;

  const avgTimeToFirstAttemptMs = attempts.length
    ? Math.round(attempts.reduce((s, a) => s + (a.timeToFirstAttemptMs || 0), 0) / attempts.length)
    : null;

  // Wrong answers that came back very fast = systematic guessing rather than
  // coherent adjustment (a frustration / disengagement tell).
  const fastIncorrect = incorrect.filter((a) => (a.timeToFirstAttemptMs ?? Infinity) < 8000).length;

  return {
    clarifyingCount: clarifying.length,
    attemptCount: attempts.length,
    correctCount: correct.length,
    incorrectCount: incorrect.length,
    incorrectStreak,
    problemsWithMultipleIncorrect,
    retries,
    hintCount: hints.length,
    hintEscalations: hints.filter((h) => (h.hintLevel ?? 0) >= 2).length,
    hintAfterAttempt: hints.filter((h) => (h.priorAttempts ?? 0) > 0).length,
    answerSeekCount: answerSeeks.length,
    avgTimeToFirstAttemptMs,
    fastIncorrect,
    totalLearnerActions: learnerEvents.length,
  };
}

export default extractFeatures;
