import { useEffect, useRef, useState } from 'react';
import { summarize } from '../xapi/statements.js';
import InferredState from './InferredState.jsx';
import Adaptation from './Adaptation.jsx';

function timeStr(ms) {
  return new Date(ms).toLocaleTimeString([], { hour12: false, minute: '2-digit', second: '2-digit' });
}

const ACTOR_BADGE = {
  tutor: 'bg-violet-100 text-violet-700',
  system: 'bg-indigo-100 text-indigo-700',
  learner: 'bg-sky-100 text-sky-700',
};

function EventCard({ s }) {
  const [open, setOpen] = useState(false);
  const who = s.actor?.account?.name === 'tutor' ? 'tutor' : s.actor?.account?.name === 'system' ? 'system' : 'learner';
  const isAdaptation = s.object?.kind === 'adaptation';
  return (
    <div className={'rounded-lg border px-3 py-2 ' + (isAdaptation ? 'border-indigo-200 bg-indigo-50' : 'border-slate-200 bg-white')}>
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className={'text-[10px] px-1.5 py-0.5 rounded font-semibold uppercase ' + ACTOR_BADGE[who]}>
            {who}
          </span>
          <span className="text-sm text-slate-800 truncate">{summarize(s).replace(/^(tutor|learner|system)\s/, '')}</span>
        </div>
        <span className="text-[10px] text-slate-400 shrink-0">{timeStr(s.at)}</span>
      </div>
      {isAdaptation && s.context?.reason && (
        <p className="text-[11px] text-indigo-700 mt-1">↳ {s.context.reason}</p>
      )}

      <button onClick={() => setOpen((o) => !o)} className="mt-1 text-[10px] text-slate-400 hover:text-slate-600">
        {open ? '▾ hide xAPI' : '▸ view xAPI'}
      </button>
      {open && (
        <pre className="mt-1 text-[10px] leading-relaxed bg-slate-900 text-slate-100 rounded p-2 overflow-x-auto">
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
    <section className="flex flex-col min-h-0 bg-slate-50">
      <div className="px-3 py-2 flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-slate-500 bg-slate-100 border-b border-slate-200">
        <span>Inspector · show your work</span>
        <span className="text-slate-400 normal-case font-normal">{events.length} events</span>
      </div>

      {inference && (
        <div className="p-3 border-b border-slate-200 bg-slate-50">
          <InferredState inference={inference} />
          {adaptation && <Adaptation mode={adaptation.mode} reason={adaptation.reason} />}
        </div>
      )}

      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {events.length === 0 ? (
          <div className="rounded-lg border border-dashed border-slate-300 bg-white p-6 text-center">
            <p className="text-sm text-slate-500">
              Work a problem or message the tutor on the left. Each action appears here as an
              atomic <span className="text-indigo-600 font-medium">xAPI statement</span>.
            </p>
            <p className="text-xs text-slate-400 mt-2">The inferred state and adaptation above update as those statements land.</p>
          </div>
        ) : (
          events.map((s) => <EventCard key={s.id} s={s} />)
        )}
        <div ref={endRef} />
      </div>
    </section>
  );
}
