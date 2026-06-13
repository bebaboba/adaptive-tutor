import cannedTutor from './cannedTutor.js';

// Calls the serverless proxy and streams tokens via onToken. Falls back to the
// canned tutor on no-key / no-function / network error, so the demo always
// works. Returns { live: boolean, text: string }.
export async function streamTutor({ messages, mode, onToken }) {
  try {
    const res = await fetch('/api/tutor', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages, mode }),
    });
    const ct = res.headers.get('content-type') || '';
    if (!res.ok || !ct.includes('text/event-stream')) {
      return fallback({ messages, mode, onToken }); // { noKey:true } or 404 in plain vite dev
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let text = '';
    let buf = '';
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      buf += decoder.decode(value, { stream: true });
      const lines = buf.split('\n');
      buf = lines.pop() || '';
      for (const line of lines) {
        const m = line.match(/^data: (.*)$/);
        if (!m || m[1] === '[DONE]') continue;
        try {
          const data = JSON.parse(m[1]);
          if (data.text) {
            text += data.text;
            onToken?.(data.text);
          }
        } catch {
          /* ignore partial-line parse hiccups */
        }
      }
    }
    if (!text) return fallback({ messages, mode, onToken });
    return { live: true, text };
  } catch {
    return fallback({ messages, mode, onToken });
  }
}

async function fallback({ messages, mode, onToken }) {
  const text = cannedTutor(messages, mode);
  const words = text.split(' ');
  for (let i = 0; i < words.length; i++) {
    onToken?.((i ? ' ' : '') + words[i]);
    await new Promise((r) => setTimeout(r, 12)); // simulate streaming for a consistent feel
  }
  return { live: false, text };
}
