import { useEffect, useMemo, useRef, useState } from 'react';
import lesson from './content/lesson.js';
import Tutor from './components/Tutor.jsx';
import Practice from './components/Practice.jsx';
import Inspector from './components/Inspector.jsx';
import Controls from './components/Controls.jsx';
import ThemeToggle from './components/ThemeToggle.jsx';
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
      functionality, <span className="font-semibold">not learner experience design</span>.
    </div>
  );
}

function Header() {
  return (
    <header className="px-5 py-4 border-b border-border bg-surface relative">
      <h1 className="text-lg font-semibold tracking-tight text-text font-[family-name:var(--font-display)]">
        Adaptive Tutor <span className="text-muted font-normal">· prototype</span>
      </h1>
      <p className="text-sm text-muted mt-0.5">
        Behavior → xAPI → inferred state → adaptation. The inspector shows the work.
      </p>
    </header>
  );
}

function OnboardingHint({ onDismiss }) {
  return (
    <div className="relative rounded-lg border border-accent/30 bg-accent/10 p-3 text-sm">
      <button
        onClick={onDismiss}
        aria-label="Dismiss"
        className="absolute top-2 right-2 text-muted hover:text-text text-xs"
      >
        ✕
      </button>
      <p className="font-medium text-accent mb-1 pr-4">Try this in under 5 minutes</p>
      <ol className="list-decimal list-inside space-y-0.5 text-muted">
        <li>Work a problem below, or ask the tutor a question.</li>
        <li>Watch the Inspector (on mobile: the tab above) turn it into an xAPI event and an inference.</li>
        <li>Click "What do you think I'm struggling with?" and try overriding it.</li>
      </ol>
    </div>
  );
}

function LearnerPane({ emit, mode, inference, selfReport, setSelfReport, onReset }) {
  const [showHint, setShowHint] = useState(true);
  return (
    <section className="flex flex-col min-h-0 lg:border-r border-border">
      <div className="px-3 py-2 text-xs font-semibold uppercase tracking-wide text-muted bg-surfacealt border-b border-border">
        Learner view
      </div>

      <div className="flex-1 overflow-y-auto p-5 space-y-6">
        {showHint && <OnboardingHint onDismiss={() => setShowHint(false)} />}
        <Controls
          inference={inference}
          selfReport={selfReport}
          setSelfReport={setSelfReport}
          emit={emit}
          onReset={onReset}
        />

        <div>
          <h2 className="text-xl font-semibold text-text font-[family-name:var(--font-display)]">{lesson.title}</h2>
          <p className="text-muted mt-1">{lesson.blurb}</p>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-text mb-2">By the end, you'll be able to</h3>
          <ul className="space-y-1.5">
            {lesson.objectives.map((o) => (
              <li key={o.id} className="flex gap-2 text-sm text-text">
                <span className="text-accent mt-0.5">◆</span>
                <span>{o.text}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-4">
          {lesson.chunks.map((c) => (
            <div key={c.id} className="rounded-lg border border-border bg-surface p-4">
              <h4 className="font-semibold text-text">{c.title}</h4>
              <p className="text-sm text-muted mt-1 leading-relaxed">{c.body}</p>
            </div>
          ))}
        </div>

        <Practice problems={lesson.problems} objectives={lesson.objectives} emit={emit} />
      </div>

      <Tutor mode={mode} emit={emit} />
    </section>
  );
}

function MobileTabs({ tab, setTab, eventCount }) {
  const tabClass = (active) =>
    'flex-1 py-2 text-sm font-medium border-b-2 ' +
    (active ? 'text-accent border-accent' : 'text-muted border-transparent');
  return (
    <div className="lg:hidden flex border-b border-border bg-surface">
      <button onClick={() => setTab('learner')} className={tabClass(tab === 'learner')}>
        Learner
      </button>
      <button onClick={() => setTab('inspector')} className={tabClass(tab === 'inspector')}>
        Inspector{eventCount > 0 && <span className="ml-1 text-xs text-muted">({eventCount})</span>}
      </button>
    </div>
  );
}

function SessionNote() {
  return (
    <footer className="px-4 py-2 text-center text-xs text-muted border-t border-border bg-surface">
      Anonymous by design — a random session ID, no name/email/biometrics, and no free-text leaves the page. Interaction statements are reported as anonymous xAPI to a Learning Record Store for aggregate comprehension research; your in-session learner model resets each session.
    </footer>
  );
}

export default function App() {
  const [events, setEvents] = useState([]);
  const [selfReport, setSelfReport] = useState({ struggle: null, intent: null });
  const [mobileTab, setMobileTab] = useState('learner');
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
      <ThemeToggle />
      <Banner />
      <Header />
      <MobileTabs tab={mobileTab} setTab={setMobileTab} eventCount={events.length} />
      <main className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-2">
        <div className={(mobileTab === 'learner' ? 'flex' : 'hidden') + ' lg:flex flex-col min-h-0'}>
          <LearnerPane
            emit={emit}
            mode={mode}
            inference={inference}
            selfReport={selfReport}
            setSelfReport={setSelfReport}
            onReset={resetSession}
          />
        </div>
        <div className={(mobileTab === 'inspector' ? 'flex' : 'hidden') + ' lg:flex flex-col min-h-0'}>
          <Inspector events={events} inference={inference} adaptation={adaptation} />
        </div>
      </main>
      <SessionNote />
    </div>
  );
}
