import { describe, expect, it } from 'vitest';
import { cardVar, tintAt, TINTS } from '../src/lib/tint';
import { projects } from '../src/data/projects';

describe('card tints', () => {
  it('cycles through the palette', () => {
    expect(tintAt(0)).toBe('sage');
    expect(tintAt(TINTS.length)).toBe('sage');
    expect(tintAt(-1)).toBe('sky');
  })
  it('gives neighbouring projects different tints', () => {
    const tints = projects.map((_, i) => tintAt(i));
    for (let i = 1; i < tints.length; i++) expect(tints[i]).not.toBe(tints[i - 1]);
  })
  it('builds the CSS variable', () => {
    expect(cardVar('lilac')).toBe('var(--tint-lilac)');
  })
});
