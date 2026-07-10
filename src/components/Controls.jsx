import { useState } from 'react';
import { describeRead } from '../inference/describe.js';
import { learner } from '../xapi/statements.js';

/* The autonomy & transparency controls — the ethical spine of the demo:
   (1) an explicit intent toggle the learner owns,
   (2) "what do you think I'm struggling with?" surfaces the inference in plain
       language, and
   (3) contest / override, which the learner can use to correct the system.
   (4) the session-scoped note + reset reinforce that nothing persists. */

function IntentToggle({ value, onChange }) {
  const opts = [
    ['auto', 'Auto'],
    ['quick', 'Quick answer'],
    ['deep', 'Learn it deeply'],
  ];
  return (
    <div className="inline-flex rounded-lg border border-border overflow-hidden text-xs">
      {opts.map(([v, label]) => (
        <button
          key={v}
          onClick={() => onChange(v)}
          className={'px-2.5 py-1 ' + (value === v ? 'bg-accent text-bg' : 'bg-surface text-muted hover:bg-surfacealt')}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

export default function Controls({ inference, selfReport, setSelfReport, emit, onReset }) {
  const [showRead, setShowRead] = useState(false);

  const setIntent = (v) => {
    const intent = v === 'auto' ? null : v;
    setSelfReport((s) => ({ ...s, intent }));
    if (intent) emit(learner.choseIntent(intent === 'quick' ? 'quick-answer' : 'learn-deeply'));
  };

  const contest = (struggle) => {
    setSelfReport((s) => ({ ...s, struggle }));
    emit(learner.overrode('struggle', struggle));
    setShowRead(false);
  };

  return (
    <div className="rounded-lg border border-border bg-surface p-3 space-y-3">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-muted">I want to:</span>
          <IntentToggle value={selfReport.intent || 'auto'} onChange={setIntent} />
        </div>
        <button onClick={onReset} className="text-xs text-muted hover:text-text">
          Reset session
        </button>
      </div>

      <div>
        <button onClick={() => setShowRead((v) => !v)} className="text-xs font-medium text-accent hover:underline">
          What do you think I'm struggling with?
        </button>

        {showRead && (
          <div className="mt-2 rounded-md bg-accent/10 border border-accent/30 p-3">
            <p className="text-sm text-text">{describeRead(inference)}</p>
            <p className="text-[11px] text-muted mt-1">A heuristic read — you're in control, so correct it if it's off.</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <button onClick={() => setShowRead(false)} className="rounded-md border border-border px-2.5 py-1 text-xs text-muted">
                That's about right
              </button>
              <button onClick={() => contest('got-this')} className="rounded-md bg-emerald-600 text-white px-2.5 py-1 text-xs font-medium">
                No — I've got this
              </button>
              <button onClick={() => contest('stuck')} className="rounded-md bg-rose-600 text-white px-2.5 py-1 text-xs font-medium">
                Actually, I'm stuck
              </button>
            </div>
          </div>
        )}

        {selfReport.struggle && (
          <p className="text-[11px] text-muted mt-1">
            You told the tutor:{' '}
            <span className="font-medium">{selfReport.struggle === 'got-this' ? "you've got this" : "you're stuck"}</span>.{' '}
            <button onClick={() => setSelfReport((s) => ({ ...s, struggle: null }))} className="text-accent hover:underline">
              clear
            </button>
          </p>
        )}
      </div>
    </div>
  );
}
