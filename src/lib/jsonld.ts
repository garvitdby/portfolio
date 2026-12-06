import { profile } from '../data/profile';
import type { Project } from '../data/projects';
import { skillGroups } from '../data/skills';

/**
 * Structured data (JSON-LD) for search engines. Built only from the data files: the phone number never appears,
 * PaperStocks gets its live link only, and projects without public links get none.
 */

const SITE = 'https://garvitdubey.me';
const PERSON_ID = `${SITE}/#person`;

type Ld = Record<string, unknown>;

const personRef = { '@type': 'Person', '@id': PERSON_ID, name: profile.name, url: `${SITE}/` };

/** The owner: name, role, contact email, city, university, profiles and skills. */
export function personLd(): Ld {
  const locality = profile.location.split(',')[0].trim();
  return {
    ...personRef,
    jobTitle: profile.headline,
    description: profile.about,
    email: `mailto:${profile.email}`,
    address: { '@type': 'PostalAddress', addressLocality: locality, addressCountry: 'IN' },
    alumniOf: { '@type': 'CollegeOrUniversity', name: profile.education.school },
    sameAs: [profile.links.github, profile.links.linkedin, profile.links.x],
    knowsAbout: skillGroups.flatMap((g) => g.skills),
  };
}

/** The site itself, written by the owner. */
export function websiteLd(): Ld {
  return { '@type': 'WebSite', '@id': `${SITE}/#website`, url: `${SITE}/`, name: profile.name, author: { '@id': PERSON_ID } };
}

/**
 * A project: SoftwareSourceCode when its repo is public, WebApplication when it is live (PaperStocks: live link only),
 * otherwise a plain CreativeWork with no outside link.
 */
export function projectLd(p: Project): Ld {
  const page = `${SITE}/projects/${p.slug}/`;
  const base = {
    name: p.name,
    description: p.tagline,
    dateCreated: p.year,
    keywords: p.stack.join(', '),
    author: personRef,
    mainEntityOfPage: page,
  };
  if (p.links.live) return { '@type': 'WebApplication', ...base, url: p.links.live };
  if (p.links.repo) return { '@type': 'SoftwareSourceCode', ...base, url: page, codeRepository: p.links.repo };
  return { '@type': 'CreativeWork', ...base, url: page };
}

/** A Writing post, written by the owner. `image` is the built URL of its thumbnail. */
export function postLd(post: { slug: string; title: string; summary: string; date: string; image: string }): Ld {
  const page = `${SITE}/writing/${post.slug}/`;
  return {
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.summary,
    datePublished: post.date,
    image: new URL(post.image, SITE).href,
    author: personRef,
    url: page,
    mainEntityOfPage: page,
  };
}

/** One JSON-LD document. `<` is escaped so the text can never close the surrounding script tag. */
export function ldJson(...items: Ld[]): string {
  const doc = items.length === 1 ? { '@context': 'https://schema.org', ...items[0] } : { '@context': 'https://schema.org', '@graph': items };
  return JSON.stringify(doc).replace(/</g, '\\u003c');
}
