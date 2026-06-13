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
    <div className="inline-flex rounded-lg border border-slate-300 overflow-hidden text-xs">
      {opts.map(([v, label]) => (
        <button
          key={v}
          onClick={() => onChange(v)}
          className={'px-2.5 py-1 ' + (value === v ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-50')}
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
    <div className="rounded-lg border border-slate-200 bg-white p-3 space-y-3">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-slate-600">I want to:</span>
          <IntentToggle value={selfReport.intent || 'auto'} onChange={setIntent} />
        </div>
        <button onClick={onReset} className="text-xs text-slate-400 hover:text-slate-600">
          Reset session
        </button>
      </div>

      <div>
        <button onClick={() => setShowRead((v) => !v)} className="text-xs font-medium text-indigo-600 hover:underline">
          What do you think I'm struggling with?
        </button>

        {showRead && (
          <div className="mt-2 rounded-md bg-indigo-50 border border-indigo-200 p-3">
            <p className="text-sm text-slate-700">{describeRead(inference)}</p>
            <p className="text-[11px] text-slate-400 mt-1">A heuristic read — you're in control, so correct it if it's off.</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <button onClick={() => setShowRead(false)} className="rounded-md border border-slate-300 px-2.5 py-1 text-xs text-slate-600">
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
          <p className="text-[11px] text-slate-500 mt-1">
            You told the tutor:{' '}
            <span className="font-medium">{selfReport.struggle === 'got-this' ? "you've got this" : "you're stuck"}</span>.{' '}
            <button onClick={() => setSelfReport((s) => ({ ...s, struggle: null }))} className="text-indigo-600 hover:underline">
              clear
            </button>
          </p>
        )}
      </div>
    </div>
  );
}
