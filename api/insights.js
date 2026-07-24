// Aggregates this app's own xAPI statements into content-construction feedback:
// which problem shows the clearest struggle signal (heavy hint use, low
// first-attempt correctness). Mirrors the LRS query in api/lrs.js. Public,
// read-only — every statement here is already anonymous (session id only).

const ENDPOINT = (process.env.LRS_ENDPOINT || '').replace(/\/$/, '');
const KEY = process.env.LRS_KEY || '';
const SECRET = process.env.LRS_SECRET || '';
const configured = Boolean(ENDPOINT && KEY && SECRET);
const REGISTRATION = 'a7e3c9d2-1b54-4f80-9c2a-6d5e8f0b3a11'; // must match api/lrs.js

// Short labels for the lesson's problems (src/content/lesson.js), for display only.
const PROBLEM_LABELS = {
  p1: 'Cram vs. spaced sessions',
  p2: 'Interval after a success',
  p3: 'Interval after a lapse',
  p4: 'Why forgetting helps',
};

let cache = { at: 0, data: null };
const TTL_MS = 30 * 1000;

async function getStatements() {
  const params = new URLSearchParams({ registration: REGISTRATION, limit: '1000' });
  const res = await fetch(`${ENDPOINT}/statements?${params}`, {
    headers: {
      'X-Experience-API-Version': '1.0.3',
      Authorization: 'Basic ' + Buffer.from(`${KEY}:${SECRET}`).toString('base64'),
    },
  });
  if (!res.ok) return [];
  const data = await res.json();
  return Array.isArray(data.statements) ? data.statements : [];
}

// The problem/hint/answer statements for a given problem all share the same
// slug as the last path segment of object.id, regardless of activity kind —
// that's the reliable key to group them by (see src/xapi/statements.js).
function lastSegment(id) {
  return (id || '').split('/').filter(Boolean).pop() || '';
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  if (req.method === 'OPTIONS') return res.status(204).end();

  if (!configured) return res.status(200).json({ ok: false, reason: 'lrs-not-configured' });

  if (cache.data && Date.now() - cache.at < TTL_MS) {
    res.setHeader('Cache-Control', 's-maxage=30');
    return res.status(200).json(cache.data);
  }

  try {
    const statements = await getStatements();

    const sessions = new Set();
    const objectivesSeen = new Set();
    const objectivesMet = new Set();
    const problems = {}; // slug -> { attempts, correct, hintRequests, askedForAnswer }

    for (const s of statements) {
      const sid = s.actor?.account?.name;
      if (sid) sessions.add(sid);

      const objId = s.object?.id || '';
      const verb = s.verb?.display?.['en-US'] || '';
      const slug = lastSegment(objId);

      if (objId.includes('/activities/objective/')) {
        objectivesSeen.add(objId);
        if (s.result?.success) objectivesMet.add(objId);
        continue;
      }

      const isProblem = objId.includes('/activities/problem/');
      const isHint = objId.includes('/activities/hint/');
      const isAnswer = objId.includes('/activities/answer/');
      if (!isProblem && !isHint && !isAnswer) continue;

      const p = (problems[slug] ??= { attempts: 0, correct: 0, hintRequests: 0, askedForAnswer: 0 });
      if (isProblem && verb === 'attempted') {
        p.attempts++;
        if (s.result?.success) p.correct++;
      } else if (isHint && verb === 'requested') {
        p.hintRequests++;
      } else if (isAnswer && verb === 'asked for') {
        p.askedForAnswer++;
      }
    }

    const MIN_ATTEMPTS = 3; // don't flag a problem off a tiny sample
    let struggleSignal = null;
    let worstScore = -Infinity;
    for (const [slug, p] of Object.entries(problems)) {
      if (p.attempts < MIN_ATTEMPTS) continue;
      const correctRate = p.correct / p.attempts;
      const hintRate = p.hintRequests / p.attempts;
      const score = hintRate - correctRate; // higher = more struggle
      if (score > worstScore) {
        worstScore = score;
        struggleSignal = {
          problem: PROBLEM_LABELS[slug] || slug,
          attempts: p.attempts,
          correctRatePct: Math.round(correctRate * 100),
          hintRatePct: Math.round(hintRate * 100),
        };
      }
    }

    const data = {
      ok: true,
      updated: new Date().toISOString(),
      counters: {
        sessions: sessions.size,
        objectivesMetRatePct: objectivesSeen.size
          ? Math.round((objectivesMet.size / objectivesSeen.size) * 100)
          : null,
      },
      struggleSignal,
    };

    cache = { at: Date.now(), data };
    res.setHeader('Cache-Control', 's-maxage=30');
    return res.status(200).json(data);
  } catch {
    return res.status(200).json({ ok: false, reason: 'error' });
  }
}
