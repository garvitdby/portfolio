import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = join(import.meta.dirname, '..');
const dist = join(root, 'dist');
const read = (p: string) => readFileSync(join(root, p), 'utf8');

describe('deploy config', () => {
  it('serves the Worker on the apex domain only', () => {
    const w = read('wrangler.jsonc');
    expect(w).toContain('"routes": [{ "pattern": "garvitdubey.me", "custom_domain": true }]');
    expect(w).toContain('"workers_dev": false');
    expect(w).toContain('"preview_urls": false');
    expect(w).toContain('"not_found_handling": "404-page"');
  });
  it('has a 404 page kept out of search engines', () => {
    const page = read('src/pages/404.astro');
    expect(page).toContain('noindex');
  });
  it('caches hashed build files for a year and sets basic security headers', () => {
    const h = read('public/_headers');
    expect(h).toMatch(/\/_astro\/\*\n\s+Cache-Control: public, max-age=31536000, immutable/);
    expect(h).toMatch(/\/fonts\/\*\n\s+Cache-Control: public, max-age=2592000\n/);
    for (const header of ['X-Content-Type-Options: nosniff', 'Referrer-Policy: strict-origin-when-cross-origin', 'X-Frame-Options: DENY']) expect(h).toContain(header);
  });
  it('pins the Node major for Workers Builds', () => {
    expect(read('.node-version').trim()).toMatch(/^\d+$/);
  });
});

// Reads the last build. Skipped when there is no dist/ (run npm run build first).
describe.skipIf(!existsSync(dist))('built pages (dist)', () => {
  const pages = (dir: string): string[] =>
    readdirSync(dir).flatMap((f) => {
      const p = join(dir, f);
      if (statSync(p).isDirectory()) return f === 'pagefind' || f === '_astro' ? [] : pages(p);
      return f.endsWith('.html') ? [p] : [];
    });

  it('link to internal pages with a trailing "/" (no redirect hop)', () => {
    for (const file of pages(dist)) {
      const html = readFileSync(file, 'utf8');
      for (const [, href] of html.matchAll(/href="(\/[^"#?]*)/g)) {
        if (href === '/' || href.endsWith('/') || /\.[a-z0-9]+$/i.test(href)) continue;
        expect.fail(`${file.slice(dist.length)} links to ${href} without a trailing "/"`);
      }
    }
  });
  it('builds the 404 page with noindex and no search index entry', () => {
    const html = readFileSync(join(dist, '404.html'), 'utf8');
    expect(html).toContain('<meta name="robots" content="noindex">');
    expect(html).not.toContain('data-pagefind-body');
  });
});
