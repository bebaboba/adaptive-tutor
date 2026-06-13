// Forwards the prototype's in-session statements to a real Learning Record Store
// so comprehension can be reported on. Transforms the app's internal statements
// into CONFORMANT xAPI (a real LRS rejects the simplified shape), and keeps LRS
// credentials server-side. Fail-safe: no-ops, and never errors the client, when
// the LRS isn't configured.
//
// Env vars (set in Vercel): LRS_ENDPOINT (e.g. https://…lrs.io/xapi/), LRS_KEY, LRS_SECRET
//
// Privacy: a random session id only — no name/email/biometrics — and we
// deliberately DROP free-text (questions/answers) so only anonymous interaction
// shape and outcomes reach the LRS.

const ENDPOINT = (process.env.LRS_ENDPOINT || '').replace(/\/$/, '');
const KEY = process.env.LRS_KEY || '';
const SECRET = process.env.LRS_SECRET || '';
const configured = Boolean(ENDPOINT && KEY && SECRET);

const NS = 'https://adaptive-tutor.learnmatthew.com';
const REGISTRATION = 'a7e3c9d2-1b54-4f80-9c2a-6d5e8f0b3a11'; // isolates this app's data in the LRS

const ADL = (v) => `http://adlnet.gov/expapi/verbs/${v}`;
const VERB_IRI = {
  asked: ADL('asked'),
  attempted: ADL('attempted'),
  'asked for': `${NS}/verbs/asked-for`,
  requested: `${NS}/verbs/requested`,
  overrode: `${NS}/verbs/overrode`,
  chose: `${NS}/verbs/chose`,
  provided: `${NS}/verbs/provided`,
  adapted: `${NS}/verbs/adapted`,
};

const slug = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || 'x';
const toDuration = (ms) => (ms && ms > 0 ? `PT${(ms / 1000).toFixed(1)}S` : undefined);

export function toXapi(s) {
  const actorName = s.actor?.account?.name || 'anonymous';
  const verb = s.verb || 'experienced';
  const kind = s.object?.kind || 'activity';
  const objName = s.object?.name || kind;
  const objId = `${NS}/activities/${kind}/${slug(s.object?.id || objName)}`;
  const objType =
    kind === 'objective'
      ? 'http://adlnet.gov/expapi/activities/objective'
      : 'http://adlnet.gov/expapi/activities/cmi.interaction';
  const r = s.result || {};
  const c = s.context || {};

  const result = {};
  const ext = {};
  if (kind === 'problem') {
    result.success = !!r.correct;
    result.completion = true;
    const d = toDuration(r.timeToFirstAttemptMs);
    if (d) result.duration = d;
    if (r.attemptNumber != null) ext[`${NS}/ext/attemptNumber`] = r.attemptNumber;
  }
  if (kind === 'hint') {
    if (r.hintLevel != null) ext[`${NS}/ext/hintLevel`] = r.hintLevel;
    if (r.priorAttempts != null) ext[`${NS}/ext/priorAttempts`] = r.priorAttempts;
    if (r.elapsedMs != null) ext[`${NS}/ext/elapsedMs`] = r.elapsedMs;
  }
  if (kind === 'objective') {
    result.success = !!r.correct;
    result.completion = true;
  }
  if (r.to) ext[`${NS}/ext/overrodeTo`] = r.to;
  if (r.intent) ext[`${NS}/ext/intent`] = r.intent;
  if (Object.keys(ext).length) result.extensions = ext;

  const cext = {};
  if (c.mode) cext[`${NS}/ext/mode`] = c.mode;
  if (c.reason) cext[`${NS}/ext/reason`] = c.reason;
  // NOTE: c.text (free-text questions/answers) is intentionally NOT forwarded.

  return {
    actor: { objectType: 'Agent', account: { homePage: NS, name: String(actorName) } },
    verb: { id: VERB_IRI[verb] || `${NS}/verbs/${slug(verb)}`, display: { 'en-US': verb } },
    object: {
      objectType: 'Activity',
      id: objId,
      definition: { name: { 'en-US': String(objName) }, type: objType },
    },
    ...(Object.keys(result).length ? { result } : {}),
    context: { registration: REGISTRATION, ...(Object.keys(cext).length ? { extensions: cext } : {}) },
    timestamp: new Date(s.at || Date.now()).toISOString(),
  };
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ ok: false, reason: 'method-not-allowed' });
  if (!configured) return res.status(200).json({ ok: false, reason: 'lrs-not-configured' });

  try {
    const body = req.body || {};
    const items = Array.isArray(body.statements) ? body.statements : body.statement ? [body.statement] : [];
    if (!items.length) return res.status(400).json({ ok: false, reason: 'no-statements' });

    const r = await fetch(`${ENDPOINT}/statements`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Experience-API-Version': '1.0.3',
        Authorization: 'Basic ' + Buffer.from(`${KEY}:${SECRET}`).toString('base64'),
      },
      body: JSON.stringify(items.map(toXapi)),
    });
    return res.status(200).json({ ok: true, stored: r.ok, lrsStatus: r.status });
  } catch {
    return res.status(200).json({ ok: false, reason: 'error' });
  }
}
