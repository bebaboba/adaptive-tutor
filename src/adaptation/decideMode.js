// Layer 5 — adaptive control.
// Pure, explainable mapping from inferred state → the tutor's next mode. The
// reason string is surfaced in the inspector so the cause → effect is legible.
// Priority order matters: honor stated intent first, then rescue struggle,
// then stretch a thriving learner.

export function decideMode(inference) {
  const eng = inference.engagement.state;
  const fr = inference.frustration.state;
  const cf = inference.confusion.state;
  const it = inference.intent.state;

  // 1. Honor a clear answer-seeking intent (autonomy): answer, then offer the path.
  if (it === 'answer-seeking') {
    return {
      mode: 'direct-answer',
      reason: 'Intent reads as answer-seeking — give the answer directly, then offer the optional "why."',
    };
  }

  // 2. Struggling: confused AND frustrated → slow down with a worked example.
  if ((cf === 'likely' || cf === 'possible') && (fr === 'mild' || fr === 'elevated')) {
    return {
      mode: 'worked-example',
      reason: 'Confusion and frustration together — slow down and walk through one worked example.',
    };
  }

  // 2b. Strong single struggle signal also routes to a worked example.
  if (cf === 'likely' || fr === 'elevated') {
    return {
      mode: 'worked-example',
      reason: `${cf === 'likely' ? 'Confusion' : 'Frustration'} is running high — switch to a worked example and reassure.`,
    };
  }

  // 3. Thriving: high engagement, no struggle → introduce a desirable difficulty.
  if (eng === 'high' && fr === 'low' && cf === 'low') {
    return {
      mode: 'stretch',
      reason: 'High engagement with no signs of struggle — introduce a productive difficulty.',
    };
  }

  return { mode: 'neutral', reason: 'No strong signal yet — teach responsively and offer choices.' };
}

export default decideMode;
