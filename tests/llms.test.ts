import { describe, expect, it } from 'vitest';
import { certifications } from '../src/data/certifications';
import { profile } from '../src/data/profile';
import { projects } from '../src/data/projects';
import { llmsTxt } from '../src/lib/llms';

const text = llmsTxt();

describe('llms.txt', () => {
  it('starts with the name and a one-line summary', () => {
    const [title, , summary] = text.split('\n');
    expect(title).toBe(`# ${profile.name}`);
    expect(summary.startsWith('> ')).toBe(true);
  });
  it('lists every project with its status', () => {
    for (const p of projects) expect(text, p.slug).toContain(`[${p.name}](https://garvitdubey.me/projects/${p.slug}/): ${p.tagline} Status: ${p.status}.`);
  });
  it('has no phone number, no ";" and no "B.Tech"', () => {
    expect(text).not.toMatch(/(\+91[\s-]?)?\b[6-9]\d{4}[\s-]?\d{5}\b/);
    expect(text).not.toContain(';');
    expect(text).not.toMatch(/B\.?Tech/);
  });
  it('links only site pages and URLs from the data files', () => {
    const known = new Set<string | undefined>([
      ...Object.values(profile.links),
      ...certifications.map((c) => c.verifyUrl),
      ...projects.flatMap((p) => [p.links.live, p.links.repo]),
    ]);
    const sitePaths = ['/about/', '/resume/', '/resume.json', profile.resumePdf, ...projects.map((p) => `/projects/${p.slug}/`)];
    for (const url of text.match(/https?:\/\/[^\s)]+/g) ?? []) {
      if (url.startsWith('https://garvitdubey.me/')) expect(sitePaths, url).toContain(url.slice('https://garvitdubey.me'.length));
      else expect(known.has(url), url).toBe(true);
    }
    expect(text).not.toContain('github.com/omrawat23');
  });
  it('lists Writing only when posts are passed in', () => {
    expect(text).not.toContain('## Writing');
    const withPost = llmsTxt([{ slug: 'image-super-resolution', title: 'T', summary: 'S.', date: '2024-05-16' }]);
    expect(withPost).toContain('## Writing');
    expect(withPost).toContain('- [T](https://garvitdubey.me/writing/image-super-resolution/): S. Published May 16, 2024.');
    expect(withPost).not.toContain(';');
  });
});
