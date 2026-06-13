import { useRef, useState } from 'react';
import { learner } from '../xapi/statements.js';

/* Interactive practice problems. These generate the cleanest behavioral signal:
   hint escalation (with timing + prior attempts), timed attempts, retries, and
   explicit answer-seeking. Correctness is self-assessed against the reference
   answer — honest for a prototype, and it's the learner's own signal. */
function Problem({ problem, index, emit, objectives }) {
  const startedAt = useRef(null);
  const firstCheckAt = useRef(null);
  const [text, setText] = useState('');
  const [hintsShown, setHintsShown] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [assessing, setAssessing] = useState(false);
  const [result, setResult] = useState(null); // 'correct' | 'incorrect' | 'revealed'

  const start = () => {
    if (!startedAt.current) startedAt.current = Date.now();
  };

  const showHint = () => {
    if (hintsShown >= problem.hints.length) return;
    start();
    const level = hintsShown + 1;
    setHintsShown(level);
    emit(
      learner.requestedHint(problem.id, level, {
        priorAttempts: attempts,
        elapsedMs: Date.now() - startedAt.current,
      })
    );
  };

  const check = () => {
    if (!text.trim()) return;
    start();
    if (!firstCheckAt.current) firstCheckAt.current = Date.now();
    setShowAnswer(true);
    setAssessing(true);
  };

  const assess = (correct) => {
    const n = attempts + 1;
    setAttempts(n);
    setAssessing(false);
    setResult(correct ? 'correct' : 'incorrect');
    emit(
      learner.attemptedProblem(problem.id, {
        correct,
        timeToFirstAttemptMs: firstCheckAt.current - (startedAt.current || firstCheckAt.current),
        attemptNumber: n,
        text: text.trim(),
      })
    );
    // Roll the outcome up to each learning objective this problem assesses.
    (problem.objectives || []).forEach((objId) => {
      const obj = objectives?.find((o) => o.id === objId);
      emit(learner.demonstratedObjective(objId, obj ? obj.text : objId, { correct }));
    });
  };

  const tryAgain = () => {
    setShowAnswer(false);
    setAssessing(false);
    setResult(null);
  };

  const justShowAnswer = () => {
    start();
    setShowAnswer(true);
    setAssessing(false);
    setResult('revealed');
    emit(learner.askedForAnswer(problem.id));
  };

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4 space-y-3">
      <p className="text-sm text-slate-800">
        <span className="font-semibold text-slate-500 mr-1">{index + 1}.</span>
        {problem.prompt}
      </p>

      <textarea
        value={text}
        onFocus={start}
        onChange={(e) => setText(e.target.value)}
        rows={2}
        placeholder="Type your answer…"
        className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
      />

      {hintsShown > 0 && (
        <ul className="space-y-1">
          {problem.hints.slice(0, hintsShown).map((h, i) => (
            <li key={i} className="text-xs text-indigo-700 bg-indigo-50 rounded px-2 py-1">
              Hint {i + 1}: {h}
            </li>
          ))}
        </ul>
      )}

      <div className="flex flex-wrap gap-2 text-sm">
        <button
          onClick={check}
          disabled={!text.trim() || assessing}
          className="rounded-md bg-indigo-600 text-white px-3 py-1.5 font-medium disabled:opacity-40"
        >
          Check
        </button>
        <button
          onClick={showHint}
          disabled={hintsShown >= problem.hints.length}
          className="rounded-md border border-slate-300 px-3 py-1.5 text-slate-700 disabled:opacity-40"
        >
          {hintsShown >= problem.hints.length ? 'No more hints' : `Hint (${problem.hints.length - hintsShown} left)`}
        </button>
        <button onClick={justShowAnswer} className="rounded-md px-3 py-1.5 text-slate-500 hover:text-slate-700">
          Just show me the answer
        </button>
      </div>

      {showAnswer && (
        <div className="rounded-md bg-slate-50 border border-slate-200 p-3">
          <div className="text-xs font-semibold text-slate-500 mb-1">Reference answer</div>
          <p className="text-sm text-slate-700">{problem.answer}</p>

          {assessing && (
            <div className="mt-3 flex items-center gap-2">
              <span className="text-xs text-slate-500">How did you do?</span>
              <button onClick={() => assess(true)} className="rounded-md bg-emerald-600 text-white px-2.5 py-1 text-xs font-medium">
                I had it right
              </button>
              <button onClick={() => assess(false)} className="rounded-md bg-rose-600 text-white px-2.5 py-1 text-xs font-medium">
                Not quite
              </button>
            </div>
          )}

          {result === 'incorrect' && !assessing && (
            <button onClick={tryAgain} className="mt-3 text-xs text-indigo-600 hover:underline">
              Try again →
            </button>
          )}
          {result === 'correct' && !assessing && (
            <div className="mt-2 text-xs text-emerald-700 font-medium">Nice — marked correct.</div>
          )}
        </div>
      )}
    </div>
  );
}

export default function Practice({ problems, objectives, emit }) {
  return (
    <div>
      <h3 className="text-sm font-semibold text-slate-700 mb-2">Practice</h3>
      <div className="space-y-3">
        {problems.map((p, i) => (
          <Problem key={p.id} problem={p} index={i} emit={emit} objectives={objectives} />
        ))}
      </div>
    </div>
  );
}
