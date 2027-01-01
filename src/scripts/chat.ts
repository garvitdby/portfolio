import { linkParts, MAX_TURNS, type ChatMessage } from '../lib/chat';
import { loadTurnstile } from './turnstile';

// GARV chat panel. Loaded on the first hover or click of the button. The chat lives in this page only and is never stored.

const OFFLINE = 'GARV is offline right now.';
const HUMAN = 'Could not check that you are human. Please try again.';

/** An error whose message can be shown. `notepad` adds a link to the contact notepad. */
class ChatError extends Error {
  constructor(message: string, readonly notepad = false) { super(message); }
}

/** Returns the function that opens the panel, or closes it when it is open. */
export function initChat(panel: HTMLDialogElement, opener: HTMLButtonElement): () => void {
  const log = panel.querySelector<HTMLElement>('[data-chat-log]')!;
  const form = panel.querySelector<HTMLFormElement>('form')!;
  const input = panel.querySelector<HTMLTextAreaElement>('textarea')!;
  const send = panel.querySelector<HTMLButtonElement>('button[type=submit]')!;
  const box = panel.querySelector<HTMLElement>('[data-turnstile]')!;
  const { endpoint, siteKey } = panel.dataset as { endpoint: string; siteKey: string };
  const history: ChatMessage[] = [];

  // Turnstile: one token per message, fetched ahead so sending rarely waits.
  let widget: string | undefined;
  let token = '';
  let failed = false;
  let waiting: { resolve(t: string): void; reject(e: Error): void } | null = null;
  const prepare = async () => {
    await loadTurnstile();
    const turnstile = (window as any).turnstile;
    if (widget === undefined) {
      widget = turnstile.render(box, {
        sitekey: siteKey, theme: 'auto', size: 'flexible', appearance: 'interaction-only',
        callback: (t: string) => { if (waiting) waiting.resolve(t); else token = t; waiting = null; },
        'expired-callback': () => { token = ''; },
        'error-callback': () => { failed = true; waiting?.reject(new ChatError(HUMAN)); waiting = null; return true; },
      });
    } else if (failed) { failed = false; turnstile.reset(widget); }
  };
  const takeToken = async () => {
    await prepare().catch(() => { throw new ChatError(HUMAN); });
    if (token) { const t = token; token = ''; return t; }
    return new Promise<string>((resolve, reject) => {
      waiting = { resolve, reject };
      setTimeout(() => reject(new ChatError(HUMAN)), 60_000); // time to tick the box, if one shows
    });
  };

  const add = (who: 'you' | 'garv' | 'note', text: string, notepad = false) => {
    const p = document.createElement('p');
    p.className = `msg ${who}`;
    const label = document.createElement('span');
    label.className = 'sr-only';
    label.textContent = who === 'you' ? 'You: ' : 'GARV: ';
    p.append(label);
    for (const part of who === 'garv' ? linkParts(text) : [{ text, href: undefined }]) {
      if (!part.href) { p.append(part.text); continue; }
      const a = document.createElement('a');
      a.href = part.href;
      a.textContent = part.text;
      p.append(a);
    }
    if (notepad) {
      const a = document.createElement('a');
      a.href = '#contact';
      a.textContent = 'Leave Garvit a note';
      a.addEventListener('click', () => panel.close());
      p.append(' ', a, '.');
    }
    log.append(p);
    log.scrollTop = log.scrollHeight;
    return p;
  };

  async function ask(question: string): Promise<string> {
    const messages = [...history.slice(1 - MAX_TURNS), { role: 'user', content: question }];
    const t = await takeToken();
    try {
      const res = await fetch(endpoint, {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ messages, token: t }), signal: AbortSignal.timeout(45_000),
      });
      const out = (await res.json()) as { reply?: string; error?: string };
      if (out.reply) return out.reply;
      throw new ChatError(out.error ?? OFFLINE, res.status >= 500);
    } catch (err) {
      throw err instanceof ChatError ? err : new ChatError(OFFLINE, true);
    } finally {
      (window as any).turnstile.reset(widget);
    }
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const question = input.value.trim();
    if (!question || send.disabled) return;
    send.disabled = true;
    input.value = '';
    log.querySelectorAll('.note').forEach((n) => n.remove()); // an old error is no longer true
    const mine = add('you', question);
    const thinking = add('note', 'Thinking');
    thinking.classList.add('thinking');
    try {
      const reply = await ask(question);
      thinking.remove();
      add('garv', reply);
      history.push({ role: 'user', content: question }, { role: 'assistant', content: reply });
    } catch (err) {
      thinking.remove();
      mine.remove();
      input.value ||= question; // nothing typed is lost
      const shown = err instanceof ChatError ? err : new ChatError(OFFLINE, true);
      add('note', shown.message, shown.notepad);
    } finally {
      send.disabled = false;
    }
  });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); form.requestSubmit(); }
  });

  panel.querySelector('[data-chat-close]')!.addEventListener('click', () => panel.close());
  panel.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.preventDefault(); panel.close(); } });
  panel.addEventListener('close', () => { opener.setAttribute('aria-expanded', 'false'); opener.focus({ preventScroll: true }); });

  // Keep the input above the on-screen keyboard.
  const view = window.visualViewport;
  const fit = () => { if (view && view.scale === 1) panel.style.setProperty('--vh', `${view.height}px`); };
  view?.addEventListener('resize', fit);

  return () => {
    if (panel.open) return panel.close();
    const face = opener.getBoundingClientRect();
    panel.style.setProperty('--x', `${face.left + opener.offsetWidth / 2}px`);
    fit();
    panel.show();
    opener.setAttribute('aria-expanded', 'true');
    input.focus({ preventScroll: true });
    prepare().catch(() => { /* tried again when a message is sent */ });
  };
}
