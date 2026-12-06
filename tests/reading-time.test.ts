import { describe, expect, it } from 'vitest';
import { readingTime } from '../src/lib/reading-time';

const words = (n: number) => Array.from({ length: n }, (_, i) => `word${i}`).join(' ');

describe('readingTime', () => {
  it('is never less than a minute', () => {
    expect(readingTime('')).toBe(1);
    expect(readingTime('Hello there.')).toBe(1);
  });
  it('rounds words / 220 to the nearest minute', () => {
    expect(readingTime(words(660))).toBe(3);
    expect(readingTime(words(1000))).toBe(5);
  });
  it('ignores front matter, code, images, URLs and markup', () => {
    const md = `---\ntitle: x\n---\n# Heading\n\n${words(440)}\n\n\`\`\`py\n${words(2000)}\n\`\`\`\n\n![alt text here](a.png) [link](https://example.com/a/b/c)`;
    expect(readingTime(md)).toBe(2);
  });
});
