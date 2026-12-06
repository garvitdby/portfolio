import { describe, expect, it } from 'vitest';
import { certifications } from '../src/data/certifications';
import { experience } from '../src/data/experience';
import { profile } from '../src/data/profile';
import { projects } from '../src/data/projects';
import { resumeJson } from '../src/lib/resume-json';

const doc = resumeJson();
const text = JSON.stringify(doc);
const ISO = /^\d{4}(-\d{2}(-\d{2})?)?$/; // JSON Resume dates: YYYY, YYYY-MM or YYYY-MM-DD

describe('resume.json', () => {
  it('has the JSON Resume sections with the right types', () => {
    expect(doc.basics.name).toBe(profile.name);
    expect(doc.basics.label).toBe(profile.headline);
    for (const key of ['work', 'education', 'certificates', 'skills', 'projects'] as const) expect(Array.isArray(doc[key]), key).toBe(true);
    expect(doc.work).toHaveLength(experience.length);
    expect(doc.certificates).toHaveLength(certifications.length);
    expect(doc.projects).toHaveLength(projects.length);
    for (const s of doc.skills) expect(s.keywords.length, s.name).toBeGreaterThan(0);
  });
  it('places the owner in Gurugram, India, with no region (owner, 2026-12-07)', () => {
    expect(profile.location).toBe('Gurugram, India');
    expect(doc.basics.location).toEqual({ city: 'Gurugram', countryCode: 'IN' });
    expect(text).not.toMatch(/Haryana/);
  });
  it('uses ISO dates everywhere', () => {
    const dates = [
      ...doc.work.flatMap((w) => [w.startDate, w.endDate]),
      ...doc.education.flatMap((e) => [e.startDate, e.endDate]),
      ...doc.certificates.map((c) => c.date),
    ];
    for (const d of dates) expect(d).toMatch(ISO);
  });
  it('gives projects no dates (owner, 2026-12-06)', () => {
    for (const p of doc.projects) expect(p, p.name).not.toHaveProperty('startDate');
  });
  it('writes the degree in full', () => {
    expect(doc.education[0].studyType).toBe('Bachelor of Technology');
    expect(doc.education[0].area).toBe('Computer Science and Engineering (Data Science)');
    expect(text).not.toMatch(/B\.?Tech/);
  });
  it('has no phone number and no ";"', () => {
    expect(doc.basics).not.toHaveProperty('phone');
    expect(text).not.toMatch(/(\+91[\s-]?)?\b[6-9]\d{4}[\s-]?\d{5}\b/);
    expect(text).not.toContain(';');
  });
  it('links PaperStocks live only and says every project status', () => {
    const ps = doc.projects.find((p) => p.name === 'PaperStocks')!;
    expect(ps.url).toBe('https://paperstocks.in');
    expect(text).not.toContain('github.com/omrawat23');
    for (const p of projects) expect(doc.projects.find((d) => d.name === p.name)!.description, p.slug).toContain(`Status: ${p.status}.`);
  });
  it('links only URLs from the data files or the site', () => {
    const known = new Set([
      ...Object.values(profile.links),
      ...certifications.map((c) => c.verifyUrl),
      ...projects.flatMap((p) => [p.links.live, p.links.repo]),
    ]);
    for (const url of text.match(/https?:\/\/[^"]+/g) ?? []) {
      if (url.startsWith('https://garvitdubey.me/') || url.startsWith('https://raw.githubusercontent.com/jsonresume/')) continue;
      expect(known.has(url), url).toBe(true);
    }
  });
});
