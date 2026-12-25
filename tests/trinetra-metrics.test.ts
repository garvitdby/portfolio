import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { projects } from '../src/data/projects';

// TriNetra's numbers must come from its generated docs/metrics.md. That file lives in the TriNetra repo,
// so these checks run only on the owner's computer (repo in D:\projects), not in Workers Builds.
const metricsFile = join(import.meta.dirname, '..', '..', 'projects', 'Smart_Surveillence', 'docs', 'metrics.md');
const local = existsSync(metricsFile);
const p = projects.find((x) => x.slug === 'trinetra')!;
const publicFile = (src: string) => existsSync(join(import.meta.dirname, '..', 'public', src));

describe.skipIf(!local)('TriNetra page vs docs/metrics.md', () => {
  const md = local ? readFileSync(metricsFile, 'utf8').replaceAll('`', '') : ''; // code marks off, so rows compare as plain text

  it('copies every table row exactly', () => {
    for (const t of p.metrics!.tables) {
      for (const r of t.rows) expect(md, `${t.title}: ${r.join(' | ')}`).toContain(`| ${r.join(' | ')} |`);
    }
  });

  it('uses no number in the highlights that metrics.md lacks', () => {
    for (const h of p.highlights) {
      for (const n of h.replace(/(\d),(\d{3})/g, '$1$2').match(/\d+(\.\d+)?/g) ?? []) expect(md, `${n} in: ${h}`).toContain(n);
    }
  });

  it('names the same generation date', () => {
    const date = md.match(/on (\d{4}-\d{2}-\d{2})/)![1];
    expect(p.metrics!.source).toContain(date);
  });
});

describe('TriNetra page', () => {
  it('links the live demo and the code', () => {
    expect(p.links.live).toBe('https://trinetra.garvitdubey.me');
    expect(p.links.repo).toBe('https://github.com/garvitdby/trinetra');
  });
  it('has its demo files in public/ when a demo is set', () => {
    if (p.demo) for (const f of [p.demo.src, p.demo.poster]) expect(publicFile(f), f).toBe(true);
  });
  it('has a limitations box', () => {
    expect(p.limitations?.length).toBeGreaterThan(0);
  });
});
