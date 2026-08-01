// Layer 4 (part 2) — heuristic state estimators.
// Transparent rule-based mappings from features → state, with explicit
// thresholds and the driving features attached. NOT a trained or validated
// detector — illustrative by design (see ethical-disclosure.md). Confidence
// grows with the amount of relevant evidence, so early estimates read as low.

import { extractFeatures } from './features.js';

const clamp = (x) => Math.max(0, Math.min(1, x));
// Confidence grows with evidence but is CAPPED below 1 on purpose: this is a
// heuristic, not a validated detector, so it should never claim certainty.
const conf = (evidence) => Math.min(0.85, clamp(0.2 + evidence * 0.15));

function engagement(f) {
  const drivers = [];
  let score = 0;
  if (f.clarifyingCount) { score += f.clarifyingCount; drivers.push(`asked ${f.clarifyingCount} clarifying question${f.clarifyingCount > 1 ? 's' : ''}`); }
  if (f.attemptCount) { score += f.attemptCount * 0.6; drivers.push(`attempted ${f.attemptCount} problem${f.attemptCount > 1 ? 's' : ''} before revealing`); }
  if (f.hintAfterAttempt) { score += f.hintAfterAttempt * 0.4; drivers.push('used hints after trying (sense-making)'); }
  if (f.answerSeekCount) { score -= f.answerSeekCount; drivers.push(`asked for the answer ${f.answerSeekCount}× (passive)`); }
  const state = score >= 2.5 ? 'high' : score >= 0.8 ? 'moderate' : 'low';
  return { dimension: 'engagement', state, confidence: conf(f.clarifyingCount + f.attemptCount + f.answerSeekCount), drivers: drivers.length ? drivers : ['not enough signal yet'] };
}

function frustration(f) {
  const drivers = [];
  let score = 0;
  // Explicit self-report first, and weighted to dominate: a learner who says
  // they're frustrated shouldn't need to also match a behavioral pattern
  // before the system believes them.
  if (f.selfReportedFrustration) { score += f.selfReportedFrustration * 2.5; drivers.push('said directly they were frustrated'); }
  if (f.incorrectStreak >= 2) { score += f.incorrectStreak; drivers.push(`${f.incorrectStreak} incorrect attempts in a row`); }
  else if (f.incorrectCount) { score += f.incorrectCount * 0.5; drivers.push(`${f.incorrectCount} incorrect attempt${f.incorrectCount > 1 ? 's' : ''}`); }
  if (f.hintEscalations) { score += f.hintEscalations; drivers.push('escalated to the deepest hint'); }
  if (f.retries) { score += f.retries * 0.5; drivers.push(`retried ${f.retries} problem${f.retries > 1 ? 's' : ''}`); }
  if (f.fastIncorrect) { score += f.fastIncorrect * 0.5; drivers.push('fast wrong answers (short time-to-attempt)'); }
  const state = score >= 2.5 ? 'elevated' : score >= 1 ? 'mild' : 'low';
  return { dimension: 'frustration', state, confidence: conf(f.incorrectCount + f.hintCount + f.retries + f.selfReportedFrustration), drivers: drivers.length ? drivers : ['no frustration signal'] };
}

function confusion(f) {
  const drivers = [];
  let score = 0;
  // Same principle as frustration: explicit self-report ("I'm confused",
  // "give me a hint") outweighs indirect behavioral proxies on its own.
  if (f.selfReportedConfusion) { score += f.selfReportedConfusion * 2; drivers.push('said directly they were confused'); }
  if (f.problemsWithMultipleIncorrect) { score += f.problemsWithMultipleIncorrect * 1.5; drivers.push('multiple incorrect attempts on the same problem'); }
  if (f.hintEscalations) { score += f.hintEscalations * 0.7; drivers.push('needed the deepest hint'); }
  if (f.clarifyingCount >= 2) { score += 0.7; drivers.push('repeated clarifying questions'); }
  const state = score >= 2 ? 'likely' : score >= 0.8 ? 'possible' : 'low';
  return { dimension: 'confusion', state, confidence: conf(f.incorrectCount + f.hintCount + f.clarifyingCount + f.selfReportedConfusion), drivers: drivers.length ? drivers : ['no confusion signal'] };
}

function intent(f) {
  const drivers = [];
  let state;
  if (f.answerSeekCount && f.attemptCount === 0) { state = 'answer-seeking'; drivers.push('asked for the answer without attempting'); }
  else if (f.answerSeekCount > f.attemptCount) { state = 'answer-seeking'; drivers.push('more answer-requests than attempts'); }
  else if (f.attemptCount && (f.clarifyingCount || f.hintAfterAttempt)) { state = 'learn-deeply'; drivers.push('attempts + clarifying/hints (working to understand)'); }
  else if (f.attemptCount) { state = 'learn-deeply'; drivers.push('attempting problems before revealing'); }
  else { state = 'unclear'; drivers.push('not enough signal yet'); }
  return { dimension: 'intent', state, confidence: conf(f.answerSeekCount + f.attemptCount + f.clarifyingCount), drivers };
}

export function infer(events) {
  const f = extractFeatures(events);
  return {
    features: f,
    engagement: engagement(f),
    frustration: frustration(f),
    confusion: confusion(f),
    intent: intent(f),
  };
}

export default infer;
