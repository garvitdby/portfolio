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
