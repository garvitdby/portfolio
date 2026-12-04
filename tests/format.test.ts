import { describe, expect, it } from 'vitest';
import { formatDate, formatMonth } from '../src/lib/format';
import { experience } from '../src/data/experience';
import { certifications } from '../src/data/certifications';

describe('formatMonth', () => {
  it('formats YYYY-MM', () => {
    expect(formatMonth('2026-01')).toBe('Jan 2026');
    expect(formatMonth('2025-12')).toBe('Dec 2025');
  });
  it('rejects bad input', () => {
    expect(() => formatMonth('2026-13')).toThrow();
    expect(() => formatMonth('Jan 2026')).toThrow();
  });
});

describe('formatDate', () => {
  it('formats YYYY-MM-DD without a leading zero on the day', () => {
    expect(formatDate('2025-12-30')).toBe('Dec 30, 2025');
    expect(formatDate('2025-06-02')).toBe('Jun 2, 2025');
  });
  it('rejects bad input', () => {
    expect(() => formatDate('2025-02-00')).toThrow();
    expect(() => formatDate('2025-12')).toThrow();
  });
});

describe('data file dates', () => {
  it('every experience and certification date parses', () => {
    for (const e of experience) {
      formatMonth(e.start);
      formatMonth(e.end);
    }
    for (const c of certifications) {
      formatDate(c.issued);
      if (c.expires) formatDate(c.expires);
    }
  });
});
