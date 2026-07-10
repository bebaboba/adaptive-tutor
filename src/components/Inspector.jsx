import { useEffect, useRef, useState } from 'react';
import { summarize } from '../xapi/statements.js';
import InferredState from './InferredState.jsx';
import Adaptation from './Adaptation.jsx';

function timeStr(ms) {
  return new Date(ms).toLocaleTimeString([], { hour12: false, minute: '2-digit', second: '2-digit' });
}

const ACTOR_BADGE = {
  tutor: 'bg-violet-100 text-violet-700',
  system: 'bg-sky-100 text-sky-700',
  learner: 'bg-amber-100 text-amber-800',
};

function EventCard({ s }) {
  const [open, setOpen] = useState(false);
  const who = s.actor?.account?.name === 'tutor' ? 'tutor' : s.actor?.account?.name === 'system' ? 'system' : 'learner';
  const isAdaptation = s.object?.kind === 'adaptation';
  return (
    <div className={'rounded-lg border px-3 py-2 ' + (isAdaptation ? 'border-accent/30 bg-accent/10' : 'border-border bg-surface')}>
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className={'text-[10px] px-1.5 py-0.5 rounded font-semibold uppercase ' + ACTOR_BADGE[who]}>
            {who}
          </span>
          <span className="text-sm text-text truncate">{summarize(s).replace(/^(tutor|learner|system)\s/, '')}</span>
        </div>
        <span className="text-[10px] text-muted shrink-0">{timeStr(s.at)}</span>
      </div>
      {isAdaptation && s.context?.reason && (
        <p className="text-[11px] text-accent mt-1">↳ {s.context.reason}</p>
      )}

      <button onClick={() => setOpen((o) => !o)} className="mt-1 text-[10px] text-muted hover:text-text">
        {open ? '▾ hide xAPI' : '▸ view xAPI'}
      </button>
      {open && (
        <pre className="mt-1 text-[10px] leading-relaxed bg-black text-slate-100 rounded p-2 overflow-x-auto">
{JSON.stringify({ actor: s.actor.account.name, verb: s.verb, object: s.object, result: s.result, context: s.context }, null, 2)}
        </pre>
      )}
    </div>
  );
}

export default function Inspector({ events, inference, adaptation }) {
  const endRef = useRef(null);
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [events.length]);

  return (
    <section className="flex flex-col min-h-0 bg-bg">
      <div className="px-3 py-2 flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-muted bg-surfacealt border-b border-border">
        <span>Inspector · show your work</span>
        <span className="text-muted normal-case font-normal">{events.length} events</span>
      </div>

      {inference && (
        <div className="p-3 border-b border-border bg-bg">
          <InferredState inference={inference} />
          {adaptation && <Adaptation mode={adaptation.mode} reason={adaptation.reason} />}
        </div>
      )}

      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {events.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border bg-surface p-6 text-center">
            <p className="text-sm text-muted">
              Work a problem or message the tutor on the left. Each action appears here as an
              atomic <span className="text-accent font-medium">xAPI statement</span>.
            </p>
            <p className="text-xs text-muted mt-2">The inferred state and adaptation above update as those statements land.</p>
          </div>
        ) : (
          events.map((s) => <EventCard key={s.id} s={s} />)
        )}
        <div ref={endRef} />
      </div>
    </section>
  );
}
