import { describe, expect, it } from 'vitest';
import { projects, publicTradeoffs, unconfirmedTradeoffCount, type Tradeoff } from '../src/data/projects';

describe('publicTradeoffs', () => {
  it('keeps confirmed trade-offs', () => {
    const t: Tradeoff = { choice: 'A', over: 'B', why: 'ok', confirmed: true };
    expect(publicTradeoffs([t])).toEqual([t]);
  });

  it('hides a trade-off with no flag (fails closed)', () => {
    expect(publicTradeoffs([{ choice: 'A', over: 'B', why: 'unreviewed' }])).toEqual([]);
  });

  it('keeps only the confirmed items from a mixed list', () => {
    const input: Tradeoff[] = [
      { choice: 'A', over: 'B', why: 'confirmed', confirmed: true },
      { choice: 'C', over: 'D', why: 'unreviewed' },
    ];
    expect(publicTradeoffs(input).map((t) => t.choice)).toEqual(['A']);
  });
});

describe('exported projects', () => {
  it('contain only confirmed trade-offs', () => {
    const all = projects.flatMap((p) => p.architecture.tradeoffs);
    expect(all.every((t) => t.confirmed === true)).toBe(true);
  });

  it('hold back every unconfirmed trade-off in the raw data', () => {
    expect(unconfirmedTradeoffCount).toBe(0);
    expect(projects.flatMap((p) => p.architecture.tradeoffs)).toHaveLength(15);
  });

  it('never publish PaperStocks trade-offs (owner decision)', () => {
    expect(projects.find((p) => p.slug === 'paperstocks')?.architecture.tradeoffs).toEqual([]);
  });
});
