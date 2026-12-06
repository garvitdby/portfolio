import { certifications } from '../data/certifications';
import { experience } from '../data/experience';
import { profile } from '../data/profile';
import { projects } from '../data/projects';
import { skillGroups } from '../data/skills';

/**
 * The resume as a JSON Resume (v1) document, served at /resume.json. Built only from the data files, so it always
 * matches the site. No phone number (it is only in the PDF), PaperStocks gets its live link only, and every project
 * says its status so nothing in development reads as finished.
 */

const SITE = 'https://garvitdubey.me';

const username = (url: string) => url.replace(/\/+$/, '').split('/').pop() ?? '';

export function resumeJson() {
  const [city, region] = profile.location.split(',').map((s) => s.trim());
  const [studyType, ...area] = profile.education.degree.split(', ');
  return {
    $schema: 'https://raw.githubusercontent.com/jsonresume/resume-schema/v1.0.0/schema.json',
    basics: {
      name: profile.name,
      label: profile.headline,
      email: profile.email,
      url: `${SITE}/`,
      summary: profile.about,
      location: { city, region, countryCode: 'IN' },
      profiles: [
        { network: 'GitHub', username: username(profile.links.github), url: profile.links.github },
        { network: 'LinkedIn', username: username(profile.links.linkedin), url: profile.links.linkedin },
        { network: 'X', username: username(profile.links.x), url: profile.links.x },
      ],
    },
    work: experience.map((e) => ({
      name: e.org,
      position: e.role,
      location: e.location,
      startDate: e.start,
      endDate: e.end,
      highlights: e.highlights,
    })),
    education: [
      {
        institution: profile.education.school,
        studyType,
        area: area.join(', '),
        startDate: profile.education.start,
        endDate: profile.education.end,
      },
    ],
    certificates: certifications.map((c) => ({ name: c.title, issuer: c.issuer, date: c.issued, url: c.verifyUrl })),
    skills: skillGroups.map((g) => ({ name: g.name, keywords: g.skills })),
    projects: projects.map((p) => ({
      name: p.name,
      description: `${p.tagline} Status: ${p.status}.`,
      highlights: p.highlights,
      keywords: p.stack,
      url: p.links.live ?? p.links.repo ?? `${SITE}/projects/${p.slug}/`,
    })),
    meta: { canonical: `${SITE}/resume.json`, version: 'v1.0.0' },
  };
}
