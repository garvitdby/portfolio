import type { Project } from '../data/projects';

/** Everything a visitor might type to find a project, lower-cased. */
export function projectHaystack(p: Project): string {
  return [p.name, p.tagline, p.category, p.year, p.status, ...p.stack].join(' ').toLowerCase();
}

/** True when every word of the query appears somewhere in the haystack. Empty query matches all. */
export function matchesQuery(haystack: string, query: string): boolean {
  return query.toLowerCase().split(/\s+/).filter(Boolean).every((w) => haystack.includes(w));
}
