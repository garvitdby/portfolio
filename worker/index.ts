// Serves the static site and two endpoints: POST /api/contact (the notepad) and POST /api/chat (GARV, see chat.ts).
// Mail goes out through Cloudflare Email Routing (send_email binding) to the verified address only.
// Every message must pass Cloudflare Turnstile. With no Turnstile secret set, neither endpoint does anything.
import { EmailMessage } from 'cloudflare:email';
import { buildEmail, checkContact } from '../src/lib/contact';
import { chat, type ChatEnv } from './chat';
import { json, passesTurnstile, refuse } from './http';

interface Env extends ChatEnv {
  ASSETS: Fetcher;
  CONTACT: SendEmail;
  CONTACT_FROM: string;
  CONTACT_TO: string;
}

async function contact(req: Request, env: Env): Promise<Response> {
  const refused = refuse(req);
  if (refused) return refused;
  if (!env.TURNSTILE_SECRET) return json({ error: 'Sending is not set up yet. Please email me directly.' }, 503);

  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return json({ error: 'Bad request.' }, 400); }
  const checked = checkContact(body as never);
  if (!checked.ok) return json({ error: checked.error }, 400);
  const ok = await passesTurnstile(String(body.token ?? ''), env.TURNSTILE_SECRET, req.headers.get('cf-connecting-ip')).catch(() => false);
  if (!ok) return json({ error: 'Could not verify you are human. Please try again.' }, 403);

  const raw = buildEmail({ from: env.CONTACT_FROM, to: env.CONTACT_TO, replyTo: checked.email, message: checked.message, id: crypto.randomUUID(), date: new Date() });
  try {
    await env.CONTACT.send(new EmailMessage(env.CONTACT_FROM, env.CONTACT_TO, raw));
  } catch {
    return json({ error: 'Sending failed. Please email me directly.' }, 502);
  }
  return json({ ok: true });
}

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const { pathname } = new URL(req.url);
    if (pathname === '/api/contact') return contact(req, env);
    if (pathname === '/api/chat') return chat(req, env);
    return env.ASSETS.fetch(req);
  },
};
