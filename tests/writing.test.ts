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
