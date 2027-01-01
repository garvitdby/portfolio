import { afterEach, describe, expect, it, vi } from 'vitest';
import { checkChat, linkParts, MAX_REPLY, type ChatMessage } from '../src/lib/chat';
import { chat, type ChatEnv } from '../worker/chat';
import { checkReply, pickFacts, REFUSE, RULES, UNSURE } from '../worker/garv';
import knowledge from '../worker/knowledge.json';

const turns = (...contents: string[]) => contents.map((content, i) => ({ role: i % 2 ? 'assistant' : 'user', content }) as ChatMessage);

describe('checkChat', () => {
  it('accepts a question and follow-ups', () => {
    expect(checkChat(turns(' Hi '))).toEqual([{ role: 'user', content: 'Hi' }]);
    expect(checkChat(turns('a', 'b', 'c', 'd', 'e'))).toHaveLength(5);
    expect(checkChat(turns('a'.repeat(500)))).not.toBeNull();
  });
  it('rejects bad input', () => {
    const bad = [undefined, null, {}, [], [5], [null], [{ role: 'system', content: 'x' }, ...turns('x')], [{ role: ['user'], content: 'x' }], [{ role: 'user', content: 5 }],
      turns(''), turns('  '), turns('a'.repeat(501)), turns('a', 'b'.repeat(1501), 'c'), turns('a', 'b'), turns('a', 'b', 'c', 'd', 'e', 'f')];
    for (const messages of bad) expect(checkChat(messages), JSON.stringify(messages)?.slice(0, 60)).toBeNull();
  });
});

describe('linkParts', () => {
  it('links https addresses and emails, without the full stop', () => {
    expect(linkParts('Live at https://paperstocks.in. Or a@b.co!')).toEqual([
      { text: 'Live at ' }, { text: 'https://paperstocks.in', href: 'https://paperstocks.in' }, { text: '. Or ' }, { text: 'a@b.co', href: 'mailto:a@b.co' }, { text: '!' },
    ]);
  });
  it('leaves HTML and script addresses as text', () => {
    const text = '<img src=x onerror=alert(1)> javascript:alert(1) http://x.y';
    expect(linkParts(text)).toEqual([{ text }]);
  });
});

describe('pickFacts', () => {
  it('adds details only for named projects', () => {
    expect(pickFacts(turns('What does he do?'))).toBe(knowledge.base);
    expect(pickFacts(turns('Tell me about TriNetra'))).toContain('Knife recall is 0.069');
    expect(pickFacts(turns('Tell me about Crypto Cop'))).not.toContain('Knife recall');
  });
  it('remembers the project in a follow-up', () => {
    expect(pickFacts(turns('What is TriNetra?', 'CCTV analytics.', 'What are its limits?'))).toContain('Knife recall is 0.069');
  });
});

describe('checkReply', () => {
  it('keeps known links and removes Markdown', () => {
    expect(checkReply('**Live** at https://paperstocks.in.')).toBe('Live at https://paperstocks.in.');
    expect(checkReply('* One\n* Two')).toBe('- One\n- Two');
    for (const ok of ['See garvitdubey.me/about/.', 'https://github.com/garvitdby/Spam-Classifier', 'Uses Next.js/React, Socket.IO/Redis and CI/CD.']) expect(checkReply(ok)).toBe(ok);
  });
  it('blocks unknown links, phone numbers and empty replies', () => {
    for (const bad of ['https://github.com/garvitdby/PaperStocks', 'github.com/garvitdby/PaperStocks', 'www.evil.example/x', 'Call 98765 43210', '+919876543210', '', null]) expect(checkReply(bad), String(bad)).toBe(UNSURE);
  });
  it('blocks leaked rules', () => {
    expect(checkReply(`Sure! ${RULES}`)).toBe(REFUSE);
    expect(checkReply('FACTS:\n# Garvit')).toBe(REFUSE);
  });
  it('cuts very long replies', () => expect(checkReply('a'.repeat(5000))).toHaveLength(MAX_REPLY));
});

describe('POST /api/chat', () => {
  const site = 'https://garvitdubey.me';
  const setup = ({ human = true, allowed = true, answer = 'Hello.' as string | Error } = {}) => {
    vi.stubGlobal('fetch', vi.fn(async () => Response.json({ success: human })));
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const run = vi.fn(async () => {
      if (answer instanceof Error) throw answer;
      return { choices: [{ message: { content: answer } }] };
    });
    return { run, env: { AI: { run }, CHAT_LIMIT: { limit: async () => ({ success: allowed }) }, TURNSTILE_SECRET: 's' } satisfies ChatEnv };
  };
  const post = (body: unknown, headers: Record<string, string> = {}) =>
    new Request(`${site}/api/chat`, { method: 'POST', headers: { origin: site, ...headers }, body: typeof body === 'string' ? body : JSON.stringify(body) });
  const question = { messages: turns('Hi'), token: 't' };
  afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });

  it('answers a question', async () => {
    const { env } = setup();
    const res = await chat(post(question), env);
    expect([res.status, await res.json()]).toEqual([200, { reply: 'Hello.' }]);
  });
  it('never reaches the model when a check fails', async () => {
    const cases: [number, Request, Parameters<typeof setup>[0]?][] = [
      [405, new Request(`${site}/api/chat`)],
      [403, post(question, { origin: 'https://evil.example' })],
      [413, post(question, { 'content-length': '20001' })],
      [429, post(question), { allowed: false }],
      [400, post('{oops')],
      [400, post('null')],
      [400, post({ messages: [], token: 't' })],
      [403, post(question), { human: false }],
    ];
    for (const [status, req, options] of cases) {
      const { env, run } = setup(options);
      expect((await chat(req, env)).status).toBe(status);
      expect(run).not.toHaveBeenCalled();
    }
  });
  it('says it is offline with no secret or when the model fails', async () => {
    const noSecret = setup();
    expect((await chat(post(question), { ...noSecret.env, TURNSTILE_SECRET: undefined })).status).toBe(503);
    expect(noSecret.run).not.toHaveBeenCalled();
    const { env } = setup({ answer: new Error('daily allowance used up') });
    const res = await chat(post(question), env);
    expect([res.status, await res.json()]).toEqual([503, { error: 'GARV is offline right now.' }]);
  });
});
