import { describe, expect, it } from 'vitest';
import { GLYPHS, glyphFor, reach, sampleCells } from '../src/lib/glyph-field';

describe('glyph field', () => {
  it('reads brightness and drops transparent cells', () => {
    const px = new Uint8ClampedArray([255, 255, 255, 255, 0, 0, 0, 255, 255, 255, 255, 0]);
    const c = sampleCells(px, 3, 1);
    expect(c.lum[0]).toBeCloseTo(1);
    expect(c.lum[1]).toBe(0);
    expect([...c.solid]).toEqual([1, 1, 0]);
  });

  it('maps dark to light symbols and bright to heavy ones', () => {
    expect(glyphFor(0)).toBe(GLYPHS[0]);
    expect(glyphFor(1)).toBe(GLYPHS[GLYPHS.length - 1]);
    expect(glyphFor(-1)).toBe(GLYPHS[0]);
  });

  it('switches cells on near the cursor only', () => {
    expect(reach(0, 80)).toBe(1);
    expect(reach(40, 80)).toBeCloseTo(0.5);
    expect(reach(80, 80)).toBe(0);
    expect(reach(120, 80)).toBe(0);
  });

  it('uses only symbols, no semicolons', () => {
    expect(GLYPHS.join('')).not.toContain(';');
  });
});
