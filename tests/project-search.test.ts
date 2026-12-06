import { describe, expect, it } from 'vitest';
import { matchesQuery, projectHaystack } from '../src/lib/project-search';
import { projects } from '../src/data/projects';

const hay = (slug: string) => projectHaystack(projects.find((p) => p.slug === slug)!);

describe('project search', () => {
  it('matches everything on an empty query', () => {
    expect(projects.every((p) => matchesQuery(projectHaystack(p), '  '))).toBe(true);
  });
  it('finds by name, stack, category and year, ignoring case', () => {
    expect(matchesQuery(hay('paperstocks'), 'PAPER')).toBe(true);
    expect(matchesQuery(hay('swipewise'), 'postgresql')).toBe(true);
    expect(matchesQuery(hay('datarift'), 'data 2024')).toBe(true);
  });
  it('needs every word to match', () => {
    expect(matchesQuery(hay('trinetra'), 'opencv tableau')).toBe(false);
  });
});
