import { describe, expect, it } from 'vitest';
import { buildNav, isCurrent } from '../src/lib/nav';


describe('buildNav', () => {
  it('hides Writing until a published post exists', () => {
    expect(buildNav({ hasPosts: false }).map((n) => n.label)).toEqual(['Home', 'Projects', 'About', 'Resume']);
    expect(buildNav({ hasPosts: true }).map((n) => n.label)).toEqual(['Home', 'Projects', 'Writing', 'About', 'Resume']);
  });
  it('links to the built URLs, which end in "/"', () => {
    for (const n of buildNav({ hasPosts: true })) expect(n.href, n.label).toMatch(/\/$/);
  });
});

describe('isCurrent', () => {
  it('matches home only on /', () => {
    expect(isCurrent('/', '/')).toBe(true);
    expect(isCurrent('/', '/projects')).toBe(false);
  });
  it('matches a page, its trailing slash and its sub-pages', () => {
    expect(isCurrent('/projects', '/projects/')).toBe(true);
    expect(isCurrent('/projects', '/projects/trinetra')).toBe(true);
    expect(isCurrent('/writing/', '/writing')).toBe(true);
    expect(isCurrent('/projects', '/projectsx')).toBe(false);
  });
});
