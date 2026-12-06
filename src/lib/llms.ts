import { certifications } from '../data/certifications';
import { experience } from '../data/experience';
import { profile } from '../data/profile';
import { projects } from '../data/projects';
import { skillGroups } from '../data/skills';
import { formatDate, formatMonth } from './format';

/**
 * /llms.txt: a short factual profile for AI tools, in the llms.txt markdown format (title, one-line summary, then
 * sections of links). Built only from the data files, so it always matches the site. No phone number, PaperStocks
 * gets its live link only, and every project says its status.
 */

const SITE = 'https://garvitdubey.me';

/** A published post, as the llms.txt page passes it in (empty while Writing is hidden). */
export interface PostSummary {
  slug: string;
  title: string;
  summary: string;
  date: string;
}

export function llmsTxt(posts: readonly PostSummary[] = []): string {
  const project = (p: (typeof projects)[number]) => {
    const extra = p.links.live ? ` Live site: ${p.links.live}` : p.links.repo ? ` Code: ${p.links.repo}` : '';
    return `- [${p.name}](${SITE}/projects/${p.slug}/): ${p.tagline} Status: ${p.status}.${extra}`;
  };
  const lines = [
    `# ${profile.name}`,
    '',
    `> ${profile.headline}. ${profile.supportingLine}.`,
    '',
    profile.about,
    '',
    `Based in ${profile.location}. Email: ${profile.email}`,
    '',
    '## Projects',
    '',
    ...projects.map(project),
    '',
    '## Experience',
    '',
    ...experience.map((e) => `- ${e.role}, ${e.org} (${formatMonth(e.start)} to ${formatMonth(e.end)}): ${e.points.join(' ')}`),
    '',
    '## Education',
    '',
    `- ${profile.education.degree}, ${profile.education.school}, ${profile.education.location} (${profile.education.start} to ${profile.education.end})`,
    '',
    '## Certifications',
    '',
    ...certifications.map((c) => `- [${c.title}](${c.verifyUrl}): ${c.issuer}, issued ${formatDate(c.issued)}`),
    '',
    '## Skills',
    '',
    ...skillGroups.map((g) => `- ${g.name}: ${g.skills.join(', ')}`),
    '',
    ...(posts.length
      ? ['## Writing', '', ...posts.map((w) => `- [${w.title}](${SITE}/writing/${w.slug}/): ${w.summary} Published ${formatDate(w.date)}.`), '']
      : []),
    '## Links',
    '',
    `- [About](${SITE}/about/): background, experience, certifications and education`,
    `- [Resume](${SITE}/resume/): the full resume on the site`,
    `- [Resume PDF](${SITE}${profile.resumePdf})`,
    `- [Resume as JSON](${SITE}/resume.json): JSON Resume format`,
    `- [GitHub](${profile.links.github})`,
    `- [LinkedIn](${profile.links.linkedin})`,
    `- [X](${profile.links.x})`,
  ];
  return `${lines.join('\n')}\n`;
}
