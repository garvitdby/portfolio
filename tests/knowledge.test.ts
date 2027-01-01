import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { certifications } from '../src/data/certifications';
import { profile } from '../src/data/profile';
import { projects } from '../src/data/projects';
import { postSummary, type Knowledge } from '../src/lib/knowledge';
import { knowledgeJson } from '../src/lib/knowledge-files';

const root = join(import.meta.dirname, '..');
const file = readFileSync(join(root, 'worker/knowledge.json'), 'utf8').replace(/\r\n/g, '\n');
const facts: Knowledge = JSON.parse(file);
const all = [facts.base, ...facts.projects.map((p) => p.text)].join('\n');

describe('chatbot facts (worker/knowledge.json)', () => {
  it('are up to date (if not: npm run knowledge)', () => {
    expect(file === knowledgeJson(root), 'run: npm run knowledge').toBe(true);
  });
  it('cover every project with its exact status', () => {
    expect(facts.projects.map((p) => p.slug)).toEqual([...projects.map((p) => p.slug), 'guardrail-eval-kit']);
    for (const p of projects) expect(facts.projects.find((f) => f.slug === p.slug)!.text).toContain(`Status: ${p.status}.`);
  });
  it('have no phone number, no CBI/NCB/I4C and no ";"', () => {
    expect(all).not.toMatch(/(\+91[\s-]?)?\b[6-9]\d{4}[\s-]?\d{5}\b/);
    expect(all).not.toMatch(/\b(CBI|NCB|I4C)\b|Central Bureau|Narcotics/i);
    expect(all).not.toContain(';');
  });
  it('describe the Guardrail & Eval Kit with numbers that are in the post', () => {
    const post = readFileSync(join(root, 'src/content/writing/recursive-ai.md'), 'utf8');
    for (const fact of ['44 of 81 attacks', 'found 7 more', 'it found 1, against 3', 'with no hosted demo', 'It does not show that the guard is safe']) expect(post).toContain(fact);
  });
  it('give PaperStocks no trade-offs and no repo', () => {
    const paper = facts.projects.find((p) => p.slug === 'paperstocks')!.text;
    expect(paper).not.toContain('Trade-offs');
    expect(all).not.toMatch(/github\.com\/omrawat23|github\.com\/[^\s)]*paperstocks/i);
  });
  it('link only to the site and to addresses in the data files', () => {
    const known = ['https://github.com/garvitdby/guardrail-eval-kit', ...Object.values(profile.links), ...certifications.map((c) => c.verifyUrl), ...projects.flatMap((p) => [p.links.live, p.links.repo])];
    for (const url of all.match(/https?:\/\/[^\s)]+/g) ?? []) expect(url.startsWith('https://garvitdubey.me/') || known.includes(url), url).toBe(true);
  });
  it('have lower case project names that point to one project only', () => {
    const names = facts.projects.flatMap((p) => p.names);
    expect(new Set(names).size).toBe(names.length);
    for (const n of names) expect(n).toMatch(/^[a-z0-9 -]+$/);
  });
});

describe('postSummary', () => {
  const post = (extra = '') => `---\r\ntitle: 'It''s a title'\r\ndate: '2026-12-29'\r\nsummary: 'S.'\r\n${extra}---\r\n\r\ntext`;
  it('reads quoted fields with Windows line endings', () => {
    expect(postSummary('a', post())).toEqual({ slug: 'a', title: "It's a title", date: '2026-12-29', summary: 'S.' });
  });
  it('skips drafts', () => expect(postSummary('a', post('draft: true\r\n'))).toBeNull());
  it('fails loudly when a field is missing', () => expect(() => postSummary('a', "---\ntitle: 'T'\n---\n")).toThrow('summary'));
});
