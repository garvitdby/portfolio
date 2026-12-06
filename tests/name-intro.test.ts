import { describe, expect, it } from 'vitest';
import { introLayout, introSteps, newestLetter, visibleCount } from '../src/lib/name-intro';

// "Garvit" (6) and "Dubey" (5), every letter 10 wide, gap 4.
const widths = [Array(6).fill(10), Array(5).fill(10)];

describe('name intro', () => {
  it('runs one step per letter of the longest word', () => {
    expect(introSteps(widths)).toBe(6);
  });

  it('shows GD, then Ga Du, … then the full name', () => {
    expect([0, 1, 4, 5].map((k) => [visibleCount(6, k), visibleCount(5, k)])).toEqual([[1, 1], [2, 2], [5, 5], [6, 5]]);
  });

  it('puts G and D side by side, centred, with no gap at step 0', () => {
    const [g, d] = introLayout(widths, 4, 0);
    expect(g[0]).toBe(-10);
    expect(d[0]).toBe(0);
  });

  it('adds the gap from step 1', () => {
    const [g, d] = introLayout(widths, 4, 1);
    expect(g[0]).toBe(-22);
    expect(d[0]).toBe(2);
  });

  it('ends on the normal layout of the full name, centred', () => {
    const [g, d] = introLayout(widths, 4, 5);
    expect(g[0]).toBe(-57);
    expect(g[5]).toBe(-7);
    expect(d[0]).toBe(7);
    expect(d[4]).toBe(47);
  });

  it('keeps hidden letters behind the last shown letter of their word', () => {
    const [g] = introLayout(widths, 4, 1);
    expect(g.slice(2)).toEqual([-12, -12, -12, -12]);
  });

  it('marks the newest letter of each word, none once a word is complete', () => {
    expect([newestLetter(6, 0), newestLetter(6, 5), newestLetter(5, 5)]).toEqual([0, 5, -1]);
  });
});
