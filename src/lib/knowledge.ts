import { projects, type Project } from '../data/projects';
import { llmsTxt, type PostSummary } from './llms';

/**
 * Everything the GARV chatbot may know, built only from what the site already shows.
 * `npm run knowledge` writes it to worker/knowledge.json, and a test fails when that file is out of date.
 */
export interface Knowledge {
  /** Sent with every question: the same text as /llms.txt. */
  base: string;
  /** Sent only when a question names the project. Names are lower case. */
  projects: { slug: string; names: string[]; text: string }[];
}

/** Other ways people write a project name. The name and slug are added automatically. */
const otherNames: Record<string, string[]> = {
  paperstocks: ['paper stocks'],
  cryptocop: ['crypto cop'],
  trinetra: ['tri netra'],
  eventhub: ['event hub'],
  mailmind: ['mail mind'],
  spamurai: ['spam classifier'],
  swipewise: ['swipe wise'],
  datarift: ['data rift'],
};

/** Work that is described in a post and not listed under Projects. Facts copied from that post. */
const fromPosts: Knowledge['projects'] = [
  {
    slug: 'guardrail-eval-kit',
    names: ['guardrail-eval-kit', 'guardrail', 'eval kit'],
    text: [
      'Guardrail & Eval Kit. Status: Code only, no hosted demo. Code: https://github.com/garvitdby/guardrail-eval-kit',
      'Described in the post https://garvitdubey.me/writing/recursive-ai/ and not listed under Projects.',
      'Built with: Python, RAG, llama.cpp, Qwen3-4B, pytest.',
      'What it does:',
      '- Attacks a demo HR assistant in English, Hindi and Hinglish, and reports what leaked with and without a guard on the replies. The attacks are prompt injection, ID leaks and false citations. No real person\'s data is used.',
      '- Final run of 81 attacks: 44 worked without the guard. Past the guard the automatic checks counted 0, and reading the replies by hand found 7.',
      '- A loop in which the model rewrote its own attacks was compared with random rewrites and removed, because it did not win: past the guard it found 1 failure, random rewrites found 3.',
      'Known limitations:',
      '- Tested only on its own demo app, with one small model and one final run. It does not show that the guard is safe.',
      '- The automatic checks miss false claims, so every unblocked reply still has to be read.',
    ].join('\n'),
  },
];

const list = (title: string, items: readonly string[]) => (items.length ? [`${title}:`, ...items.map((i) => `- ${i}`)] : []);

function projectText(p: Project): string {
  return [
    `${p.name} (${p.category}, ${p.year}). Status: ${p.status}.`,
    `Built with: ${p.stack.join(', ')}.`,
    ...list('What it does', p.highlights),
    ...list('How it is built, in order', p.architecture.pipeline),
    ...list('Trade-offs', p.architecture.tradeoffs.map((t) => `${t.choice} over ${t.over}. ${t.why}`)),
    ...(p.metrics?.tables ?? []).flatMap((t) => list(`${t.title} (${t.note})`, t.rows.map((r) => r.map((cell, i) => `${t.head[i]}: ${cell}`).join(', ')))),
    ...list('Known limitations', p.limitations ?? []),
  ].join('\n');
}

export function buildKnowledge(posts: readonly PostSummary[]): Knowledge {
  return {
    base: llmsTxt(posts),
    projects: [
      ...projects.map((p) => ({
        slug: p.slug,
        names: [...new Set([p.slug, p.name.split(':')[0].toLowerCase(), ...(otherNames[p.slug] ?? [])])],
        text: projectText(p),
      })),
      ...fromPosts,
    ],
  };
}

/** Reads the front matter of one post. Returns null for drafts. */
export function postSummary(slug: string, markdown: string): PostSummary | null {
  const front = markdown.replace(/\r\n/g, '\n').match(/^---\n([\s\S]*?)\n---/)?.[1] ?? '';
  const field = (name: string) => {
    const raw = front.match(new RegExp(`^${name}: '(.*)'$`, 'm'))?.[1];
    if (raw === undefined) throw new Error(`${slug}: "${name}" must be on one line in single quotes`);
    return raw.replace(/''/g, "'");
  };
  if (/^draft:\s*true\s*$/m.test(front)) return null;
  return { slug, title: field('title'), summary: field('summary'), date: field('date') };
}

export const toJson = (k: Knowledge) => `${JSON.stringify(k, null, 2)}\n`;
