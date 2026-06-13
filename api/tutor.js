import Anthropic from '@anthropic-ai/sdk';
import { buildSystemPrompt } from '../src/tutor/prompt.js';

// Thin proxy so the API key stays server-side. Streams the tutor reply as SSE.
// If no key is configured, returns { noKey: true } so the client falls back to
// the canned tutor — the app still runs for code review without a key.
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'method-not-allowed' });

  if (!process.env.ANTHROPIC_API_KEY) {
    return res.status(200).json({ noKey: true });
  }

  const { messages, mode } = req.body || {};
  if (!Array.isArray(messages)) return res.status(400).json({ error: 'messages-required' });

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  try {
    const stream = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 600,
      system: buildSystemPrompt(mode),
      messages,
      stream: true,
    });
    for await (const event of stream) {
      if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
        res.write(`data: ${JSON.stringify({ text: event.delta.text })}\n\n`);
      }
    }
    res.write('data: [DONE]\n\n');
    res.end();
  } catch {
    res.write(`data: ${JSON.stringify({ error: 'tutor-failed' })}\n\n`);
    res.end();
  }
}
