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
});
