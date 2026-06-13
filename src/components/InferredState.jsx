/* Renders the current heuristic inference: four dimensions, each with its state,
   a confidence bar, and the features that drove it. This is the honest core of
   the inspector — confidence is shown on every estimate, and "why" is never
   hidden. Phase 4 adds the adaptation that each state triggers. */

const STATE_COLOR = {
  high: 'bg-emerald-100 text-emerald-800',
  moderate: 'bg-sky-100 text-sky-800',
  elevated: 'bg-rose-100 text-rose-800',
  mild: 'bg-amber-100 text-amber-800',
  likely: 'bg-rose-100 text-rose-800',
  possible: 'bg-amber-100 text-amber-800',
  'answer-seeking': 'bg-violet-100 text-violet-800',
  'learn-deeply': 'bg-emerald-100 text-emerald-800',
  low: 'bg-slate-100 text-slate-500',
  unclear: 'bg-slate-100 text-slate-500',
};

function Dimension({ est }) {
  const pct = Math.round(est.confidence * 100);
  return (
    <div className="py-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-600 capitalize">{est.dimension}</span>
          <span className={'text-[11px] px-2 py-0.5 rounded-full font-medium ' + (STATE_COLOR[est.state] || STATE_COLOR.low)}>
            {est.state}
          </span>
          {est.overridden && <span className="text-[10px] text-indigo-600 font-medium">· set by you</span>}
        </div>
        <span className="text-[10px] text-slate-400">confidence {pct}%</span>
      </div>
      <div className="h-1 bg-slate-200 rounded mt-1 overflow-hidden">
        <div className="h-full bg-slate-400" style={{ width: `${pct}%` }} />
      </div>
      <ul className="mt-1 space-y-0.5">
        {est.drivers.map((d, i) => (
          <li key={i} className="text-[11px] text-slate-500 flex gap-1">
            <span className="text-slate-300">•</span>
            <span>{d}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function InferredState({ inference }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3">
      <div className="flex items-center justify-between mb-1">
        <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">Inferred state</span>
        <span className="text-[10px] text-slate-400">heuristic · updates live</span>
      </div>
      <div className="divide-y divide-slate-100">
        <Dimension est={inference.engagement} />
        <Dimension est={inference.frustration} />
        <Dimension est={inference.confusion} />
        <Dimension est={inference.intent} />
      </div>
    </div>
  );
}
