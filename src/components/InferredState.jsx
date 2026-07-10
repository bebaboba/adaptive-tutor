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
  low: 'bg-surfacealt text-muted',
  unclear: 'bg-surfacealt text-muted',
};

function Dimension({ est }) {
  const pct = Math.round(est.confidence * 100);
  return (
    <div className="py-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-muted capitalize">{est.dimension}</span>
          <span className={'text-[11px] px-2 py-0.5 rounded-full font-medium ' + (STATE_COLOR[est.state] || STATE_COLOR.low)}>
            {est.state}
          </span>
          {est.overridden && <span className="text-[10px] text-accent font-medium">· set by you</span>}
        </div>
        <span className="text-[10px] text-muted">confidence {pct}%</span>
      </div>
      <div className="h-1 bg-surfacealt rounded mt-1 overflow-hidden">
        <div className="h-full bg-accent" style={{ width: `${pct}%` }} />
      </div>
      <ul className="mt-1 space-y-0.5">
        {est.drivers.map((d, i) => (
          <li key={i} className="text-[11px] text-muted flex gap-1">
            <span className="text-muted">•</span>
            <span>{d}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function InferredState({ inference }) {
  return (
    <div className="rounded-lg border border-border bg-surface p-3">
      <div className="flex items-center justify-between mb-1">
        <span className="text-xs font-semibold uppercase tracking-wide text-muted">Inferred state</span>
        <span className="text-[10px] text-muted">heuristic · updates live</span>
      </div>
      <div className="divide-y divide-border">
        <Dimension est={inference.engagement} />
        <Dimension est={inference.frustration} />
        <Dimension est={inference.confusion} />
        <Dimension est={inference.intent} />
      </div>
    </div>
  );
}
