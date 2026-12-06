import { describe, expect, it } from 'vitest';
import { buildEmail, checkContact, MAX_MESSAGE } from '../src/lib/contact';

describe('contact notepad', () => {
  it('accepts a normal message', () => {
    expect(checkContact({ email: ' a.b@example.com ', message: ' Hello there ' })).toEqual({ ok: true, email: 'a.b@example.com', message: 'Hello there' });
  });

  it('needs a reply email and some text', () => {
    expect(checkContact({ email: 'nope', message: 'Hello' }).ok).toBe(false);
    expect(checkContact({ email: 'a@b.co', message: ' ' }).ok).toBe(false);
    expect(checkContact({ email: 'a@b.co', message: 'x'.repeat(MAX_MESSAGE + 1) }).ok).toBe(false);
  });

  it('rejects header tricks in the email', () => {
    expect(checkContact({ email: 'a@b.co\r\nBcc: x@y.z', message: 'Hi' }).ok).toBe(false);
    expect(checkContact({ email: 'a@b.co>, x@y.z', message: 'Hi' }).ok).toBe(false);
  });

  it('rejects the bot trap', () => {
    expect(checkContact({ email: 'a@b.co', message: 'Hi', website: 'http://spam' }).ok).toBe(false);
  });

  it('keeps visitor text out of the headers and decodes back to the message', () => {
    const raw = buildEmail({ from: 'contact@garvitdubey.me', to: 'me@example.com', replyTo: 'a@b.co', message: 'Subject: fake\r\nनमस्ते', id: 'x1', date: new Date(0) });
    const [head, body] = raw.split('\r\n\r\n');
    expect(head).not.toContain('fake');
    expect(head).toContain('Reply-To: <a@b.co>');
    const text = new TextDecoder().decode(Uint8Array.from(atob(body.replace(/\r\n/g, '')), (c) => c.charCodeAt(0)));
    expect(text).toContain('Subject: fake\r\nनमस्ते');
    expect(text).toContain('Reply to: a@b.co');
  });
});
