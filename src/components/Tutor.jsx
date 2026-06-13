import { useRef, useState } from 'react';
import { streamTutor } from '../tutor/client.js';
import { learner, tutor as tutorStmt } from '../xapi/statements.js';

/* Layer 2 UI. The chat tutor. Sending a message emits a learner `asked`
   statement; a completed reply emits a tutor `provided` statement tagged with
   the current adaptive mode. Streams live tokens, or canned text when keyless. */
export default function Tutor({ mode, emit }) {
  const [messages, setMessages] = useState([]); // {role, content}
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [live, setLive] = useState(null); // null unknown, true live, false demo
  const scrollRef = useRef(null);

  function scrollDown() {
    requestAnimationFrame(() => {
      const el = scrollRef.current;
      if (el) el.scrollTop = el.scrollHeight;
    });
  }

  async function send() {
    const text = input.trim();
    if (!text || busy) return;
    setInput('');
    setBusy(true);

    const outgoing = [...messages, { role: 'user', content: text }];
    setMessages([...outgoing, { role: 'assistant', content: '' }]);
    emit(learner.askedQuestion(text));
    scrollDown();

    const result = await streamTutor({
      messages: outgoing,
      mode,
      onToken: (tok) => {
        setMessages((prev) => {
          const next = prev.slice();
          const lastIdx = next.length - 1;
          next[lastIdx] = { ...next[lastIdx], content: next[lastIdx].content + tok };
          return next;
        });
        scrollDown();
      },
    });

    setLive(result.live);
    emit(tutorStmt.responded({ mode }));
    setBusy(false);
  }

  return (
    <div className="border-t border-slate-200 bg-white flex flex-col" style={{ maxHeight: '46%' }}>
      <div className="px-4 py-2 flex items-center justify-between border-b border-slate-100">
        <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">Tutor</span>
        {live === false && (
          <span className="text-[11px] px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
            Demo mode · no API key (canned tutor)
          </span>
        )}
        {live === true && (
          <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">Live · Claude</span>
        )}
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-3 space-y-3 min-h-[120px]">
        {messages.length === 0 && (
          <p className="text-sm text-slate-400">
            Ask the tutor anything about the lesson — or just say “where do I start?”
          </p>
        )}
        {messages.map((m, i) => (
          <div key={i} className={m.role === 'user' ? 'text-right' : 'text-left'}>
            <div
              className={
                'inline-block rounded-2xl px-3 py-2 text-sm max-w-[85%] whitespace-pre-wrap ' +
                (m.role === 'user'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 text-slate-800')
              }
            >
              {m.content || (busy && i === messages.length - 1 ? '…' : '')}
            </div>
          </div>
        ))}
      </div>

      <div className="p-3 border-t border-slate-100 flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && send()}
          placeholder="Message the tutor…"
          className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
        />
        <button
          onClick={send}
          disabled={busy}
          className="rounded-lg bg-indigo-600 text-white px-4 py-2 text-sm font-medium disabled:opacity-50"
        >
          Send
        </button>
      </div>
    </div>
  );
}
