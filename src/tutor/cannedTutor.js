// Keyless fallback. When no ANTHROPIC_API_KEY is configured (e.g. a reviewer
// running the app cold, or local `vite dev` with no serverless function), the
// tutor uses these canned, lesson-aware replies so the full pipeline still
// demonstrates. Not smart — just enough to drive behavior → xAPI → inference.

const CANNED = {
  welcome:
    "Hi! We're looking at spaced repetition — why spreading study out beats cramming. Want to start with a quick idea, or jump straight to a practice problem and see how it feels?",
  hint:
    "Here's a nudge: think about what happens to a memory in the gaps between reviews. The little bit of forgetting is doing useful work. Want to take a guess now?",
  answer:
    "Short version: space your reviews out and let a little forgetting happen between them — retrieving after partial forgetting is what strengthens memory. Want the 'why' behind that, or is that enough?",
  example:
    "Let's walk one through. Say you learn 10 terms today. If you review them tomorrow, then in 3 days, then a week later, each review catches you just as you're starting to forget — and that effortful recall is what locks them in. Compare that to re-reading them 5 times tonight, which feels productive but fades fast. Does the difference make sense?",
  encourage:
    "Good question. The core idea: review right before you'd forget, and expand the gaps as recall succeeds. What part would you like to dig into — the spacing effect, desirable difficulty, or the schedule?",
};

export function cannedTutor(messages, mode = 'neutral') {
  const userTurns = messages.filter((m) => m.role === 'user');
  const last = (userTurns[userTurns.length - 1]?.content || '').toLowerCase();

  if (userTurns.length <= 1 && !last) return CANNED.welcome;
  if (mode === 'worked-example') return CANNED.example;
  if (/answer|just tell|hurry|deadline|quick/.test(last)) return CANNED.answer;
  if (/hint|stuck|help|don't (get|know)|confused/.test(last)) return CANNED.hint;
  if (/example|show me|how/.test(last)) return CANNED.example;
  if (userTurns.length <= 1) return CANNED.welcome;
  return CANNED.encourage;
}

export default cannedTutor;
