import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { isWritingVisible } from '../src/lib/writing';

const post = (draft?: boolean) => ({ data: { draft } });

describe('isWritingVisible (fails closed)', () => {
  it('is hidden when the flag is off, missing or not exactly true', () => {
    expect(isWritingVisible(undefined, [post()])).toBe(false);
    expect(isWritingVisible('false', [post()])).toBe(false);
    expect(isWritingVisible('1', [post()])).toBe(false);
  });
  it('is hidden when the flag is on but there are no posts', () => {
    expect(isWritingVisible('true', [])).toBe(false);
  });
  it('is hidden when every post is a draft', () => {
    expect(isWritingVisible('true', [post(true)])).toBe(false);
  });
  it('is shown when the flag is on and a real post exists', () => {
    expect(isWritingVisible('true', [post(true), post(false)])).toBe(true);
    expect(isWritingVisible(true, [post()])).toBe(true);
  });
});

describe('posts', () => {
  const dir = join(__dirname, '..', 'src', 'content', 'writing');
  const posts = readdirSync(dir).filter((f) => f.endsWith('.md'));
  it('use no semicolons (owner style)', () => {
    for (const f of posts) expect(readFileSync(join(dir, f), 'utf8'), f).not.toContain(';');
  });
  it('point to a thumbnail and images that exist next to the post', () => {
    for (const f of posts) {
      const text = readFileSync(join(dir, f), 'utf8');
      const refs = [...text.matchAll(/(?:thumbnail: '|\]\()\.\/([^')]+)/g)].map((m) => m[1]);
      expect(refs.length, f).toBeGreaterThan(0);
      for (const r of refs) expect(readdirSync(dir), `${f} → ${r}`).toContain(r);
    }
  });
  it('drawn figures move only when the reader allows motion', () => {
    for (const f of readdirSync(dir).filter((n) => n.endsWith('.svg'))) {
      const svg = readFileSync(join(dir, f), 'utf8');
      const gated = [...svg.matchAll(/@media \(prefers-reduced-motion:no-preference\)\{.*\}/g)].map((m) => m[0]);
      expect(gated.join(''), f).toContain('animation:');
      expect(gated.reduce((rest, g) => rest.replace(g, ''), svg), f).not.toContain('animation:');
    }
  });
  it('recursive-ai quotes the numbers its own formula gives', () => {
    const correct = (p: number, f: number) => { const r = (1 - p) * (1 - f); return p * (1 + r + r * r); };
    const files = ['recursive-ai.md', 'recursive-verifier.svg'].map((f) => readFileSync(join(dir, f), 'utf8'));
    for (const [f, shown] of [[0, '93.6%'], [0.5, '74.4%'], [1, '60%']] as const) {
      expect(`${Number((correct(0.6, f) * 100).toFixed(1))}%`).toBe(shown);
      for (const text of files) expect(text).toContain(shown);
    }
  });
  it('data-after-algorithms quotes the numbers its own formula gives', () => {
    const right = (f: number) => (0.8 * 0.95) / (0.8 * 0.95 + 0.2 * f);
    const files = ['data-after-algorithms.md', 'data-checker.svg'].map((f) => readFileSync(join(dir, f), 'utf8'));
    for (const [f, shown] of [[0.5, '88.4%'], [0.1, '97.4%']] as const) {
      expect(`${(right(f) * 100).toFixed(1)}%`).toBe(shown);
      for (const text of files) expect(text).toContain(shown);
    }
    expect(Math.round(1e6 * (0.8 * 0.95 + 0.2 * 0.1))).toBe(780_000);
  });
  it("harvest-now-decrypt-later follows Mosca's rule in its table", () => {
    const text = readFileSync(join(dir, 'harvest-now-decrypt-later.md'), 'utf8');
    const machine = 8, migrate = 3;
    for (const [name, secret] of [['Card number', 4], ['Trade secret', 10], ['Health record', 50]] as const) {
      const need = secret + migrate;
      const result = need > machine ? `Exposed for ${need - machine} years` : `Safe, with ${machine - need} year to spare`;
      expect(text).toContain(`| ${name} | ${secret} years | ${need} years | ${result} |`);
    }
  });
});
