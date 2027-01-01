import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildKnowledge, postSummary, toJson } from './knowledge';

/** The exact content worker/knowledge.json should have. Node only: used by the script and its test. */
export function knowledgeJson(root: string): string {
  const dir = join(root, 'src/content/writing');
  const posts = readdirSync(dir)
    .filter((f) => f.endsWith('.md'))
    .map((f) => postSummary(f.slice(0, -3), readFileSync(join(dir, f), 'utf8')))
    .filter((p) => p !== null)
    .sort((a, b) => b.date.localeCompare(a.date));
  return toJson(buildKnowledge(posts));
}
