// Helpers shared by the two endpoints.

export const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

/** An error response if the request is not a small POST from our own pages, else null. */
export function refuse(req: Request): Response | null {
  if (req.method !== 'POST') return json({ error: 'Use POST.' }, 405);
  if (req.headers.get('origin') !== new URL(req.url).origin) return json({ error: 'Not allowed.' }, 403);
  if (Number(req.headers.get('content-length') ?? 0) > 20_000) return json({ error: 'Too long.' }, 413);
  return null;
}

export async function passesTurnstile(token: string, secret: string, ip: string | null): Promise<boolean> {
  const form = new FormData();
  form.append('secret', secret);
  form.append('response', token);
  if (ip) form.append('remoteip', ip);
  const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: form });
  const out = (await res.json()) as { success?: boolean };
  return out.success === true;
}
