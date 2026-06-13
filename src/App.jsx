import { useEffect, useMemo, useRef, useState } from 'react';
import lesson from './content/lesson.js';
import Tutor from './components/Tutor.jsx';
import Practice from './components/Practice.jsx';
import Inspector from './components/Inspector.jsx';
import Controls from './components/Controls.jsx';
import { infer } from './inference/infer.js';
import { applyOverride } from './inference/applyOverride.js';
import { decideMode } from './adaptation/decideMode.js';
import { system } from './xapi/statements.js';
import { reportToLRS } from './xapi/report.js';

function Banner() {
  return (
    <div className="bg-amber-50 border-b border-amber-200 text-amber-900 text-sm px-4 py-2 text-center">
      <span className="font-semibold">Heads up:</span> inferences shown here are{' '}
      <span className="font-semibold">heuristic and illustrative</span> — a demonstration of
      interaction design and architecture, <span className="font-semibold">not a validated model</span>.
    </div>
  );
}

function Header() {
  return (
    <header className="px-5 py-4 border-b border-slate-200 bg-white">
      <h1 className="text-lg font-semibold tracking-tight text-slate-900">
        Adaptive Tutor <span className="text-slate-400 font-normal">· prototype</span>
      </h1>
      <p className="text-sm text-slate-500 mt-0.5">
        Behavior → xAPI → inferred state → adaptation. The inspector shows the work.
      </p>
    </header>
  );
}

function LearnerPane({ emit, mode, inference, selfReport, setSelfReport, onReset }) {
  return (
    <section className="flex flex-col min-h-0 border-r border-slate-200">
      <div className="px-3 py-2 text-xs font-semibold uppercase tracking-wide text-slate-500 bg-slate-50 border-b border-slate-200">
        Learner view
      </div>

      <div className="flex-1 overflow-y-auto p-5 space-y-6">
        <Controls
          inference={inference}
          selfReport={selfReport}
          setSelfReport={setSelfReport}
          emit={emit}
          onReset={onReset}
        />

        <div>
          <h2 className="text-xl font-semibold text-slate-900">{lesson.title}</h2>
          <p className="text-slate-600 mt-1">{lesson.blurb}</p>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-slate-700 mb-2">By the end, you'll be able to</h3>
          <ul className="space-y-1.5">
            {lesson.objectives.map((o) => (
              <li key={o.id} className="flex gap-2 text-sm text-slate-700">
                <span className="text-indigo-500 mt-0.5">◆</span>
                <span>{o.text}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-4">
          {lesson.chunks.map((c) => (
            <div key={c.id} className="rounded-lg border border-slate-200 bg-white p-4">
              <h4 className="font-semibold text-slate-900">{c.title}</h4>
              <p className="text-sm text-slate-600 mt-1 leading-relaxed">{c.body}</p>
            </div>
          ))}
        </div>

        <Practice problems={lesson.problems} objectives={lesson.objectives} emit={emit} />
      </div>

      <Tutor mode={mode} emit={emit} />
    </section>
  );
}

function SessionNote() {
  return (
    <footer className="px-4 py-2 text-center text-xs text-slate-400 border-t border-slate-200 bg-white">
      Anonymous by design — a random session ID, no name/email/biometrics, and no free-text leaves the page. Interaction statements are reported as anonymous xAPI to a Learning Record Store for aggregate comprehension research; your in-session learner model resets each session.
    </footer>
  );
}

export default function App() {
  const [events, setEvents] = useState([]);
  const [selfReport, setSelfReport] = useState({ struggle: null, intent: null });
  const emit = (statement) => {
    setEvents((prev) => [...prev, statement]);
    reportToLRS(statement); // mirror to the real LRS (anonymous; fail-safe)
  };

  // Heuristic read → then the learner's own report overrides it → drives adaptation.
  const heuristic = useMemo(() => infer(events), [events]);
  const inference = useMemo(() => applyOverride(heuristic, selfReport), [heuristic, selfReport]);
  const adaptation = useMemo(() => decideMode(inference), [inference]);
  const mode = adaptation.mode;

  // Log the adaptation into the timeline when the mode actually changes, so the
  // cause → effect is visible. System events are ignored by the inference layer,
  // so this can't feed back into itself.
  const prevMode = useRef(mode);
  useEffect(() => {
    if (mode !== prevMode.current) {
      prevMode.current = mode;
      emit(system.adapted({ mode, reason: adaptation.reason }));
    }
  }, [mode, adaptation.reason]);

  const resetSession = () => {
    prevMode.current = 'neutral';
    setSelfReport({ struggle: null, intent: null });
    setEvents([]);
  };

  return (
    <div className="h-full flex flex-col">
      <Banner />
      <Header />
      <main className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-2">
        <LearnerPane
          emit={emit}
          mode={mode}
          inference={inference}
          selfReport={selfReport}
          setSelfReport={setSelfReport}
          onReset={resetSession}
        />
        <Inspector events={events} inference={inference} adaptation={adaptation} />
      </main>
      <SessionNote />
    </div>
  );
}
