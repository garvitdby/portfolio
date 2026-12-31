import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { projects } from '../src/data/projects';
import { buildNav } from '../src/lib/nav';

const root = join(import.meta.dirname, '..');
const sitemap = join(root, 'dist', 'sitemap-0.xml');

describe('robots.txt', () => {
  it('allows crawling and points at the sitemap', () => {
    const robots = readFileSync(join(root, 'public', 'robots.txt'), 'utf8');
    expect(robots).toMatch(/^User-agent: \*$/m);
    expect(robots).toMatch(/^Allow: \/$/m);
    expect(robots).toMatch(/^Sitemap: https:\/\/garvitdubey\.me\/sitemap-index\.xml$/m);
  });
});

// Reads the last build. Skipped when there is no dist/ (run npm run build first).
describe.skipIf(!existsSync(sitemap))('sitemap (built)', () => {
  const locs = existsSync(sitemap) ? [...readFileSync(sitemap, 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]) : [];
  const has = (path: string) => locs.includes(new URL(path.endsWith('/') ? path : `${path}/`, 'https://garvitdubey.me').href);

  it('lists every menu page and every project page', () => {
    for (const n of buildNav({ hasPosts: false })) expect(has(n.href), n.href).toBe(true);
    for (const p of projects) expect(has(`/projects/${p.slug}`), p.slug).toBe(true);
  });
});

describe.skipIf(!existsSync(sitemap))('link previews (built)', () => {
  const pages = existsSync(sitemap) ? [...readFileSync(sitemap, 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1])) : [];
  const tag = (html: string, name: string) => html.match(new RegExp(`<meta (?:property|name)="${name}" content="([^"]*)"`))?.[1];

  it('every page in the sitemap has a title, a summary, its own address and an image that exists', () => {
    expect(pages.length).toBeGreaterThan(0);
    for (const page of pages) {
      const html = readFileSync(join(root, 'dist', page.pathname, 'index.html'), 'utf8');
      for (const name of ['og:title', 'og:description', 'og:image:alt']) expect(tag(html, name), `${page.pathname} ${name}`).toBeTruthy();
      expect(tag(html, 'og:url')).toBe(page.href);
      expect(tag(html, 'twitter:card')).toBe('summary_large_image');
      const image = new URL(tag(html, 'og:image') ?? '');
      expect(image.origin).toBe('https://garvitdubey.me');
      expect(existsSync(join(root, 'dist', image.pathname)), image.pathname).toBe(true);
    }
  });

  it('leaves them out of the 404 page', () => {
    expect(readFileSync(join(root, 'dist', '404.html'), 'utf8')).not.toContain('og:image');
  });
});
