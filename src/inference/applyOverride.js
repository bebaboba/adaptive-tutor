// Autonomy: the learner's own report overrides the heuristic. When a learner
// says "I've got this" or "I'm stuck", or picks an explicit intent, that becomes
// ground truth for the affected dimension — the system defers to the human.
// Overridden dimensions are flagged so the inspector can show "set by you".

function dim(dimension, state, drivers, confidence = 0.9) {
  return { dimension, state, confidence, drivers, overridden: true };
}

export function applyOverride(inference, selfReport = {}) {
  const out = { ...inference };

  if (selfReport.struggle === 'got-this') {
    out.frustration = dim('frustration', 'low', ['you said you’ve got this (learner-reported)']);
    out.confusion = dim('confusion', 'low', ['you said you’ve got this (learner-reported)']);
  } else if (selfReport.struggle === 'stuck') {
    out.confusion = dim('confusion', 'likely', ['you said you’re stuck (learner-reported)']);
    if (out.frustration.state === 'low') {
      out.frustration = dim('frustration', 'mild', ['you said you’re stuck (learner-reported)']);
    }
  }

  if (selfReport.intent === 'quick') {
    out.intent = dim('intent', 'answer-seeking', ['you chose “quick answer” (learner-reported)'], 0.95);
  } else if (selfReport.intent === 'deep') {
    out.intent = dim('intent', 'learn-deeply', ['you chose “learn it deeply” (learner-reported)'], 0.95);
  }

  return out;
}

export default applyOverride;
