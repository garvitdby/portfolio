// POST /api/chat: {"messages": [{"role": "user", "content": "..."}], "token": "<Turnstile>"} -> {"reply": "..."}
// Message text is never stored or logged here.
import { checkChat, MAX_QUESTION } from '../src/lib/chat';
import { checkReply, MODEL, modelInput } from './garv';
import { json, passesTurnstile, refuse } from './http';

export interface ChatEnv {
  AI: Ai;
  CHAT_LIMIT: RateLimit;
  TURNSTILE_SECRET?: string;
}

const offline = () => json({ error: 'GARV is offline right now.' }, 503);

export async function chat(req: Request, env: ChatEnv): Promise<Response> {
  const refused = refuse(req);
  if (refused) return refused;
  if (!env.TURNSTILE_SECRET) return offline();
  const ip = req.headers.get('cf-connecting-ip');
  const { success } = await env.CHAT_LIMIT.limit({ key: ip ?? 'unknown' });
  if (!success) return json({ error: 'That was a lot of questions. Please wait a minute.' }, 429);

  let body: { messages?: unknown; token?: unknown } | null;
  try { body = await req.json(); } catch { return json({ error: 'Bad request.' }, 400); }
  const messages = checkChat(body?.messages);
  if (!messages) return json({ error: `Please send a question of 1 to ${MAX_QUESTION} characters.` }, 400);
  const ok = await passesTurnstile(String(body?.token ?? ''), env.TURNSTILE_SECRET, ip).catch(() => false);
  if (!ok) return json({ error: 'Could not verify you are human. Please try again.' }, 403);

  try {
    const result = await env.AI.run(MODEL, modelInput(messages));
    return json({ reply: checkReply(result.choices[0].message.content) });
  } catch (err) { // daily allowance used up, model down or retired, unexpected answer
    console.error('AI call failed:', String(err).slice(0, 200));
    return offline();
  }
}
