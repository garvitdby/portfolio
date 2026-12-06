import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { profile } from '../src/data/profile';
import { categories, projects } from '../src/data/projects';
import { certifications } from '../src/data/certifications';
import { experience } from '../src/data/experience';
import { buildNav } from '../src/lib/nav';
import { skillGroups } from '../src/data/skills';

const root = join(import.meta.dirname, '..');
const publicFile = (p: string) => existsSync(join(root, 'public', p));
const pageExists = (href: string) => {
  const name = href === '/' ? 'index' : href.replace(/^\/|\/$/g, '');
  return ['.astro', '.ts', '/index.astro'].some((ext) => existsSync(join(root, 'src/pages', name + ext)));
};

describe('profile', () => {
  it('has every field filled in', () => {
    for (const [k, v] of Object.entries(profile)) {
      if (typeof v === 'string') expect(v.trim(), k).not.toBe('');
    }
  });
  it('"Building now" points at a real project', () => {
    expect(projects.map((p) => p.slug)).toContain(profile.buildingNow);
  });
  it('writes the degree in full', () => {
    expect(profile.education.degree.startsWith('Bachelor of Technology')).toBe(true);
    expect(profile.education.degree).not.toMatch(/B\.?Tech/);
  });
});

describe('projects', () => {
  it('have unique slugs, a known category and a 4-digit year', () => {
    expect(new Set(projects.map((p) => p.slug)).size).toBe(projects.length);
    for (const p of projects) {
      expect(categories, p.slug).toContain(p.category);
      expect(p.year, `${p.slug} year`).toMatch(/^20\d{2}$/);
    }
  });
  it('link only what their status allows (honest positioning)', () => {
    for (const p of projects) {
      if (p.status === 'Live') expect(p.links.live, p.slug).toMatch(/^https:\/\//);
      if (p.status === 'In development') expect(p.links, p.slug).toEqual({});
      if (p.status === 'Code only') expect(p.links.repo, p.slug).toMatch(/^https:\/\/github\.com\//);
    }
  });
  it('never links the PaperStocks repo', () => {
    expect(projects.find((p) => p.slug === 'paperstocks')!.links.repo).toBeUndefined();
  });
});

describe('files and links', () => {
  it('resume PDF and every certificate PDF exist', () => {
    expect(publicFile(profile.resumePdf)).toBe(true);
    for (const c of certifications) {
      expect(publicFile(c.pdf), c.pdf).toBe(true);
      expect(c.verifyUrl, c.title).toMatch(/^https:\/\//);
    }
  });
  it('every menu link points at a page or file that exists', () => {
    for (const n of buildNav({ hasPosts: false })) {
      expect(n.href.endsWith('.pdf') ? publicFile(n.href) : pageExists(n.href), n.href).toBe(true);
    }
  });
  it('experience entries are complete, with short points for the fly-through', () => {
    for (const e of experience) {
      expect(e.role && e.org && e.location, e.org).toBeTruthy();
      expect(e.highlights.length, e.org).toBeGreaterThan(0);
      expect(e.points.length, e.org).toBeGreaterThan(0);
      e.points.forEach((pt) => expect(pt.length, pt).toBeLessThanOrEqual(80));
    }
  });
  it('every certificate has a preview image', () => {
    for (const c of certifications) {
      const name = c.pdf.split('/').pop()!.replace(/\.pdf$/, '.webp');
      expect(existsSync(join(root, 'src/assets/certs', name)), name).toBe(true);
    }
  });
});

describe('no phone number in site data (CLAUDE.md)', () => {
  it('finds no Indian mobile-number pattern in src/data', () => {
    const dir = join(root, 'src/data');
    for (const f of readdirSync(dir)) {
      const text = readFileSync(join(dir, f), 'utf8');
      expect(text, f).not.toMatch(/(\+91[\s-]?)?\b[6-9]\d{4}[\s-]?\d{5}\b/);
    }
  });
});

describe('CBI/NCB/I4C training stays off the site (resume PDF only, CLAUDE.md)', () => {
  it('is not mentioned anywhere in src/ or in public/ text files', () => {
    const banned = /\b(CBI|NCB|I4C)\b|Central Bureau|Narcotics/i;
    const walk = (dir: string): string[] =>
      readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
        e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)],
      );
    const text = /\.(ts|astro|md|mdx|css|json|txt|svg|html)$|_headers$/;
    const files = [...walk(join(root, 'src')), ...walk(join(root, 'public'))].filter((f) => text.test(f));
    expect(files.length).toBeGreaterThan(0);
    for (const f of files) expect(readFileSync(f, 'utf8'), f).not.toMatch(banned);
  });
});

describe('style', () => {
  it('uses no semicolons in site text', () => {
    const text = JSON.stringify({ profile, projects, experience, certifications, skillGroups });
    expect(text.match(/.{0,40};.{0,20}/g) ?? []).toEqual([]);
  });
});
