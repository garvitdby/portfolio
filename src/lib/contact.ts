// Contact notepad: checks shared by the page and the Worker, and the plain-text email the Worker sends.

export const MAX_MESSAGE = 5000;
const EMAIL = /^[^\s@<>()",;:\\[\]]+@[^\s@<>()",;:\\[\]]+\.[a-z]{2,}$/i;

export interface ContactInput { email: string; message: string; website?: string }
export type Checked = { ok: true; email: string; message: string } | { ok: false; error: string };

/** `website` is a hidden trap field: people never fill it, bots often do. */
export function checkContact(input: Partial<ContactInput>): Checked {
  const email = String(input.email ?? '').trim();
  const message = String(input.message ?? '').replace(/\r\n?/g, '\n').trim();
  if (String(input.website ?? '') !== '') return { ok: false, error: 'rejected' };
  if (!EMAIL.test(email) || email.length > 254) return { ok: false, error: 'Please add an email I can reply to.' };
  if (message.length < 2) return { ok: false, error: 'Write a few words first.' };
  if (message.length > MAX_MESSAGE) return { ok: false, error: `Please keep it under ${MAX_MESSAGE} characters.` };
  return { ok: true, email, message };
}

function base64Utf8(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/.{76}(?=.)/g, '$&\r\n');
}

/** Raw MIME for the send_email binding. Visitor text only ever goes in the base64 body, never in a header. */
export function buildEmail(opts: { from: string; to: string; replyTo: string; message: string; id: string; date: Date }): string {
  const domain = opts.from.split('@')[1];
  return [
    `From: Portfolio notepad <${opts.from}>`,
    `To: <${opts.to}>`,
    `Reply-To: <${opts.replyTo}>`,
    `Subject: New message from ${opts.replyTo}`,
    `Message-ID: <${opts.id}@${domain}>`,
    `Date: ${opts.date.toUTCString()}`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=utf-8',
    'Content-Transfer-Encoding: base64',
    '',
    base64Utf8(`${opts.message}\n\nReply to: ${opts.replyTo}\nSent from the notepad on garvitdubey.me`),
    '',
  ].join('\r\n');
}
