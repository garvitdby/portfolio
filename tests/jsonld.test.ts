import { describe, expect, it } from 'vitest';
import { profile } from '../src/data/profile';
import { projects } from '../src/data/projects';
import { ldJson, personLd, postLd, projectLd, websiteLd } from '../src/lib/jsonld';

const all = () => ldJson(personLd(), websiteLd(), ...projects.map(projectLd));

describe('JSON-LD', () => {
  it('describes the owner with their profiles and no phone number', () => {
    const p = personLd();
    expect(p['@type']).toBe('Person');
    expect(p.name).toBe(profile.name);
    expect(p.sameAs).toEqual([profile.links.github, profile.links.linkedin, profile.links.x]);
    expect(p).not.toHaveProperty('telephone');
    expect(all()).not.toMatch(/\+?91[\s-]?\d{5}|\d{10}/);
  });
  it('places the owner in Gurugram, India, with no region (owner, 2026-12-07)', () => {
    expect(personLd().address).toEqual({ '@type': 'PostalAddress', addressLocality: 'Gurugram', addressCountry: 'IN' });
  });
  it('gives PaperStocks its live link only, never a repo', () => {
    const ps = projectLd(projects.find((p) => p.slug === 'paperstocks')!);
    expect(ps['@type']).toBe('WebApplication');
    expect(ps.url).toBe('https://paperstocks.in');
    expect(ps).not.toHaveProperty('codeRepository');
  });
  it('links a repo only when the project has a public one', () => {
    for (const p of projects) {
      const ld = projectLd(p);
      if (p.links.repo && !p.links.live) expect(ld.codeRepository, p.slug).toBe(p.links.repo);
      else expect(ld, p.slug).not.toHaveProperty('codeRepository');
      if (!p.links.repo && !p.links.live) expect(ld['@type'], p.slug).toBe('CreativeWork');
    }
  });
  it('parses as JSON and cannot close its script tag', () => {
    const text = ldJson({ '@type': 'Thing', name: '</script><b>' });
    expect(text).not.toContain('<');
    expect(JSON.parse(text).name).toBe('</script><b>');
    expect(JSON.parse(ldJson(personLd(), websiteLd()))['@graph']).toHaveLength(2);
  });
  it('describes a Writing post as a BlogPosting by the owner', () => {
    const ld = postLd({ slug: 'image-super-resolution', title: 'T', summary: 'S', date: '2024-05-16', image: '/_astro/x.png' });
    expect(ld).toMatchObject({ '@type': 'BlogPosting', headline: 'T', datePublished: '2024-05-16', image: 'https://garvitdubey.me/_astro/x.png', url: 'https://garvitdubey.me/writing/image-super-resolution/' });
    expect((ld.author as { name: string }).name).toBe(profile.name);
  });
  it('has no ";" in any text', () => {
    expect(all()).not.toContain(';');
  });
});
