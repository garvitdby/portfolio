// Serves the static site and one endpoint: POST /api/contact (the notepad).
// Mail goes out through Cloudflare Email Routing (send_email binding) to the verified address only.
// Every message must pass Cloudflare Turnstile. With no Turnstile secret set, the endpoint sends nothing.
import { EmailMessage } from 'cloudflare:email';
import { buildEmail, checkContact } from '../src/lib/contact';

interface Env {
  ASSETS: Fetcher;
  CONTACT: SendEmail;
  CONTACT_FROM: string;
  CONTACT_TO: string;
  TURNSTILE_SECRET?: string;
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

async function passesTurnstile(token: string, secret: string, ip: string | null): Promise<boolean> {
  const form = new FormData();
  form.append('secret', secret);
  form.append('response', token);
  if (ip) form.append('remoteip', ip);
  const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: form });
  const out = (await res.json()) as { success?: boolean };
  return out.success === true;
}

async function contact(req: Request, env: Env): Promise<Response> {
  const url = new URL(req.url);
  if (req.method !== 'POST') return json({ error: 'Use POST.' }, 405);
  if (req.headers.get('origin') !== url.origin) return json({ error: 'Not allowed.' }, 403);
  if (Number(req.headers.get('content-length') ?? 0) > 20_000) return json({ error: 'Too long.' }, 413);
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
    if (new URL(req.url).pathname === '/api/contact') return contact(req, env);
    return env.ASSETS.fetch(req);
  },
};
