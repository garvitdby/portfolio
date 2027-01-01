// Writes the GARV chatbot's facts to worker/knowledge.json. Run `npm run knowledge` after changing src/data/ or a post's front matter.
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { runnerImport } from 'vite';

const root = join(import.meta.dirname, '..');
const { module } = await runnerImport(join(root, 'src/lib/knowledge-files.ts'), { root, configFile: false, logLevel: 'error' });
const json = module.knowledgeJson(root);
writeFileSync(join(root, 'worker/knowledge.json'), json);
console.log(`worker/knowledge.json: ${Buffer.byteLength(json)} bytes`);
