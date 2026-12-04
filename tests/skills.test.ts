import { describe, expect, it } from 'vitest';
import { hasTradeoff } from '../src/data/projects';
import { groupTradeoffs, skillGroups } from '../src/data/skills';

describe('skillGroups', () => {
  it('every trade-off reference points to a real trade-off in projects.ts', () => {
    const refs = skillGroups.flatMap((g) => g.tradeoffRefs);
    for (const ref of refs) {
      expect(hasTradeoff(ref.project, ref.choice), `${ref.project}: ${ref.choice}`).toBe(true);
    }
  });

  it('groupTradeoffs() returns only confirmed trade-offs', () => {
    const all = skillGroups.flatMap(groupTradeoffs);
    expect(all.every((t) => t.confirmed === true)).toBe(true);
  });

  it('no group is empty', () => {
    for (const g of skillGroups) {
      expect(g.skills.length, g.name).toBeGreaterThan(0);
    }
  });
});
